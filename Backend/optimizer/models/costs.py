"""
SAIL Logistics Optimization - Cost Calculation Engine
Handles all cost computations for vessel dispatch planning
"""

from dataclasses import dataclass
from typing import Dict, Optional, Tuple
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.entities import (
    Plant, Port, Vessel, Route, Cargo, CargoType,
    SAIL_PLANTS, INDIAN_PORTS, get_route
)


@dataclass
class CostBreakdown:
    """Detailed breakdown of all costs"""
    ocean_freight: float
    port_handling: float
    port_storage: float
    rail_freight: float
    demurrage: float
    total: float
    
    def to_dict(self) -> Dict:
        return {
            "ocean_freight": round(self.ocean_freight, 2),
            "port_handling": round(self.port_handling, 2),
            "port_storage": round(self.port_storage, 2),
            "rail_freight": round(self.rail_freight, 2),
            "demurrage": round(self.demurrage, 2),
            "total": round(self.total, 2)
        }


class CostCalculator:
    """
    Calculates total logistics cost for vessel dispatch
    
    Cost = Ocean Freight + Port Handling + Storage + Rail Freight + Demurrage
    """
    
    # Ocean freight rates (USD per MT) by origin country and destination port
    # These are differential rates relative to a base
    OCEAN_FREIGHT_RATES = {
        # (origin_country, dest_port): rate in USD per MT
        ("AUSTRALIA", "PARADIP"): 28.5,
        ("AUSTRALIA", "HALDIA"): 30.0,
        ("AUSTRALIA", "VIZAG"): 27.0,
        ("AUSTRALIA", "GANGAVARAM"): 26.5,
        ("AUSTRALIA", "GOPALPUR"): 28.0,
        
        ("INDONESIA", "PARADIP"): 22.0,
        ("INDONESIA", "HALDIA"): 24.5,
        ("INDONESIA", "VIZAG"): 20.5,
        ("INDONESIA", "GANGAVARAM"): 20.0,
        ("INDONESIA", "GOPALPUR"): 21.5,
        
        ("SOUTH_AFRICA", "PARADIP"): 32.0,
        ("SOUTH_AFRICA", "HALDIA"): 34.5,
        ("SOUTH_AFRICA", "VIZAG"): 30.5,
        ("SOUTH_AFRICA", "GANGAVARAM"): 30.0,
        ("SOUTH_AFRICA", "GOPALPUR"): 31.5,
        
        ("USA", "PARADIP"): 45.0,
        ("USA", "HALDIA"): 47.5,
        ("USA", "VIZAG"): 43.5,
        ("USA", "GANGAVARAM"): 43.0,
        ("USA", "GOPALPUR"): 44.5,
        
        ("OMAN", "PARADIP"): 18.0,
        ("OMAN", "HALDIA"): 20.5,
        ("OMAN", "VIZAG"): 16.5,
        ("OMAN", "GANGAVARAM"): 16.0,
        ("OMAN", "GOPALPUR"): 17.5,
        
        ("MOZAMBIQUE", "PARADIP"): 25.0,
        ("MOZAMBIQUE", "HALDIA"): 27.5,
        ("MOZAMBIQUE", "VIZAG"): 23.5,
        ("MOZAMBIQUE", "GANGAVARAM"): 23.0,
        ("MOZAMBIQUE", "GOPALPUR"): 24.5,
    }
    
    # Demurrage rate in USD per day (typical for Panamax/Capesize)
    DEMURRAGE_RATE_USD = 25000
    
    # Dispatch money rate (if vessel finishes early)
    DESPATCH_RATE_USD = 12500
    
    # USD to INR conversion
    USD_TO_INR = 83.5
    
    def __init__(self):
        self.plants = SAIL_PLANTS
        self.ports = INDIAN_PORTS
        self.market_index = 1.0  # Default market multiplier
        
    def set_market_index(self, index: float):
        """Set current market index (1.0 = base rates)"""
        self.market_index = max(0.5, min(3.0, index))
    
    def get_ocean_freight(
        self, 
        origin_country: str, 
        dest_port_id: str, 
        quantity_mt: float
    ) -> float:
        """
        Calculate ocean freight cost
        
        Args:
            origin_country: Country of origin (e.g., "AUSTRALIA")
            dest_port_id: Destination port ID (e.g., "PARADIP")
            quantity_mt: Cargo quantity in metric tons
            
        Returns:
            Ocean freight cost in INR
        """
        key = (origin_country.upper(), dest_port_id.upper())
        rate_usd = self.OCEAN_FREIGHT_RATES.get(key, 30.0)  # Default rate
        # Apply market index
        rate_usd *= self.market_index
        cost_usd = rate_usd * quantity_mt
        return cost_usd * self.USD_TO_INR
    
    def get_port_handling_cost(
        self, 
        port_id: str, 
        quantity_mt: float
    ) -> float:
        """
        Calculate port handling cost
        
        Args:
            port_id: Port ID
            quantity_mt: Cargo quantity in MT
            
        Returns:
            Handling cost in INR
        """
        port = self.ports.get(port_id)
        if not port:
            return 0.0
        return port.handling_cost_per_mt * quantity_mt
    
    def get_storage_cost(
        self, 
        port_id: str, 
        quantity_mt: float, 
        storage_days: float
    ) -> float:
        """
        Calculate port storage cost
        
        Args:
            port_id: Port ID
            quantity_mt: Cargo quantity in MT
            storage_days: Number of days in storage
            
        Returns:
            Storage cost in INR
        """
        port = self.ports.get(port_id)
        if not port or storage_days <= 0:
            return 0.0
        return port.storage_cost_per_mt_per_day * quantity_mt * storage_days
    
    def get_rail_freight(
        self, 
        port_id: str, 
        plant_id: str, 
        quantity_mt: float
    ) -> float:
        """
        Calculate rail freight cost
        
        Args:
            port_id: Origin port ID
            plant_id: Destination plant ID
            quantity_mt: Cargo quantity in MT
            
        Returns:
            Rail freight cost in INR
        """
        route = get_route(port_id, plant_id)
        if not route:
            return float('inf')  # No route available
        return route.rail_freight_per_mt * quantity_mt
    
    def get_demurrage(
        self, 
        delay_days: float, 
        quantity_mt: float = 0  # Not used but kept for API consistency
    ) -> float:
        """
        Calculate demurrage cost for vessel delays
        
        Args:
            delay_days: Number of days vessel is delayed beyond allowed time
            quantity_mt: Cargo quantity (not used in calculation)
            
        Returns:
            Demurrage cost in INR
        """
        if delay_days <= 0:
            return 0.0
        cost_usd = self.DEMURRAGE_RATE_USD * delay_days
        return cost_usd * self.USD_TO_INR
    
    def calculate_total_cost(
        self,
        vessel: Vessel,
        port_id: str,
        plant_id: str,
        weather_delay_days: float = 0,
        storage_days: float = 0
    ) -> CostBreakdown:
        """
        Calculate total logistics cost for a dispatch
        
        Args:
            vessel: Vessel with cargo details
            port_id: Destination port ID
            plant_id: Destination plant ID
            weather_delay_days: Expected delay due to weather
            storage_days: Expected storage at port before rail dispatch
            
        Returns:
            CostBreakdown with all cost components
        """
        quantity = vessel.cargo.quantity_mt
        origin = vessel.cargo.origin_country
        
        # Calculate each cost component
        ocean_freight = self.get_ocean_freight(origin, port_id, quantity)
        port_handling = self.get_port_handling_cost(port_id, quantity)
        port_storage = self.get_storage_cost(port_id, quantity, storage_days)
        rail_freight = self.get_rail_freight(port_id, plant_id, quantity)
        
        # Demurrage includes weather delay and port congestion
        port = self.ports.get(port_id)
        total_delay = weather_delay_days + (port.current_congestion_days if port else 0)
        demurrage = self.get_demurrage(total_delay)
        
        total = ocean_freight + port_handling + port_storage + rail_freight + demurrage
        
        return CostBreakdown(
            ocean_freight=ocean_freight,
            port_handling=port_handling,
            port_storage=port_storage,
            rail_freight=rail_freight,
            demurrage=demurrage,
            total=total
        )
    
    def compare_port_options(
        self,
        vessel: Vessel,
        plant_id: str,
        weather_delays: Dict[str, float] = None
    ) -> Dict[str, CostBreakdown]:
        """
        Compare costs across all ports for a given plant destination
        
        Args:
            vessel: Vessel with cargo
            plant_id: Destination plant
            weather_delays: Dict of port_id -> expected delay days
            
        Returns:
            Dict of port_id -> CostBreakdown
        """
        weather_delays = weather_delays or {}
        results = {}
        
        for port_id in self.ports:
            route = get_route(port_id, plant_id)
            if route and route.is_active:
                delay = weather_delays.get(port_id, 0)
                results[port_id] = self.calculate_total_cost(
                    vessel, port_id, plant_id, 
                    weather_delay_days=delay
                )
        
        return results
    
    def get_cheapest_port(
        self,
        vessel: Vessel,
        plant_id: str,
        weather_delays: Dict[str, float] = None
    ) -> Tuple[str, CostBreakdown]:
        """
        Find the cheapest port for a given vessel-plant combination
        
        Returns:
            Tuple of (port_id, CostBreakdown)
        """
        comparisons = self.compare_port_options(vessel, plant_id, weather_delays)
        if not comparisons:
            return None, None
        
        cheapest_port = min(comparisons, key=lambda p: comparisons[p].total)
        return cheapest_port, comparisons[cheapest_port]


def format_cost_inr(amount: float) -> str:
    """Format cost in Indian numbering system (lakhs, crores)"""
    if amount >= 10000000:  # 1 crore
        return f"₹{amount/10000000:.2f} Cr"
    elif amount >= 100000:  # 1 lakh
        return f"₹{amount/100000:.2f} L"
    else:
        return f"₹{amount:,.0f}"


# Example usage
if __name__ == "__main__":
    from datetime import date
    
    # Create a sample vessel
    cargo = Cargo(
        cargo_type=CargoType.COAL,
        quantity_mt=75000,
        quality_grade="Premium",
        origin_country="AUSTRALIA",
        origin_port="Newcastle"
    )
    
    vessel = Vessel(
        id="V001",
        name="MV Pacific Star",
        imo_number="IMO9876543",
        dwt=80000,
        cargo=cargo,
        laydays_start=date(2024, 12, 1),
        laydays_end=date(2024, 12, 10),
        current_eta=datetime(2024, 12, 5, 14, 0)
    )
    
    # Calculate costs
    calculator = CostCalculator()
    
    print("=" * 60)
    print("SAIL Logistics Cost Calculator - Demo")
    print("=" * 60)
    print(f"\nVessel: {vessel.name}")
    print(f"Cargo: {cargo.quantity_mt:,} MT of {cargo.cargo_type.value}")
    print(f"Origin: {cargo.origin_country}")
    
    # Compare all ports for Bhilai plant
    print(f"\n--- Cost Comparison for BHILAI Plant ---\n")
    comparisons = calculator.compare_port_options(vessel, "BHILAI")
    
    for port_id, breakdown in sorted(comparisons.items(), key=lambda x: x[1].total):
        print(f"{INDIAN_PORTS[port_id].name}:")
        print(f"  Ocean Freight:  {format_cost_inr(breakdown.ocean_freight)}")
        print(f"  Port Handling:  {format_cost_inr(breakdown.port_handling)}")
        print(f"  Rail Freight:   {format_cost_inr(breakdown.rail_freight)}")
        print(f"  Demurrage:      {format_cost_inr(breakdown.demurrage)}")
        print(f"  TOTAL:          {format_cost_inr(breakdown.total)}")
        print()
    
    # Find cheapest option
    best_port, best_cost = calculator.get_cheapest_port(vessel, "BHILAI")
    print(f"✓ Recommended: {INDIAN_PORTS[best_port].name} @ {format_cost_inr(best_cost.total)}")
