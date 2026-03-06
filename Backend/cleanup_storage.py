import os
import random
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")

if not url or not key:
    print("Error: Missing credentials")
    exit(1)

supabase = create_client(url, key)

def cleanup_and_assign():
    print("Starting Storage Cleanup and Assignment...")
    
    # 1. Fetch valid (plant, material) pairs from consumption
    print("Fetching valid materials from plant_consumption...")
    # Fetching simplified list. For exact latest stock, we might need a better query, 
    # but let's first get the set of valid keys.
    response = supabase.table("plant_consumption").select("plant, material").execute()
    
    valid_pairs = set()
    for row in response.data:
        valid_pairs.add((row['plant'], row['material']))
        
    print(f"Found {len(valid_pairs)} valid plant-material pairs in consumption.")

    # 2. Fetch existing storage
    print("Fetching current plant_storage...")
    storage_resp = supabase.table("plant_storage").select("id, plant, material").execute()
    storage_rows = storage_resp.data
    
    # 3. Identify and Remove Invalid Entries
    ids_to_remove = []
    for row in storage_rows:
        if (row['plant'], row['material']) not in valid_pairs:
            ids_to_remove.append(row['id'])
            
    if ids_to_remove:
        print(f"Found {len(ids_to_remove)} entries in storage that are NOT in consumption. Removing...")
        try:
            # Delete in batches if needed, but simple delete for now
            supabase.table("plant_storage").delete().in_("id", ids_to_remove).execute()
            print("Cleanup complete.")
        except Exception as e:
            print(f"Error deleting rows: {e}")
    else:
        print("No invalid entries found in storage.")

    # 4. Assign Inventory (Capacity and Current Stock)
    print("Assigning Inventory (Capacity & Current Stock)...")
    
    # We loop through valid pairs to find latest stock and update
    # Note: Doing this one by one is slow but accurate for this scale.
    # A more efficient way would be using SQL functions if available.
    
    for plant, material in valid_pairs:
        try:
            # Get latest closing stock from consumption
            latest_consump = supabase.table("plant_consumption") \
                .select("closing_stock_tonnes") \
                .eq("plant", plant) \
                .eq("material", material) \
                .order("date", desc=True) \
                .limit(1) \
                .execute()
                
            current_stock = 0
            if latest_consump.data:
                current_stock = latest_consump.data[0].get('closing_stock_tonnes', 0) or 0
                
            # Determine max capacity (simple logic)
            max_capacity = 50000
            if "Coal" in material: max_capacity = 100000
            if "Ore" in material: max_capacity = 200000
            
            # Update plant_storage
            # We use upsert or update on (plant, material) match
            # But since we filtered `plant_storage` to match `valid_pairs`, we know it exists (or we insert)
            
            # Using upsert to match Unique constraint on (plant, material)
            upsert_data = {
                "plant": plant,
                "material": material,
                "current_stock_tonnes": current_stock,
                "max_capacity_tonnes": max_capacity,
                "updated_at": "now()"
            }
            
            supabase.table("plant_storage").upsert(upsert_data, on_conflict="plant, material").execute()
            print(f"Updated {plant} - {material}: Stock={current_stock}, Cap={max_capacity}")
            
        except Exception as e:
            print(f"Error updating {plant} - {material}: {e}")

    print("Storage assignment complete.")

if __name__ == "__main__":
    cleanup_and_assign()
