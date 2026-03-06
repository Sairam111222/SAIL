import csv
import random
from datetime import date, timedelta
import os

plants_data = [
    {"id": "bokaro", "name": "Bokaro (BSL)", "Plant": "Bokaro"},
    {"id": "iisco", "name": "IISCO (ISP)", "Plant": "IISCO"},
    {"id": "durgapur", "name": "Durgapur (DSP)", "Plant": "Durgapur"},
    {"id": "rourkela", "name": "Rourkela (RSP)", "Plant": "Rourkela"},
    {"id": "bhilai", "name": "Bhilai (BSP)", "Plant": "Bhilai"}
]

columns = [
    "date", "plant", "material", "consumption_tonnes", "hot_metal_tonnes", 
    "opening_stock_tonnes", "receipts_tonnes", "closing_stock_tonnes", 
    "days_of_cover", "min_stock_tonnes", "max_stock_tonnes", "reorder_level_tonnes", 
    "pipeline_port_tonnes", "high_demand_flag", "stockout_risk", "monsoon_flag", 
    "fy_end_flag", "day_of_week", "week_of_year", "month", "consumption_lag_1", 
    "consumption_lag_7", "consumption_lag_14", "consumption_lag_28", 
    "consumption_rolling_mean_7", "consumption_rolling_std_7", 
    "stock_rolling_mean_7", "Plant"
]

materials_config = [
    {
        "name": "Coking Coal Mid-Vol",
        "min_cons": 4000, "max_cons": 7000,
        "opening_stock": 100000,
        "min_rec": 0, "max_rec": 15000,
        "pipeline_min": 5000, "pipeline_max": 30000
    },
    {
        "name": "Coking Coal Premium",
        "min_cons": 2000, "max_cons": 4500,
        "opening_stock": 50000,
        "min_rec": 0, "max_rec": 10000,
        "pipeline_min": 3000, "pipeline_max": 20000
    },
    {
        "name": "Limestone",
        "min_cons": 1500, "max_cons": 3500,
        "opening_stock": 40000,
        "min_rec": 0, "max_rec": 8000,
        "pipeline_min": 2000, "pipeline_max": 15000
    }
]

start_date = date(2025, 11, 5)
end_date = date(2025, 12, 5)
delta = end_date - start_date
dates = [start_date + timedelta(days=i) for i in range(delta.days + 1)]

# Dummy logic for realistic-looking data
def get_random_value(min_val, max_val):
    return random.randint(min_val, max_val)

for plant_info in plants_data:
    filename = f"{plant_info['id']}_consumption.csv"
    
    # We will overwrite the previous simple files with this complex format
    with open(filename, 'w', newline='') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=columns)
        writer.writeheader()
        
        # State for each material
        material_states = {}
        for mat in materials_config:
            material_states[mat["name"]] = mat["opening_stock"]
        
        for i, day in enumerate(dates):
            for mat_config in materials_config:
                mat_name = mat_config["name"]
                
                consumption = get_random_value(mat_config["min_cons"], mat_config["max_cons"])
                receipts = get_random_value(mat_config["min_rec"], mat_config["max_rec"]) if random.random() > 0.7 else 0 
                
                current_stock = material_states[mat_name]
                closing_stock = current_stock - consumption + receipts
                material_states[mat_name] = closing_stock
                
                # Approximate hot metal production based on total fuel/flux (very rough approximation per row)
                # Just keeping it proportional to consumption for visualization
                hot_metal = consumption * 2.1 
                
                row = {
                    "date": day.strftime("%Y-%m-%d"),
                    "plant": plant_info['name'],
                    "material": mat_name,
                    "consumption_tonnes": consumption,
                    "hot_metal_tonnes": int(hot_metal),
                    "opening_stock_tonnes": current_stock,
                    "receipts_tonnes": receipts,
                    "closing_stock_tonnes": closing_stock,
                    "days_of_cover": round(closing_stock / (mat_config["min_cons"] + 100), 1),
                    "min_stock_tonnes": mat_config["opening_stock"] // 2,
                    "max_stock_tonnes": mat_config["opening_stock"] * 2,
                    "reorder_level_tonnes": int(mat_config["opening_stock"] * 0.8),
                    "pipeline_port_tonnes": get_random_value(mat_config["pipeline_min"], mat_config["pipeline_max"]),
                    "high_demand_flag": 1 if consumption > (mat_config["max_cons"] * 0.9) else 0,
                    "stockout_risk": 1 if closing_stock < (mat_config["opening_stock"] * 0.3) else 0,
                    "monsoon_flag": 0, # Nov-Dec is not monsoon
                    "fy_end_flag": 0,
                    "day_of_week": day.weekday(),
                    "week_of_year": day.isocalendar()[1],
                    "month": day.month,
                    "consumption_lag_1": "", 
                    "consumption_lag_7": "",
                    "consumption_lag_14": "",
                    "consumption_lag_28": "",
                    "consumption_rolling_mean_7": "",
                    "consumption_rolling_std_7": "",
                    "stock_rolling_mean_7": "",
                    "Plant": plant_info['Plant']
                }
                writer.writerow(row)
    print(f"Generated {filename}")
