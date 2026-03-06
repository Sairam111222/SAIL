"""
SAIL Logistics Cost Optimization - Interactive Demo
====================================================

Console-based decision support interface for logistics planners.

Features:
- Input vessel details
- Run optimization
- Compare port options
- What-if analysis
- View cost breakdown

Usage:
    python demo.py
"""

import sys
import os
from datetime import datetime, date, timedelta

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from models.entities import (
    Vessel, Cargo, CargoType, VesselStatus,
    SAIL_PLANTS, INDIAN_PORTS, PORT_PLANT_ROUTES
)
from models.costs import CostCalculator, format_cost_inr
from optimization.solver import LogisticsOptimizer, print_dispatch_plan
from predictive.eta_predictor import ETAPredictor
from predictive.weather_monitor import WeatherMonitor


def clear_screen():
    """Clear console screen"""
    os.system('cls' if os.name == 'nt' else 'clear')


def print_header(title: str):
    """Print a styled header"""
    print("\n" + "=" * 70)
    print(f" {title}")
    print("=" * 70)


def print_menu(options: list) -> int:
    """Display menu and get user choice"""
    print()
    for i, option in enumerate(options, 1):
        print(f"  [{i}] {option}")
    print(f"  [0] Exit")
    print()
    
    while True:
        try:
            choice = input("Select option: ").strip()
            if choice == "":
                continue
            num = int(choice)
            if 0 <= num <= len(options):
                return num
        except ValueError:
            pass
        print("Invalid choice. Try again.")


def input_vessel() -> Vessel:
    """Interactive vessel input"""
    print_header("VESSEL INPUT")
    
    print("\n Enter vessel details (press Enter for defaults):\n")
    
    # Vessel name
    name = input("  Vessel Name [MV Pacific Star]: ").strip()
    if not name:
        name = "MV Pacific Star"
    
    # Cargo type
    print("\n  Cargo Type:")
    print("    [1] Coal")
    print("    [2] Limestone")
    cargo_choice = input("  Select [1]: ").strip()
    cargo_type = CargoType.LIMESTONE if cargo_choice == "2" else CargoType.COAL
    
    # Quantity
    default_qty = 75000 if cargo_type == CargoType.COAL else 45000
    qty_input = input(f"  Quantity in MT [{default_qty}]: ").strip()
    try:
        quantity = float(qty_input) if qty_input else default_qty
    except ValueError:
        quantity = default_qty
    
    # Origin country
    print("\n  Origin Country:")
    countries = ["AUSTRALIA", "INDONESIA", "SOUTH_AFRICA", "USA", "OMAN", "MOZAMBIQUE"]
    for i, c in enumerate(countries, 1):
        print(f"    [{i}] {c}")
    origin_choice = input("  Select [1]: ").strip()
    try:
        origin_idx = int(origin_choice) - 1 if origin_choice else 0
        origin_country = countries[origin_idx]
    except (ValueError, IndexError):
        origin_country = "AUSTRALIA"
    
    # Laydays
    laydays_days = input("  Laydays window in days from today [10]: ").strip()
    try:
        laydays = int(laydays_days) if laydays_days else 10
    except ValueError:
        laydays = 10
    
    # ETA
    eta_days = input("  Expected arrival in days from today [5]: ").strip()
    try:
        eta = int(eta_days) if eta_days else 5
    except ValueError:
        eta = 5
    
    # Create vessel
    cargo = Cargo(
        cargo_type=cargo_type,
        quantity_mt=quantity,
        quality_grade="Standard",
        origin_country=origin_country,
        origin_port="Major Port"
    )
    
    vessel = Vessel(
        id=f"V{datetime.now().strftime('%H%M%S')}",
        name=name,
        imo_number=f"IMO{hash(name) % 10000000:07d}",
        dwt=quantity * 1.1,
        cargo=cargo,
        laydays_start=date.today(),
        laydays_end=date.today() + timedelta(days=laydays),
        current_eta=datetime.now() + timedelta(days=eta)
    )
    
    print("\n  ✓ Vessel created successfully!")
    print(f"    {vessel.name}: {quantity:,.0f} MT of {cargo_type.value} from {origin_country}")
    
    return vessel


def show_system_status():
    """Show current system status"""
    print_header("SYSTEM STATUS")
    
    print("\n 🏭 PLANT STOCK LEVELS:\n")
    for plant_id, plant in SAIL_PLANTS.items():
        coal_pct = (plant.current_coal_stock / plant.coal_capacity_mt) * 100
        lime_pct = (plant.current_limestone_stock / plant.limestone_capacity_mt) * 100
        print(f"   {plant.name}")
        print(f"     Coal: {plant.current_coal_stock:>10,.0f} MT / {plant.coal_capacity_mt:,.0f} MT ({coal_pct:.0f}%)")
        print(f"     Lime: {plant.current_limestone_stock:>10,.0f} MT / {plant.limestone_capacity_mt:,.0f} MT ({lime_pct:.0f}%)")
    
    print("\n ⚓ PORT STATUS:\n")
    weather = WeatherMonitor()
    for port_id, port in INDIAN_PORTS.items():
        w = weather.get_current_weather(port_id)
        status = "OPEN ✓" if w.is_operational else "CLOSED ✗"
        print(f"   {port.name}: {status}")
        print(f"     Condition: {w.condition.capitalize()}, Wind: {w.wind_speed_kph} kph")
        print(f"     Congestion: {port.current_congestion_days} days, Handling Cost: ₹{port.handling_cost_per_mt}/MT")


def run_optimization(vessel: Vessel):
    """Run optimization for a vessel"""
    print_header("OPTIMIZATION")
    
    print(f"\n  Optimizing dispatch for: {vessel.name}")
    print(f"  Cargo: {vessel.cargo.quantity_mt:,.0f} MT of {vessel.cargo.cargo_type.value}")
    print()
    
    # Get weather delays
    weather = WeatherMonitor()
    weather_delays = weather.get_weather_delays()
    
    print("  Weather Delays (5-day forecast):")
    for port_id, delay in sorted(weather_delays.items(), key=lambda x: x[1]):
        print(f"    {INDIAN_PORTS[port_id].name}: {delay:.1f} days")
    
    print("\n  Running optimizer...")
    
    optimizer = LogisticsOptimizer()
    result = optimizer.optimize_single_vessel(vessel, weather_delays=weather_delays)
    
    print_dispatch_plan(result)
    
    return result


def compare_ports(vessel: Vessel):
    """Compare costs across all ports"""
    print_header("PORT COMPARISON")
    
    print(f"\n  Vessel: {vessel.name}")
    print(f"  Cargo: {vessel.cargo.quantity_mt:,.0f} MT from {vessel.cargo.origin_country}")
    print()
    
    # Select target plant
    print("  Select destination plant:")
    plants = list(SAIL_PLANTS.keys())
    for i, p in enumerate(plants, 1):
        print(f"    [{i}] {SAIL_PLANTS[p].name}")
    
    plant_choice = input("\n  Select plant [1]: ").strip()
    try:
        plant_idx = int(plant_choice) - 1 if plant_choice else 0
        plant_id = plants[plant_idx]
    except (ValueError, IndexError):
        plant_id = plants[0]
    
    print(f"\n  Comparing costs for {SAIL_PLANTS[plant_id].name}:\n")
    
    calculator = CostCalculator()
    weather = WeatherMonitor()
    weather_delays = weather.get_weather_delays()
    
    comparisons = calculator.compare_port_options(vessel, plant_id, weather_delays)
    
    # Sort by total cost
    sorted_ports = sorted(comparisons.items(), key=lambda x: x[1].total)
    
    print(f"  {'Port':<20} {'Ocean':>12} {'Handling':>12} {'Rail':>12} {'Demurrage':>12} {'TOTAL':>12}")
    print("  " + "-" * 80)
    
    for port_id, bd in sorted_ports:
        port_name = INDIAN_PORTS[port_id].name
        print(f"  {port_name:<20} "
              f"{format_cost_inr(bd.ocean_freight):>12} "
              f"{format_cost_inr(bd.port_handling):>12} "
              f"{format_cost_inr(bd.rail_freight):>12} "
              f"{format_cost_inr(bd.demurrage):>12} "
              f"{format_cost_inr(bd.total):>12}")
    
    print()
    best_port = sorted_ports[0][0]
    best_cost = sorted_ports[0][1].total
    worst_port = sorted_ports[-1][0]
    worst_cost = sorted_ports[-1][1].total
    savings = worst_cost - best_cost
    
    print(f"  ✓ Recommended: {INDIAN_PORTS[best_port].name}")
    print(f"  💰 Savings vs worst option: {format_cost_inr(savings)}")


def what_if_analysis(vessel: Vessel):
    """Run what-if scenario analysis"""
    print_header("WHAT-IF ANALYSIS")
    
    print(f"\n  Base vessel: {vessel.name}")
    print(f"  Cargo: {vessel.cargo.quantity_mt:,.0f} MT of {vessel.cargo.cargo_type.value}")
    print()
    
    optimizer = LogisticsOptimizer()
    
    scenarios = [
        {"name": "Base Case (Current Weather)", "weather_delays": WeatherMonitor().get_weather_delays()},
        {"name": "No Weather Delays", "weather_delays": {p: 0 for p in INDIAN_PORTS}},
        {"name": "Cyclone at Paradip (+5 days)", "weather_delays": {"PARADIP": 5, "GOPALPUR": 3}},
        {"name": "Force Haldia Port", "force_ports": ["HALDIA"]},
        {"name": "Exclude Haldia & Paradip", "exclude_ports": ["HALDIA", "PARADIP"]},
    ]
    
    results = optimizer.what_if_analysis(vessel, scenarios)
    
    print(f"  {'Scenario':<35} {'Status':<10} {'Port(s)':<25} {'Cost':>15}")
    print("  " + "-" * 85)
    
    for name, result in results.items():
        if result.success:
            ports = ", ".join(p[0] for p in result.dispatch_plan.port_allocations)
            cost = format_cost_inr(result.dispatch_plan.total_cost)
            status = "✓ OK"
        else:
            ports = "-"
            cost = "-"
            status = "✗ FAIL"
        
        print(f"  {name:<35} {status:<10} {ports:<25} {cost:>15}")
    
    print()


def predict_eta(vessel: Vessel):
    """Predict ETA for vessel"""
    print_header("ETA PREDICTION")
    
    print(f"\n  Vessel: {vessel.name}")
    print(f"  Current ETA: {vessel.current_eta.strftime('%Y-%m-%d %H:%M')}")
    print(f"  Laydays: {vessel.laydays_start} to {vessel.laydays_end}\n")
    
    predictor = ETAPredictor()
    weather = WeatherMonitor()
    weather_delays = weather.get_weather_delays()
    
    predictions = predictor.predict_all_ports(vessel, weather_delays)
    
    print(f"  {'Port':<20} {'Predicted ETA':<18} {'Delay':>8} {'Confidence':>12}")
    print("  " + "-" * 60)
    
    for port_id, pred in sorted(predictions.items(), key=lambda x: x[1].delay_days):
        port_name = INDIAN_PORTS[port_id].name
        eta_str = pred.predicted_eta.strftime("%Y-%m-%d %H:%M")
        delay = f"{pred.delay_days:.1f} days"
        conf = f"{pred.confidence:.0%}"
        print(f"  {port_name:<20} {eta_str:<18} {delay:>8} {conf:>12}")
    
    print()
    
    # Show demurrage risk for worst case
    print("  Demurrage Risk Assessment:\n")
    for port_id in ["HALDIA", "PARADIP"]:
        risk = predictor.calculate_demurrage_risk(vessel, port_id, weather_delays.get(port_id, 0))
        print(f"    {INDIAN_PORTS[port_id].name}: {risk['risk_level'].upper()} risk")
        if risk['expected_demurrage_days'] > 0:
            print(f"      Expected demurrage: {risk['expected_demurrage_days']} days")
            print(f"      Estimated cost: {format_cost_inr(risk['demurrage_cost_estimate'])}")


def main():
    """Main interactive loop"""
    vessel = None
    
    while True:
        clear_screen()
        print_header("SAIL LOGISTICS COST OPTIMIZER")
        
        if vessel:
            print(f"\n  Active Vessel: {vessel.name} ({vessel.cargo.quantity_mt:,.0f} MT {vessel.cargo.cargo_type.value})")
        else:
            print("\n  No vessel loaded. Create one to begin.")
        
        options = [
            "Create New Vessel",
            "View System Status",
            "Run Optimization" + (" ✓" if vessel else " (requires vessel)"),
            "Compare Port Costs" + (" ✓" if vessel else " (requires vessel)"),
            "What-If Analysis" + (" ✓" if vessel else " (requires vessel)"),
            "Predict ETA" + (" ✓" if vessel else " (requires vessel)"),
        ]
        
        choice = print_menu(options)
        
        if choice == 0:
            print("\n  Goodbye! 👋")
            break
        elif choice == 1:
            vessel = input_vessel()
            input("\n  Press Enter to continue...")
        elif choice == 2:
            show_system_status()
            input("\n  Press Enter to continue...")
        elif choice == 3 and vessel:
            run_optimization(vessel)
            input("\n  Press Enter to continue...")
        elif choice == 4 and vessel:
            compare_ports(vessel)
            input("\n  Press Enter to continue...")
        elif choice == 5 and vessel:
            what_if_analysis(vessel)
            input("\n  Press Enter to continue...")
        elif choice == 6 and vessel:
            predict_eta(vessel)
            input("\n  Press Enter to continue...")
        else:
            print("\n  Please create a vessel first.")
            input("  Press Enter to continue...")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n  Interrupted. Goodbye! 👋")
