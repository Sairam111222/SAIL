"""
SAIL Logistics Cost Optimization Engine
=========================================

A system-driven logistics optimization module for minimizing transportation costs
in steel supply chain operations for SAIL (Steel Authority of India Limited).

Features:
- Optimal vessel-port-plant dispatch planning
- Cost minimization across ocean freight, port handling, rail freight, demurrage
- Predictive ETA with weather integration
- What-if scenario analysis
- Constraint satisfaction (plant capacity, port limits, Haldia sequence, etc.)

Usage:
    python main.py                    # Run the optimizer demo
    python main.py --help             # Show help
    python demo.py                    # Interactive decision support

Author: SAIL Logistics Optimization Team
"""

import sys
import os

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime, date
from typing import List, Dict

from models.entities import (
    Plant, Port, Vessel, Route, Cargo, CargoType,
    SAIL_PLANTS, INDIAN_PORTS, PORT_PLANT_ROUTES
)
from models.costs import CostCalculator, format_cost_inr
from optimization.solver import LogisticsOptimizer, print_dispatch_plan
from optimization.constraints import ConstraintManager
from predictive.eta_predictor import ETAPredictor
from predictive.weather_monitor import WeatherMonitor


def create_sample_vessel(
    vessel_id: str = "V001",
    name: str = "MV Pacific Star",
    cargo_type: CargoType = CargoType.COAL,
    quantity_mt: float = 75000,
    origin_country: str = "AUSTRALIA",
    laydays_start: date = None,
    laydays_end: date = None
) -> Vessel:
    """Create a sample vessel for testing"""
    if laydays_start is None:
        laydays_start = date.today()
    if laydays_end is None:
        laydays_end = date.today() + __import__('datetime').timedelta(days=10)
    
    cargo = Cargo(
        cargo_type=cargo_type,
        quantity_mt=quantity_mt,
        quality_grade="Premium",
        origin_country=origin_country,
        origin_port="Major Port"
    )
    
    return Vessel(
        id=vessel_id,
        name=name,
        imo_number=f"IMO{hash(vessel_id) % 10000000:07d}",
        dwt=quantity_mt * 1.1,  # Approximate DWT
        cargo=cargo,
        laydays_start=laydays_start,
        laydays_end=laydays_end,
        current_eta=datetime.now() + __import__('datetime').timedelta(days=5)
    )


def print_system_status():
    """Print current system status"""
    print("\n" + "=" * 70)
    print("SAIL LOGISTICS COST OPTIMIZATION ENGINE".center(70))
    print("=" * 70)
    
    print("\n[SYSTEM STATUS]\n")
    
    # Plants
    print("[STEEL PLANTS]")
    for plant_id, plant in SAIL_PLANTS.items():
        coal_days = plant.coal_stock_days
        lime_days = plant.limestone_stock_days
        coal_status = "[OK]" if coal_days >= plant.min_coal_days else "[LOW]"
        lime_status = "[OK]" if lime_days >= plant.min_limestone_days else "[LOW]"
        print(f"   {plant.name} ({plant.state})")
        print(f"      Coal: {plant.current_coal_stock:,.0f} MT ({coal_days:.0f} days) {coal_status}")
        print(f"      Limestone: {plant.current_limestone_stock:,.0f} MT ({lime_days:.0f} days) {lime_status}")
    
    print("\n[PORTS]")
    weather = WeatherMonitor()
    for port_id, port in INDIAN_PORTS.items():
        w = weather.get_current_weather(port_id)
        status = "[OPEN]" if w.is_operational else "[CLOSED]"
        print(f"   {port.name}: {status} | {w.condition.capitalize()} | Congestion: {port.current_congestion_days} days")



def run_optimization_demo():
    """Run a complete optimization demo"""
    print_system_status()
    
    # Create sample vessels
    vessels = [
        create_sample_vessel("V001", "MV Pacific Star", CargoType.COAL, 75000, "AUSTRALIA"),
        create_sample_vessel("V002", "MV Indonesia Pride", CargoType.COAL, 60000, "INDONESIA"),
        create_sample_vessel("V003", "MV Oman Gulf", CargoType.LIMESTONE, 45000, "OMAN"),
    ]
    
    print("\n" + "-" * 70)
    print("[INCOMING VESSELS]".center(70))
    print("-" * 70)
    
    for v in vessels:
        print(f"\n   {v.name} [{v.id}]")
        print(f"      Cargo: {v.cargo.quantity_mt:,.0f} MT of {v.cargo.cargo_type.value.upper()}")
        print(f"      From: {v.cargo.origin_country}")
        print(f"      ETA: {v.current_eta.strftime('%Y-%m-%d')}")
        print(f"      Laydays: {v.laydays_start} to {v.laydays_end}")
    
    # Get weather delays
    weather = WeatherMonitor()
    weather_delays = weather.get_weather_delays()
    
    print("\n" + "-" * 70)
    print("[WEATHER IMPACT - 5-day forecast]".center(70))
    print("-" * 70)
    
    for port_id, delay in sorted(weather_delays.items(), key=lambda x: x[1]):
        port = INDIAN_PORTS[port_id]
        print(f"   {port.name}: {delay:.1f} days expected delay")
    
    # Run optimization
    print("\n" + "-" * 70)
    print("[OPTIMIZATION RESULTS]".center(70))
    print("-" * 70)
    
    optimizer = LogisticsOptimizer()
    
    for vessel in vessels:
        print(f"\n=== {vessel.name} ===")
        result = optimizer.optimize_single_vessel(vessel, weather_delays=weather_delays)
        
        if result.success:
            plan = result.dispatch_plan
            print(f"Status: ✓ OPTIMAL")
            print(f"Solver Time: {result.solver_time_ms:.1f}ms")
            
            print("\nDispatch Plan:")
            for port_id, plant_id, qty in plan.port_allocations:
                port = INDIAN_PORTS[port_id]
                plant = SAIL_PLANTS[plant_id]
                print(f"   {port.name} → {plant.name}: {qty:,.0f} MT")
            
            print("\nCost Breakdown:")
            for key, val in plan.cost_breakdown.items():
                if key != "total" and val > 0:
                    print(f"   {key.replace('_', ' ').title()}: {format_cost_inr(val)}")
            print(f"   ──────────────────────")
            print(f"   TOTAL: {format_cost_inr(plan.total_cost)}")
        else:
            print(f"Status: ✗ FAILED")
            print(f"Reason: {result.message}")
    
    # Summary
    print("\n" + "=" * 70)
    print("OPTIMIZATION COMPLETE".center(70))
    print("=" * 70)


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description="SAIL Logistics Cost Optimization Engine",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
    python main.py              Run optimization demo
    python main.py --status     Show system status only
    python demo.py              Interactive decision support
        """
    )
    
    parser.add_argument(
        "--status", 
        action="store_true",
        help="Show system status only"
    )
    
    args = parser.parse_args()
    
    if args.status:
        print_system_status()
    else:
        run_optimization_demo()


if __name__ == "__main__":
    main()
