import os
import pandas as pd
import numpy as np
import torch
from pytorch_forecasting import TimeSeriesDataSet
from pytorch_forecasting.data import GroupNormalizer

def save_params():
    # 1. Load Data
    data_path = "Combined_5Plants_2Years_5Materials_27Features.csv"
    print("Loading data...")
    data = pd.read_csv(data_path)

    # 2. Preprocessing
    print("Preprocessing data...")
    data["date"] = pd.to_datetime(data["date"])
    data = data.sort_values(["plant", "material", "date"]).reset_index(drop=True)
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
            data[col] = data[col].fillna(0.0).astype(float)
            
    data["plant"] = data["plant"].astype(str)
    data["material"] = data["material"].astype(str)
    data["month"] = data["month"].astype(int)
    data["day_of_week"] = data["day_of_week"].astype(int)
    data["time_idx"] = data["time_idx"].astype(int)

    # 3. Create TimeSeriesDataSet
    print("Creating TimeSeriesDataSet...")
    max_prediction_length = 15
    max_encoder_length = 30
    training_cutoff = data["time_idx"].max() - max_prediction_length

    training_data_subset = data[data["time_idx"] <= training_cutoff]
    valid_groups = training_data_subset["group_id"].unique()
    data = data[data["group_id"].isin(valid_groups)].reset_index(drop=True)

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
        time_varying_known_categoricals=[], 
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

    print("Saving dataset parameters...")
    torch.save(training.get_parameters(), "dataset_params.pth")
    print("Done.")

if __name__ == "__main__":
    save_params()
