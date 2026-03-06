import os
import pandas as pd
import numpy as np
import torch
from pytorch_forecasting import TemporalFusionTransformer, TimeSeriesDataSet
from pytorch_forecasting.data import GroupNormalizer

def predict_custom():
    # 1. Load Custom Data
    input_file = "custom_input.csv"
    if not os.path.exists(input_file):
        print(f"Error: {input_file} not found.")
        return

    print(f"Loading data from {input_file}...")
    # Load and handle potential comments/empty lines
    try:
        data = pd.read_csv(input_file, comment='#')
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    required_cols = ['date', 'plant', 'material', 'consumption_tonnes']
    if not all(col in data.columns for col in required_cols):
        print(f"Error: CSV must contain columns: {required_cols}")
        return

    # 2. Preprocessing (Feature Engineering)
    print("Preprocessing data...")
    data['date'] = pd.to_datetime(data['date'])
    data = data.sort_values('date')
    
    # We need at least 30 days for the encoder
    if len(data) < 30:
        print(f"Warning: Data has {len(data)} rows. Model was trained with encoder length 30. Padding might be needed or accuracy low.")
    
    # Fill missing features that model expects
    # 'opening_stock_tonnes', 'receipts_tonnes' -> Set to 0 if not provided
    # 'consumption_lag_1', 'consumption_rolling_mean_7' -> Calculate
    
    if 'opening_stock_tonnes' not in data.columns:
        data['opening_stock_tonnes'] = 0.0
    if 'receipts_tonnes' not in data.columns:
        data['receipts_tonnes'] = 0.0
        
    # Calculate Time Features
    min_date = data['date'].min()
    data['time_idx'] = (data['date'] - min_date).dt.days
    data['month'] = data['date'].dt.month
    data['day_of_week'] = data['date'].dt.dayofweek
    data['group_id'] = data['plant'].astype(str) + "_" + data['material'].astype(str)
    
    # Calculate Lags and Rolling features
    # Since we might have multiple groups mixed in CSV, group by plant/material
    processed_dfs = []
    for name, group in data.groupby(['plant', 'material']):
        group = group.copy().sort_values('date')
        
        # Shift for lag
        group['consumption_lag_1'] = group['consumption_tonnes'].shift(1).fillna(method='bfill')
        
        # Rolling stats
        group['consumption_rolling_mean_7'] = group['consumption_tonnes'].rolling(window=7, min_periods=1).mean()
        
        # Rolling stock (if relevant, else 0)
        group['stock_rolling_mean_7'] = 0.0
        
        # Fill first few rows where lag/rolling might be NaN if not handled by min_periods
        group = group.fillna(0)
        
        processed_dfs.append(group)
        
    data = pd.concat(processed_dfs)
    
    # Ensure types
    data["plant"] = data["plant"].astype(str)
    data["material"] = data["material"].astype(str)
    data["month"] = data["month"].astype(int)
    data["day_of_week"] = data["day_of_week"].astype(int)
    data["time_idx"] = data["time_idx"].astype(int)
    
    cols_to_float = [
        "consumption_tonnes", "hot_metal_tonnes", "opening_stock_tonnes", 
        "receipts_tonnes", "consumption_lag_1", "consumption_rolling_mean_7"
    ]
    for col in cols_to_float:
        if col in data.columns:
            data[col] = data[col].astype(float)
        else:
            data[col] = 0.0 # Ensure column exists

    # 3. Prepare for Prediction (Add Future 15 Days)
    print("Preparing prediction dataframe...")
    max_encoder_length = 30
    last_date = data['date'].max()
    
    future_dates = pd.date_range(start=last_date + pd.Timedelta(days=1), periods=15)
    
    future_rows = []
    for unique_group in data['group_id'].unique():
        plant, material = unique_group.split('_', 1) # simple split
        # Better to get from last row of group
        last_row = data[data['group_id'] == unique_group].iloc[-1]
        
        for date in future_dates:
            row = last_row.copy()
            row['date'] = date
            row['time_idx'] += (date - last_date).days
            row['consumption_tonnes'] = 0.0 # Unknown future
            row['month'] = date.month
            row['day_of_week'] = date.weekday()
            # Keep static features
            future_rows.append(row)
            
    future_data = pd.DataFrame(future_rows)
    combined_data = pd.concat([data, future_data], ignore_index=True)
    
    # Recalculate types after compat
    combined_data['time_idx'] = combined_data['time_idx'].astype(int)
    
    # 4. Load Model
    params_path = "models/dataset_params.pth"
    ckpt_path = "models/best_model.ckpt"
    
    if not os.path.exists(params_path) or not os.path.exists(ckpt_path):
        print("Model files not found in models/ directory.")
        return

    print("Loading model...")
    dataset_params = torch.load(params_path, weights_only=False)
    tft = TemporalFusionTransformer.load_from_checkpoint(ckpt_path, weights_only=False)
    tft.eval()
    
    # 5. Create Dataset & Predict
    print("Running prediction...")
    # We must use proper unknown reals list from params
    
    # Fix for missing columns in custom data compared to training
    # Training might have had others like 'pipeline_port_tonnes', 'closing_stock_tonnes'
    # We add them as 0
    training_reals = dataset_params['time_varying_unknown_reals']
    for col in training_reals:
        if col not in combined_data.columns:
            combined_data[col] = 0.0
            
    training = TimeSeriesDataSet.from_parameters(dataset_params, data) # Use original data for params structure
    
    # Predict on combined
    pred_ds = TimeSeriesDataSet.from_dataset(
        training, 
        combined_data, 
        predict=True, 
        stop_randomization=True
    )
    pred_loader = pred_ds.to_dataloader(train=False, batch_size=64, num_workers=0)
    
    raw_predictions = tft.predict(pred_loader, mode="raw", return_x=True, return_index=True)
    predictions = raw_predictions.output.prediction[..., 3] # Median
    index_df = raw_predictions.index
    
    # 6. Report Results
    print("\n" + "="*50)
    print("CUSTOM FORECAST RESULTS (Next 15 Days)")
    print("="*50)
    
    for i in range(len(index_df)):
        plant = index_df.iloc[i]["plant"]
        material = index_df.iloc[i]["material"]
        
        pred_values = predictions[i].detach().cpu().numpy()
        total_demand = np.sum(pred_values)
        
        print(f"\nPlant: {plant}")
        print(f"Material: {material}")
        print(f"Predicted 15-Day Total Usage: {total_demand:,.2f} Tonnes")
        print("-" * 30)
        print("Daily Breakdown:")
        for day_idx, val in enumerate(pred_values):
            d = future_dates[day_idx].strftime('%Y-%m-%d')
            print(f"  {d}: {val:,.2f}")
            
if __name__ == "__main__":
    predict_custom()
