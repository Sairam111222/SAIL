import os
import pandas as pd
import numpy as np
import torch
import lightning.pytorch as pl
from lightning.pytorch.callbacks import EarlyStopping, LearningRateMonitor
from lightning.pytorch.loggers import TensorBoardLogger
from pytorch_forecasting import TemporalFusionTransformer, TimeSeriesDataSet
from pytorch_forecasting.data import GroupNormalizer
from pytorch_forecasting.metrics import QuantileLoss

def train_model():
    # 1. Load Data
    data_path = "Combined_5Plants_2Years_5Materials_27Features.csv"
    if not os.path.exists(data_path):
        print(f"Error: {data_path} not found.")
        return

    print("Loading data...")
    data = pd.read_csv(data_path)

    # 2. Preprocessing
    print("Preprocessing data...")
    # Convert date to datetime
    data["date"] = pd.to_datetime(data["date"])
    
    # Create time_idx (continuous integer index)
    # Assuming data is sorted by date, or we sort it
    data = data.sort_values(["plant", "material", "date"]).reset_index(drop=True)
    
    # We need a continuous time index for each group. 
    # Since we have multiple groups, we can just use the number of days from the start date.
    min_date = data["date"].min()
    data["time_idx"] = (data["date"] - min_date).dt.days
    
    # Create group_id
    data["group_id"] = data["plant"].astype(str) + "_" + data["material"].astype(str)
    
    # Handle NaNs
    # Fill numeric columns with 0 or appropriate value
    # For consumption, 0 might be valid (no consumption).
    cols_to_fill_zero = [
        "consumption_tonnes", "hot_metal_tonnes", "opening_stock_tonnes", 
        "receipts_tonnes", "closing_stock_tonnes", "pipeline_port_tonnes",
        "consumption_lag_1", "consumption_lag_7", "consumption_lag_14", "consumption_lag_28",
        "consumption_rolling_mean_7", "consumption_rolling_std_7", "stock_rolling_mean_7"
    ]
    for col in cols_to_fill_zero:
        if col in data.columns:
            data[col] = data[col].fillna(0.0).astype(float)
            
    # Ensure categorical variables are strings
    data["plant"] = data["plant"].astype(str)
    data["material"] = data["material"].astype(str)
    
    # Keep month and day_of_week as int for reals, or string for categoricals
    # Since we have missing categories in training, we use them as reals
    data["month"] = data["month"].astype(int)
    data["day_of_week"] = data["day_of_week"].astype(int)
    
    # Ensure time_idx is int
    data["time_idx"] = data["time_idx"].astype(int)
    
    print(f"Date range: {data['date'].min()} to {data['date'].max()}")

    # 3. Create TimeSeriesDataSet
    print("Creating TimeSeriesDataSet...")
    
    max_prediction_length = 15
    max_encoder_length = 30
    training_cutoff = data["time_idx"].max() - max_prediction_length

    # Filter groups that don't have data in the training period
    training_data_subset = data[data["time_idx"] <= training_cutoff]
    valid_groups = training_data_subset["group_id"].unique()
    data = data[data["group_id"].isin(valid_groups)].reset_index(drop=True)
    print(f"Filtered to {len(valid_groups)} groups present in training period.")
    
    # Debug: Check categoricals
    for col in ["plant", "material", "month", "day_of_week"]:
        train_vals = set(training_data_subset[col].unique())
        all_vals = set(data[col].unique())
        diff = all_vals - train_vals
        if diff:
            print(f"Warning: {col} has values in validation not in training: {diff}")

    training = TimeSeriesDataSet(
        data[lambda x: x.time_idx <= training_cutoff],
        time_idx="time_idx",
        target="consumption_tonnes",
        group_ids=["plant", "material"],
        min_encoder_length=max_encoder_length // 2,
        max_encoder_length=max_encoder_length,
        min_prediction_length=1,
        max_prediction_length=max_prediction_length,
        static_categoricals=["plant", "material"],
        time_varying_known_categoricals=[], # Removed month/day_of_week to avoid unknown category error
        time_varying_known_reals=["time_idx", "day_of_week", "month"],
        time_varying_unknown_reals=[
            "consumption_tonnes",
            "opening_stock_tonnes",
            "receipts_tonnes",
            "consumption_lag_1",
            "consumption_rolling_mean_7"
        ],
        target_normalizer=GroupNormalizer(
            groups=["plant", "material"], transformation="softplus"
        ),
        add_relative_time_idx=True,
        add_target_scales=True,
        add_encoder_length=True,
    )

    # Create validation set
    validation = TimeSeriesDataSet.from_dataset(training, data, predict=True, stop_randomization=True)

    # Create dataloaders
    batch_size = 64
    train_dataloader = training.to_dataloader(train=True, batch_size=batch_size, num_workers=0)
    val_dataloader = validation.to_dataloader(train=False, batch_size=batch_size * 10, num_workers=0)

    # 4. Initialize Model
    print("Initializing TFT Model...")
    tft = TemporalFusionTransformer.from_dataset(
        training,
        learning_rate=0.03,
        hidden_size=16,
        attention_head_size=1,
        dropout=0.1,
        hidden_continuous_size=8,
    )
    print(f"Number of parameters in network: {tft.size()/1e3:.1f}k")

    # 5. Train Model
    print("Starting training...")
    early_stop_callback = EarlyStopping(monitor="val_loss", min_delta=1e-4, patience=10, verbose=False, mode="min")
    lr_logger = LearningRateMonitor()
    
    trainer = pl.Trainer(
        max_epochs=15, # Limited epochs for demonstration speed
        accelerator="cpu",
        devices=1,
        enable_model_summary=True,
        gradient_clip_val=0.1,
        callbacks=[lr_logger, early_stop_callback],
        limit_train_batches=50, # Limit batches for speed
    )

    trainer.fit(
        tft,
        train_dataloaders=train_dataloader,
        val_dataloaders=val_dataloader,
    )

    # 6. Save Model
    print("Saving model...")
    best_model_path = trainer.checkpoint_callback.best_model_path
    print(f"Best model path: {best_model_path}")
    
    # Load best model
    best_tft = TemporalFusionTransformer.load_from_checkpoint(best_model_path)
    
    # Save the model object for easy loading later
    torch.save(best_tft.state_dict(), "tft_model.pth")
    print("Model state dict saved to tft_model.pth")
    
    # Also save the training dataset parameters (needed for inference)
    torch.save(training.get_parameters(), "dataset_params.pth")
    print("Dataset parameters saved to dataset_params.pth")

if __name__ == "__main__":
    try:
        train_model()
    except Exception as e:
        import traceback
        with open("crash.log", "w") as f:
            traceback.print_exc(file=f)
        print(f"Crashed: {e}")
