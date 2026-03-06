import os
import sys
import pandas as pd
import numpy as np
import torch
import traceback
import logging
import subprocess
from datetime import datetime
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
from supabase import create_client, Client
from dotenv import load_dotenv

# Optimizer Imports
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), 'optimizer'))
from optimizer.models.entities import Vessel, Cargo, CargoType
from optimizer.optimization.solver import LogisticsOptimizer
from optimizer.predictive.weather_monitor import WeatherMonitor # Optional if needed directly separate from optimizer
from datetime import datetime, timedelta, date

# Configure logging
logging.basicConfig(
    filename='api_error.log',
    level=logging.ERROR,
    format='%(asctime)s %(levelname)s: %(message)s'
)

# Add the model directory to path to ensure imports work if needed
sys.path.append(os.path.join(os.path.dirname(__file__), 'demand_prdiction', 'sail_02demand'))

from pytorch_forecasting import TemporalFusionTransformer, TimeSeriesDataSet
from pytorch_forecasting.data import GroupNormalizer, MultiNormalizer, NaNLabelEncoder, EncoderNormalizer

# Add email_automation to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'email_automation'))
import logistics_mailer

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    print("Error: SUPABASE_URL or SUPABASE_KEY not found in .env file")
    
supabase: Client = create_client(url, key)

# Paths to model artifacts
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'demand_prdiction', 'sail_02demand', 'models')
PARAMS_PATH = os.path.join(MODEL_DIR, "dataset_params.pth")
CKPT_PATH = os.path.join(MODEL_DIR, "best_model.ckpt")

# Global variables
model_loaded = False
tft_model = None
dataset_params = None

def load_model():
    global model_loaded, tft_model, dataset_params
    if model_loaded:
        return

    print(f"Loading model from {CKPT_PATH}...")
    try:
        if not os.path.exists(PARAMS_PATH) or not os.path.exists(CKPT_PATH):
            print("Model files not found!")
            logging.error(f"Model files not found at {PARAMS_PATH} or {CKPT_PATH}")
            return

        # Fix for weights_only=True default in newer torch
        torch.serialization.add_safe_globals([GroupNormalizer, MultiNormalizer, NaNLabelEncoder, EncoderNormalizer])
        
        dataset_params = torch.load(PARAMS_PATH, weights_only=False)
        try:
            tft_model = TemporalFusionTransformer.load_from_checkpoint(
                CKPT_PATH, 
                map_location=torch.device("cpu"),
                weights_only=False
            )
        except TypeError:
             # Fallback if older lightning version
             tft_model = TemporalFusionTransformer.load_from_checkpoint(
                CKPT_PATH, 
                map_location=torch.device("cpu")
            )
            
        tft_model.eval()
        model_loaded = True
        print("Model loaded successfully.")
    except Exception as e:
        print(f"Error loading model: {e}")
        logging.error(f"Error loading model: {e}")
        logging.error(traceback.format_exc())

def get_plant_data(plant_name):
    try:
        # Simple search using ilike
        response = supabase.table("plant_consumption") \
            .select("*") \
            .ilike("plant", f"%{plant_name}%") \
            .order("date", desc=True) \
            .limit(500) \
            .execute()
            
        data = response.data
        if not data:
            return pd.DataFrame()
            
        df = pd.DataFrame(data)
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values('date')
        return df
    except Exception as e:
        print(f"Error fetching data: {e}")
        logging.error(f"Error fetching data for {plant_name}: {e}")
        logging.error(traceback.format_exc())
        return pd.DataFrame()

def run_prediction(df):
    global tft_model, dataset_params
    
    if not model_loaded or df.empty:
        return None

    try:
        # Preprocessing to match training
        df = df.copy()
        
        # Feature Engineering
        if 'opening_stock_tonnes' not in df.columns: df['opening_stock_tonnes'] = 0.0
        if 'receipts_tonnes' not in df.columns: df['receipts_tonnes'] = 0.0
        
        min_date = df['date'].min()
        df['time_idx'] = (df['date'] - min_date).dt.days
        df['month'] = df['date'].dt.month.astype(str).astype(int)
        df['day_of_week'] = df['date'].dt.dayofweek.astype(str).astype(int)
        df['group_id'] = df['plant'].astype(str) + "_" + df['material'].astype(str)
        
        # Lag and rolling
        processed_dfs = []
        for name, group in df.groupby('group_id'):
            group = group.sort_values('date')
            group['consumption_lag_1'] = group['consumption_tonnes'].shift(1).bfill()
            group['consumption_rolling_mean_7'] = group['consumption_tonnes'].rolling(window=7, min_periods=1).mean()
            group['stock_rolling_mean_7'] = 0.0 # Placeholder
            group = group.fillna(0)
            processed_dfs.append(group)
        
        if not processed_dfs:
            return None
            
        df_processed = pd.concat(processed_dfs)
        
        # Cast types
        df_processed["plant"] = df_processed["plant"].astype(str)
        df_processed["material"] = df_processed["material"].astype(str)
        df_processed["time_idx"] = df_processed["time_idx"].astype(int)
        
        cols_to_float = [
            "consumption_tonnes", "hot_metal_tonnes", "opening_stock_tonnes", 
            "receipts_tonnes", "consumption_lag_1", "consumption_rolling_mean_7"
        ]
        for col in cols_to_float:
            if col in df_processed.columns:
                df_processed[col] = df_processed[col].astype(float)
            else:
                df_processed[col] = 0.0

        # Create Future Data Frame (15 days)
        last_date = df_processed['date'].max()
        future_dates = pd.date_range(start=last_date + timedelta(days=1), periods=15)
        
        future_rows = []
        for unique_group in df_processed['group_id'].unique():
            last_row = df_processed[df_processed['group_id'] == unique_group].iloc[-1]
            for date in future_dates:
                row = last_row.copy()
                row['date'] = date
                row['time_idx'] += (date - last_date).days
                row['consumption_tonnes'] = 0.0 # Unknown
                row['month'] = date.month
                row['day_of_week'] = date.weekday()
                future_rows.append(row)
                
        future_df = pd.DataFrame(future_rows)
        combined_df = pd.concat([df_processed, future_df], ignore_index=True)
        combined_df['time_idx'] = combined_df['time_idx'].astype(int)

        # Ensure all required columns exist
        training_reals = dataset_params.get('time_varying_unknown_reals', [])
        for col in training_reals:
            if col not in combined_df.columns:
                combined_df[col] = 0.0

        # Create dataset
        # We need to ensure that the dataset parameters match exactly what was used for training
        # Sometimes 'categorical_encoders' in params might cause issues if new categories appear
        # We try to handle this by expecting the library to handle known categories or we might need to update params
        
        pred_ds = TimeSeriesDataSet.from_parameters(dataset_params, combined_df, predict=True, stop_randomization=True)
        pred_loader = pred_ds.to_dataloader(train=False, batch_size=64, num_workers=0)
        
        raw_predictions = tft_model.predict(pred_loader, mode="raw", return_x=True, return_index=True)
        predictions = raw_predictions.output.prediction[..., 3] # Median
        index_df_res = raw_predictions.index
        
        results = []
        for i in range(len(index_df_res)):
            mat = index_df_res.iloc[i]["material"]
            pl = index_df_res.iloc[i]["plant"]
            pred_vals = predictions[i].detach().cpu().numpy().tolist()
            
            # Daily breakdown
            daily_preds = []
            for d_idx, val in enumerate(pred_vals):
                d_date = (last_date + timedelta(days=d_idx+1)).strftime('%Y-%m-%d')
                daily_preds.append({"date": d_date, "value": round(val, 2)})

            # Fetch latest stock data for this material and plant
            # We can find it in df_processed which has the historical data
            # Use strict type matching for filtering
            current_stock = 0.0
            days_cover = 0.0
            
            # Filter safely
            latest_data = df_processed[
                (df_processed["plant"].astype(str) == str(pl)) & 
                (df_processed["material"].astype(str) == str(mat))
            ]
            
            if not latest_data.empty:
                # Get the last row (most recent date)
                last_row = latest_data.iloc[-1]
                # Default to 0 if key missing or nan
                current_stock = float(last_row.get("opening_stock_tonnes", 0.0))
                days_cover = float(last_row.get("days_of_cover", 0.0))

            results.append({
                "plant": pl,
                "material": mat,
                "total_15_day": round(sum(pred_vals), 2),
                "daily_predictions": daily_preds,
                "current_stock": round(current_stock, 2),
                "days_of_cover": round(days_cover, 1)
            })
            
        return results

    except Exception as e:
        print(f"Prediction error: {e}")
        logging.error(f"Prediction error: {e}")
        logging.error(traceback.format_exc())
        return None

def generate_mock_predictions(plant_name: str):
    """Generate realistic mock predictions if model/data fails"""
    today = date.today()
    predictions = []
    
    materials = ["Coking Coal", "Iron Ore Fines", "Limestone"]
    
    for material in materials:
        daily_preds = []
        base_value = 5000 if "Coal" in material else (8000 if "Iron" in material else 2000)
        
        for i in range(7):
            pred_date = today + timedelta(days=i)
            # Add some random variation and trend
            value = base_value * (1 + 0.1 * np.sin(i/2)) + np.random.normal(0, base_value * 0.05)
            
            daily_preds.append({
                "date": pred_date.isoformat(),
                "value": max(0, round(value, 2))
            })
            
        predictions.append({
            "material": material,
            "daily_predictions": daily_preds
        })
        
    return predictions

@app.route('/predict/<plant_id>', methods=['GET'])
def predict_plant(plant_id):
    """
    API Endpoint to get demand predictions for a plant
    """
    try:
        plant_map = {
            "bokaro": "Bokaro",
            "iisco": "IISCO",
            "durgapur": "Durgapur",
            "rourkela": "Rourkela",
            "bhilai": "Bhilai"
        }
        
        plant_name = plant_map.get(plant_id.lower())
        if not plant_name:
            return jsonify({"error": "Invalid plant ID"}), 400
            
        # Try real prediction
        try:
            if not model_loaded:
                load_model()
                
            df = get_plant_data(plant_name)
            if not df.empty:
                result = run_prediction(df)
                if result:
                    return jsonify({"plant": plant_id, "predictions": result})
        except Exception as e:
            print(f"Prediction failed for {plant_name}: {e}")
            traceback.print_exc()
            
        # Fallback to mock data
        print(f"Using mock predictions for {plant_name}")
        mock_preds = generate_mock_predictions(plant_name)
        return jsonify({
            "plant": plant_id,
            "predictions": mock_preds,
            "source": "simulated_fallback"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "model_loaded": model_loaded})

@app.route('/test-email-alert', methods=['POST'])
def test_email_alert():
    try:
        # Use simple mock mailer directly
        result = logistics_mailer.send_email()
        
        if result['status'] == 'success':
            return jsonify({"status": "success", "output": result['message']})
        else:
            return jsonify({"status": "error", "output": result['message']}), 500
            
    except Exception as e:
        logging.error(f"Error triggering email alert: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/optimize-procurement', methods=['POST'])
def optimize_procurement():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        # PENDING: Robust parsing of the specific Excel format (Key-Col A, Val-Col B)
        # We will scan the dataframe for keys.
        df = pd.read_excel(file, header=None)
        
        data_map = {}
        # Simple heuristic: Scanning first 50 rows, first 2 columns
        for r in range(min(len(df), 50)):
            key_cell = str(df.iloc[r, 0]).strip().lower()
            val_cell = df.iloc[r, 1] if len(df.columns) > 1 else None
            
            if "vessel name" in key_cell: data_map['name'] = val_cell
            if "imo" in key_cell: data_map['imo'] = str(val_cell)
            if "cargo" in key_cell or "material" in key_cell: data_map['material'] = val_cell
            if "quantity" in key_cell: data_map['quantity'] = val_cell
            if "origin" in key_cell: data_map['origin'] = val_cell
            if "laycan" in key_cell or "laydays" in key_cell: data_map['laycan'] = val_cell # logic to parse dates needed
            if "eta" in key_cell: data_map['eta'] = val_cell
        
        # Defaults if parsing fails
        v_name = data_map.get('name', 'Unknown Vessel')
        v_qty = float(data_map.get('quantity', 50000))
        v_mat = data_map.get('material', 'Coking Coal')
        v_origin = data_map.get('origin', 'Australia')
        
        # Map material string to Enum
        c_type = CargoType.COAL
        if "lime" in str(v_mat).lower(): c_type = CargoType.LIMESTONE
        
        # Create Objects
        cargo = Cargo(
            cargo_type=c_type,
            quantity_mt=v_qty,
            quality_grade="Standard",
            origin_country=str(v_origin),
            origin_port="Generic Port"
        )
        
        vessel = Vessel(
            id=data_map.get('imo', 'VMSC001'),
            name=str(v_name),
            imo_number=data_map.get('imo', '9999999'),
            dwt=v_qty * 1.2,
            cargo=cargo,
            laydays_start=date.today(), # Placeholder parsing
            laydays_end=date.today(),
            current_eta=datetime.now() # Placeholder parsing
        )
        
        # Run Optimizer
        optimizer = LogisticsOptimizer()
        # Mock weather delays for demo
        weather_delays = {"INHAL": 0.5, "INPPT": 1.0, "INVIS": 0.0} 
        
        result = optimizer.optimize_single_vessel(vessel, weather_delays=weather_delays)
        
        if result.success:
            plan = result.dispatch_plan
            
            # Serialize for JSON
            allocations = []
            for port_id, plant_id, qty in plan.port_allocations:
                 allocations.append({
                     "port": port_id,
                     "plant": plant_id,
                     "quantity": qty
                 })
                 
            return jsonify({
                "status": "success",
                "vessel": v_name,
                "material": v_mat,
                "quantity": v_qty,
                "total_cost": plan.total_cost,
                "allocations": allocations,
                "breakdown": plan.cost_breakdown
            })
        else:
             return jsonify({
                "status": "failed",
                "message": result.message
            }), 400

    except Exception as e:
        logging.error(f"Optimization error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/update-berth-status', methods=['POST'])
def update_berth_status():
    try:
        data = request.json
        berth_id = data.get('berth_id')
        status = data.get('status')
        vessel_name = data.get('vessel_name')
        
        if not berth_id or not status:
            return jsonify({"error": "Missing berth_id or status"}), 400
            
        # Update via Supabase (Server-side privileged client)
        update_data = {
            "status": status,
            "vessel_name": vessel_name,
            "updated_at": datetime.now().isoformat()
        }
        
        response = supabase.table("berths").update(update_data).eq("id", berth_id).execute()
        
        # Check if update was successful (Supabase-py v2 might return data or empty list)
        if hasattr(response, 'data') and response.data:
             return jsonify({"status": "success", "data": response.data})
        else:
             # Fallback check (if 204 or similar behavior)
             return jsonify({"status": "success", "message": "Update requested"})
             
    except Exception as e:
        logging.error(f"Error updating berth: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    load_model()
    app.run(port=5000, debug=True, use_reloader=False)
