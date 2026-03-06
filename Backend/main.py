import threading
import time
import schedule
import logging
import sys
import os

# Ensure we can import from local directories
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from demand_api import app, load_model
from email_automation.check_inventory_levels import check_inventory
from flask import request, jsonify
from datetime import date, datetime, timedelta
from optimizer.models.entities import Vessel, Cargo, CargoType
from optimizer.optimization.solver import LogisticsOptimizer

# Configure main logger
logging.basicConfig(
    level=logging.INFO, 
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("backend_main.log"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

def run_scheduler():
    """Runs the scheduler in a separate thread."""
    logger.info("background_service: Scheduler thread started.")
    
    # Run once strictly on startup
    try:
        logger.info("background_service: Running initial inventory check...")
        check_inventory()
    except Exception as e:
        logger.error(f"background_service: Error in initial inventory check: {e}")

    # Schedule subsequent runs
    schedule.every(6).hours.do(check_inventory)
    logger.info("background_service: Vital check scheduled every 6 hours.")
    
    while True:
        try:
            schedule.run_pending()
        except Exception as e:
            logger.error(f"background_service: Scheduler loop error: {e}")
        time.sleep(60)

@app.route('/api/optimize', methods=['POST'])
def run_optimization():
    """
    API Endpoint to run logistics optimization for a single vessel.
    Accepts JSON with vessel details, or uses defaults for demo.
    """
    try:
        data = request.json or {}
        logger.info(f"api: Received optimization request: {data}")
        
        # Create a vessel from data or use default (Demo Mode)
        cargo = Cargo(
            cargo_type=CargoType.COAL if data.get('cargo_type', 'COAL') == 'COAL' else CargoType.LIMESTONE,
            quantity_mt=float(data.get('quantity', 75000)),
            quality_grade="Premium",
            origin_country=data.get('origin', "AUSTRALIA"),
            origin_port="Gladstone"
        )
        
        vessel = Vessel(
            id=data.get('vessel_id', "V-101"),
            name=data.get('vessel_name', "MV Pacific Star"),
            imo_number=f"IMO{hash(data.get('vessel_name', 'V-101')) % 10000000}",
            dwt=cargo.quantity_mt * 1.1,
            cargo=cargo,
            laydays_start=date.today(),
            laydays_end=date.today() + timedelta(days=10),
            current_eta=datetime.now() + timedelta(days=5)
        )
        
        optimizer = LogisticsOptimizer()
        
        # Set market index if provided
        market_index = float(data.get('market_index', 1.0))
        optimizer.cost_calculator.set_market_index(market_index)
        
        # In a real app, we'd fetch real weather here. For now, use what's passed or empty.
        weather_delays = data.get('weather_delays', {})
        
        result = optimizer.optimize_single_vessel(vessel, weather_delays=weather_delays)
        
        if result.success:
            logger.info("api: Optimization successful")
            return jsonify({
                "status": "success",
                "dispatch_plan": {
                    "port_allocations": [
                        {"port": p, "plant": pl, "quantity": q} 
                        for p, pl, q in result.dispatch_plan.port_allocations
                    ],
                    "total_cost": result.dispatch_plan.total_cost,
                    "cost_breakdown": result.dispatch_plan.cost_breakdown
                },
                "message": result.message
            })
        else:
            logger.warning(f"api: Optimization failed: {result.message}")
            return jsonify({
                "status": "error",
                "message": result.message
            }), 400
            
    except Exception as e:
        logger.error(f"Optimization API error: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == "__main__":
    logger.info("system: SAIL Backend System Starting...")
    
    # 1. Load AI Models
    # We load here so they are available in memory for the API and potentially shared/cached
    logger.info("system: Initializing AI Models...")
    try:
        load_model()
        logger.info("system: AI Models loaded successfully.")
    except Exception as e:
        logger.error(f"system: Critical Error loading models: {e}")
        # We continue, as maybe API can still serve other things, or it will retry on request
    
    # 2. Start Background Services
    logger.info("system: Launching background services...")
    scheduler_thread = threading.Thread(target=run_scheduler, daemon=True)
    scheduler_thread.start()
    
    # 3. Start API Server
    logger.info("system: Starting Flask API Server on port 5000...")
    # use_reloader=False prevents the script from running twice
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
