import os
import pandas as pd
import numpy as np
import torch
import matplotlib.pyplot as plt
import seaborn as sns
from pytorch_forecasting import TemporalFusionTransformer, TimeSeriesDataSet
from pytorch_forecasting.data import GroupNormalizer

def predict_and_prioritize():
    # 1. Load Data
    data_path = "Combined_5Plants_2Years_5Materials_27Features.csv"
    if not os.path.exists(data_path):
        print(f"Error: {data_path} not found.")
        return

    print("Loading data for prediction...")
    data = pd.read_csv(data_path)

    # Preprocessing (Must match training)
    data["date"] = pd.to_datetime(data["date"])
    min_date = data["date"].min()
    data["time_idx"] = (data["date"] - min_date).dt.days
    data["group_id"] = data["plant"].astype(str) + "_" + data["material"].astype(str)
    
    cols_to_fill_zero = [
        "consumption_tonnes", "hot_metal_tonnes", "opening_stock_tonnes", 
        "receipts_tonnes", "closing_stock_tonnes", "pipeline_port_tonnes",
        "consumption_lag_1", "consumption_lag_7", "consumption_lag_14", "consumption_lag_28",
        "consumption_rolling_mean_7", "consumption_rolling_std_7", "stock_rolling_mean_7"
    ]
    for col in cols_to_fill_zero:
        if col in data.columns:
            data[col] = data[col].fillna(0.0)
            
    data["plant"] = data["plant"].astype(str)
    data["material"] = data["material"].astype(str)
    data["month"] = data["month"].astype(int)
    data["day_of_week"] = data["day_of_week"].astype(int)
    data["time_idx"] = data["time_idx"].astype(int)
    data["consumption_tonnes"] = data["consumption_tonnes"].astype(float)

    max_prediction_length = 15
    max_encoder_length = 30

    # 2. Load Model and Dataset Parameters
    params_path = "models/dataset_params.pth"
    if not os.path.exists(params_path):
        print(f"Error: {params_path} not found.")
        return

    print("Loading dataset parameters...")
    dataset_params = torch.load(params_path, weights_only=False)
    
    # Load model
    ckpt_path = "models/best_model.ckpt"
    if not os.path.exists(ckpt_path):
        print(f"Error: {ckpt_path} not found.")
        return
        
    print(f"Loading model from {ckpt_path}...")
    
    # Load model
    try:
        tft = TemporalFusionTransformer.load_from_checkpoint(ckpt_path, weights_only=False)
    except Exception as e:
        print(f"Error loading checkpoint: {e}")
        return
        
    tft.eval()

    # 3. Make Predictions
    print("Making predictions...")

    
    # Actually, to predict the *unknown future*, we need to construct the future dataframe
    # with known reals (date, month, day_of_week) and unknown reals (filled with 0 or last value).
    # But for simplicity here, let's predict on the *validation* set (last 15 days of existing data)
    # OR if the user wants "next 15 days" from the end of the file.
    # The file ends at 2024-08-28.
    # Let's try to predict the next 15 days after 2024-08-28.
    
    last_date = data["date"].max()
    print(f"Last date in data: {last_date}")
    
    # Create future dates
    future_dates = pd.date_range(start=last_date + pd.Timedelta(days=1), periods=15)
    
    # Create future dataframe
    future_rows = []
    groups = data.groupby(["plant", "material"])
    
    for (plant, material), group in groups:
        last_row = group.iloc[-1]
        for date in future_dates:
            row = last_row.copy()
            row["date"] = date
            row["time_idx"] += (date - last_date).days
            row["consumption_tonnes"] = 0.0 # Unknown
            row["month"] = int(date.month)
            row["day_of_week"] = int(date.dayofweek)
            # Update lag/rolling features if possible, or just keep them static/0 for this demo
            # In a real scenario, we would update them step-by-step.
            future_rows.append(row)
            
    future_data = pd.DataFrame(future_rows)
    
    # Combine with history for context
    # We need at least max_encoder_length history
    history_cutoff = data["time_idx"].max() - max_encoder_length
    context_data = data[data["time_idx"] > history_cutoff]
    
    combined_data = pd.concat([context_data, future_data], ignore_index=True)
    
    # Ensure types match
    combined_data["consumption_tonnes"] = combined_data["consumption_tonnes"].astype(float)
    combined_data["time_idx"] = combined_data["time_idx"].astype(int)
    combined_data["month"] = combined_data["month"].astype(float)
    combined_data["day_of_week"] = combined_data["day_of_week"].astype(float)
    
    # Cast other reals to float
    for col in ["opening_stock_tonnes", "receipts_tonnes", "consumption_lag_1", "consumption_rolling_mean_7"]:
        if col in combined_data.columns:
            combined_data[col] = combined_data[col].astype(float)
            
    print("Combined data dtypes:")
    print(combined_data.dtypes)
    
    print("Reals in params:", dataset_params.get('time_varying_unknown_reals'))
    print("Known reals in params:", dataset_params.get('time_varying_known_reals'))
    
    # Cast stock_rolling_mean_7 just in case
    if "stock_rolling_mean_7" in combined_data.columns:
         combined_data["stock_rolling_mean_7"] = pd.to_numeric(combined_data["stock_rolling_mean_7"], errors='coerce').fillna(0.0)
    
    # Create prediction dataset
    # We use TimeSeriesDataSet.from_parameters to ensure consistency with training
    # But we need to update the data
    
    # Filter groups in combined_data to match those in dataset_params
    # dataset_params['categorical_encoders']['plant'].classes_
    # But simpler: just use from_dataset with the training dataset object we can recreate
    
    # Recreate training dataset object from params?
    # Or just use the one we defined above? No, we deleted it.
    # Let's recreate it using save_params logic
    
    training = TimeSeriesDataSet.from_parameters(dataset_params, data)
    
    pred_ds = TimeSeriesDataSet.from_dataset(
        training, 
        combined_data, 
        predict=True, 
        stop_randomization=True
    )
    pred_loader = pred_ds.to_dataloader(train=False, batch_size=64, num_workers=0)
    
    # Predict
    # raw_predictions returns (output, x, index, decoder_lengths, y)
    raw_predictions = tft.predict(pred_loader, mode="raw", return_x=True, return_index=True)
    
    # Extract predictions (mean or median)
    # output is [batch_size, prediction_length, quantiles]
    # We usually want the 0.5 quantile (median)
    predictions = raw_predictions.output.prediction[..., 3] # 0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98
    # Actually default quantiles are [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98] -> index 3 is median
    
    # Get index to map back to groups
    index = raw_predictions.x["decoder_target"] # This might not be the index dataframe
    # The index dataframe is raw_predictions.index
    index_df = raw_predictions.index
    
    # 4. Analyze and Prioritize
    print("Analyzing forecasts...")
    results = []
    
    for i in range(len(index_df)):
        group_id_row = index_df.iloc[i]
        # group_id_row contains time_idx of the first prediction step
        # We need to map this back to plant/material
        # The TimeSeriesDataSet index usually contains the group identifiers
        
        # Let's look at the index columns
        # They should be 'time_idx', 'plant', 'material'
        
        plant = group_id_row["plant"]
        material = group_id_row["material"]
        
        # Get predictions for this group
        group_pred = predictions[i].detach().cpu().numpy()
        total_predicted_demand = np.sum(group_pred)
        
        # Get available stock (closing stock of the last known day)
        # We can find this in the original data
        last_stock = data[(data["plant"] == plant) & (data["material"] == material)].iloc[-1]["closing_stock_tonnes"]
        
        shortage = total_predicted_demand - last_stock
        
        results.append({
            "plant": plant,
            "material": material,
            "predicted_demand_15d": total_predicted_demand,
            "available_stock": last_stock,
            "shortage": shortage,
            "urgency": shortage if shortage > 0 else 0
        })
        
    results_df = pd.DataFrame(results)
    results_df = results_df.sort_values("urgency", ascending=False)
    
    print("\n=== Prioritized Plant List (High Urgency First) ===")
    print(results_df[["plant", "material", "shortage", "urgency"]])
    
    # Save results
    results_df.to_csv("prioritized_plants.csv", index=False)
    
    # 5. Visualize
    print("Generating visualizations...")
    plt.figure(figsize=(12, 6))
    sns.barplot(data=results_df.head(10), x="shortage", y="plant", hue="material")
    plt.title("Top Plant Shortages (Next 15 Days)")
    plt.xlabel("Shortage (Tonnes)")
    plt.tight_layout()
    plt.savefig("plant_prioritization.png")
    print("Saved plant_prioritization.png")
    
    # Plot forecast for the top urgency plant
    if not results_df.empty:
        top_plant = results_df.iloc[0]
        p = top_plant["plant"]
        m = top_plant["material"]
        
        # Find the prediction index for this group
        # This is a bit tricky with the batching, but we can filter the index_df
        # Assuming one prediction per group for the future
        
        # Let's just plot the historical + predicted for this group
        hist_data = data[(data["plant"] == p) & (data["material"] == m)]
        
        plt.figure(figsize=(12, 6))
        plt.plot(hist_data["date"].iloc[-60:], hist_data["consumption_tonnes"].iloc[-60:], label="Historical")
        
        # Plot prediction
        # We need the specific prediction array
        # We can iterate to find it
        for i in range(len(index_df)):
            if index_df.iloc[i]["plant"] == p and index_df.iloc[i]["material"] == m:
                pred_values = predictions[i].detach().cpu().numpy()
                pred_dates = pd.date_range(start=last_date + pd.Timedelta(days=1), periods=len(pred_values))
                plt.plot(pred_dates, pred_values, label="Forecast", linestyle="--")
                break
                
        plt.title(f"Demand Forecast: {p} - {m}")
        plt.legend()
        plt.tight_layout()
        plt.savefig(f"forecast_{p}_{m}.png")
        print(f"Saved forecast_{p}_{m}.png")

if __name__ == "__main__":
    try:
        predict_and_prioritize()
    except Exception as e:
        import traceback
        with open("crash_predict.log", "w") as f:
            traceback.print_exc(file=f)
        print(f"Crashed: {e}")
