"""
SAIL Logistics Optimization - Core Entity Models
Defines data classes for Plants, Ports, Vessels, Routes, and Cargo
"""

from dataclasses import dataclass, field
from datetime import datetime, date
from typing import Optional, List, Tuple
from enum import Enum


class CargoType(Enum):
    """Types of cargo handled"""
    COAL = "coal"
    LIMESTONE = "limestone"


class VesselStatus(Enum):
    """Vessel journey status"""
    AT_ORIGIN = "at_origin"
    IN_TRANSIT = "in_transit"
    AWAITING_BERTH = "awaiting_berth"
    DISCHARGING = "discharging"
    COMPLETED = "completed"


@dataclass
class Plant:
    """SAIL Steel Plant"""
    id: str
    name: str
    state: str
    coordinates: Tuple[float, float]  # (latitude, longitude)
    coal_capacity_mt: float  # Maximum coal storage in metric tons
    limestone_capacity_mt: float  # Maximum limestone storage
    current_coal_stock: float = 0.0
    current_limestone_stock: float = 0.0
    min_coal_days: int = 15  # Minimum days of stock required
    min_limestone_days: int = 10
    daily_coal_consumption: float = 5000.0  # MT per day
    daily_limestone_consumption: float = 2000.0

    @property
    def coal_stock_days(self) -> float:
        """Days of coal stock remaining"""
        if self.daily_coal_consumption == 0:
            return float('inf')
        return self.current_coal_stock / self.daily_coal_consumption

    @property
    def limestone_stock_days(self) -> float:
        """Days of limestone stock remaining"""
        if self.daily_limestone_consumption == 0:
            return float('inf')
        return self.current_limestone_stock / self.daily_limestone_consumption

    @property
    def coal_requirement(self) -> float:
        """Coal required to reach min stock days"""
        target = self.min_coal_days * self.daily_coal_consumption
        return max(0, target - self.current_coal_stock)

    @property
    def limestone_requirement(self) -> float:
        """Limestone required to reach min stock days"""
        target = self.min_limestone_days * self.daily_limestone_consumption
        return max(0, target - self.current_limestone_stock)


@dataclass
class Port:
    """Indian East Coast Port"""
    id: str
    name: str
    coordinates: Tuple[float, float]
    berth_count: int
    max_vessel_size_dwt: float  # Dead weight tonnage
    handling_rate_mt_per_day: float  # Discharge rate
    handling_cost_per_mt: float  # INR per metric ton
    storage_cost_per_mt_per_day: float  # INR
    current_congestion_days: float = 0.0  # Waiting time for berth
    is_operational: bool = True

    def get_discharge_days(self, cargo_quantity: float) -> float:
        """Estimate days to discharge cargo"""
        return cargo_quantity / self.handling_rate_mt_per_day


@dataclass
class Route:
    """Rail route from Port to Plant"""
    id: str
    port_id: str
    plant_id: str
    distance_km: float
    rail_freight_per_mt: float  # INR per metric ton
    avg_transit_days: float
    rake_availability: int  # Number of rakes typically available
    is_active: bool = True

    @property
    def total_rail_cost(self) -> float:
        """Cost per MT including base freight"""
        return self.rail_freight_per_mt


@dataclass
class Cargo:
    """Cargo details for a vessel"""
    cargo_type: CargoType
    quantity_mt: float
    quality_grade: str  # e.g., "Premium", "Standard"
    origin_country: str
    origin_port: str


@dataclass
class Vessel:
    """Bulk carrier vessel"""
    id: str
    name: str
    imo_number: str
    dwt: float  # Dead weight tonnage
    cargo: Cargo
    laydays_start: date
    laydays_end: date
    current_eta: datetime
    status: VesselStatus = VesselStatus.IN_TRANSIT
    assigned_ports: List[str] = field(default_factory=list)
    predicted_delay_days: float = 0.0

    @property
    def is_within_laydays(self) -> bool:
        """Check if current ETA is within laydays"""
        eta_date = self.current_eta.date()
        return self.laydays_start <= eta_date <= self.laydays_end

    @property
    def days_until_laydays_end(self) -> float:
        """Days remaining until laydays expire"""
        today = date.today()
        return (self.laydays_end - today).days

    def add_port_call(self, port_id: str) -> bool:
        """Add a port call if within limit"""
        from config.settings import MAX_PORT_CALLS_PER_VESSEL
        if len(self.assigned_ports) >= MAX_PORT_CALLS_PER_VESSEL:
            return False
        self.assigned_ports.append(port_id)
        return True


@dataclass
class DispatchPlan:
    """Optimized dispatch plan for a vessel"""
    vessel_id: str
    port_allocations: List[Tuple[str, str, float]]  # (port_id, plant_id, quantity)
    total_cost: float
    cost_breakdown: dict
    eta_at_ports: dict  # port_id -> datetime
    discharge_schedule: dict  # port_id -> (start_date, end_date)
    created_at: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> dict:
        """Convert to dictionary for JSON serialization"""
        return {
            "vessel_id": self.vessel_id,
            "port_allocations": [
                {"port": p, "plant": pl, "quantity": q}
                for p, pl, q in self.port_allocations
            ],
            "total_cost": self.total_cost,
            "cost_breakdown": self.cost_breakdown,
            "created_at": self.created_at.isoformat()
        }


# Pre-defined SAIL Plants
SAIL_PLANTS = {
    "BHILAI": Plant(
        id="BHILAI",
        name="Bhilai Steel Plant",
        state="Chhattisgarh",
        coordinates=(21.1938, 81.3509),
        coal_capacity_mt=500000,
        limestone_capacity_mt=200000,
        current_coal_stock=150000,
        current_limestone_stock=80000,
        daily_coal_consumption=8000,
        daily_limestone_consumption=3000
    ),
    "BOKARO": Plant(
        id="BOKARO",
        name="Bokaro Steel Plant",
        state="Jharkhand",
        coordinates=(23.6693, 86.1511),
        coal_capacity_mt=450000,
        limestone_capacity_mt=180000,
        current_coal_stock=120000,
        current_limestone_stock=60000,
        daily_coal_consumption=7000,
        daily_limestone_consumption=2500
    ),
    "DURGAPUR": Plant(
        id="DURGAPUR",
        name="Durgapur Steel Plant",
        state="West Bengal",
        coordinates=(23.5204, 87.3119),
        coal_capacity_mt=350000,
        limestone_capacity_mt=150000,
        current_coal_stock=100000,
        current_limestone_stock=50000,
        daily_coal_consumption=5500,
        daily_limestone_consumption=2000
    ),
    "ROURKELA": Plant(
        id="ROURKELA",
        name="Rourkela Steel Plant",
        state="Odisha",
        coordinates=(22.2604, 84.8536),
        coal_capacity_mt=400000,
        limestone_capacity_mt=170000,
        current_coal_stock=130000,
        current_limestone_stock=70000,
        daily_coal_consumption=6500,
        daily_limestone_consumption=2200
    ),
    "BURNPUR": Plant(
        id="BURNPUR",
        name="IISCO Steel Plant",
        state="West Bengal",
        coordinates=(23.7957, 86.9537),
        coal_capacity_mt=300000,
        limestone_capacity_mt=120000,
        current_coal_stock=80000,
        current_limestone_stock=40000,
        daily_coal_consumption=4500,
        daily_limestone_consumption=1800
    )
}

# Pre-defined Indian East Coast Ports
INDIAN_PORTS = {
    "PARADIP": Port(
        id="PARADIP",
        name="Paradip Port",
        coordinates=(20.2667, 86.6167),
        berth_count=4,
        max_vessel_size_dwt=150000,
        handling_rate_mt_per_day=25000,
        handling_cost_per_mt=250,
        storage_cost_per_mt_per_day=15,
        current_congestion_days=2
    ),
    "HALDIA": Port(
        id="HALDIA",
        name="Haldia Port",
        coordinates=(22.0667, 88.0667),
        berth_count=3,
        max_vessel_size_dwt=80000,
        handling_rate_mt_per_day=18000,
        handling_cost_per_mt=280,
        storage_cost_per_mt_per_day=18,
        current_congestion_days=3
    ),
    "VIZAG": Port(
        id="VIZAG",
        name="Visakhapatnam Port",
        coordinates=(17.6868, 83.2185),
        berth_count=5,
        max_vessel_size_dwt=180000,
        handling_rate_mt_per_day=30000,
        handling_cost_per_mt=220,
        storage_cost_per_mt_per_day=12,
        current_congestion_days=1
    ),
    "GANGAVARAM": Port(
        id="GANGAVARAM",
        name="Gangavaram Port",
        coordinates=(17.6200, 83.1900),
        berth_count=4,
        max_vessel_size_dwt=200000,
        handling_rate_mt_per_day=35000,
        handling_cost_per_mt=200,
        storage_cost_per_mt_per_day=10,
        current_congestion_days=1
    ),
    "GOPALPUR": Port(
        id="GOPALPUR",
        name="Gopalpur Port",
        coordinates=(19.2583, 84.9167),
        berth_count=2,
        max_vessel_size_dwt=100000,
        handling_rate_mt_per_day=15000,
        handling_cost_per_mt=270,
        storage_cost_per_mt_per_day=14,
        current_congestion_days=1
    )
}

# Pre-defined Port-Plant Routes (with realistic distances and costs)
PORT_PLANT_ROUTES = {
    # Paradip Routes
    "PARADIP_BHILAI": Route("PARADIP_BHILAI", "PARADIP", "BHILAI", 650, 1200, 2.5, 8),
    "PARADIP_BOKARO": Route("PARADIP_BOKARO", "PARADIP", "BOKARO", 480, 950, 2.0, 6),
    "PARADIP_DURGAPUR": Route("PARADIP_DURGAPUR", "PARADIP", "DURGAPUR", 420, 850, 1.8, 7),
    "PARADIP_ROURKELA": Route("PARADIP_ROURKELA", "PARADIP", "ROURKELA", 380, 780, 1.5, 9),
    "PARADIP_BURNPUR": Route("PARADIP_BURNPUR", "PARADIP", "BURNPUR", 450, 900, 1.9, 5),
    
    # Haldia Routes
    "HALDIA_BHILAI": Route("HALDIA_BHILAI", "HALDIA", "BHILAI", 850, 1500, 3.0, 6),
    "HALDIA_BOKARO": Route("HALDIA_BOKARO", "HALDIA", "BOKARO", 350, 700, 1.5, 8),
    "HALDIA_DURGAPUR": Route("HALDIA_DURGAPUR", "HALDIA", "DURGAPUR", 180, 400, 0.8, 10),
    "HALDIA_ROURKELA": Route("HALDIA_ROURKELA", "HALDIA", "ROURKELA", 450, 900, 2.0, 7),
    "HALDIA_BURNPUR": Route("HALDIA_BURNPUR", "HALDIA", "BURNPUR", 280, 580, 1.2, 8),
    
    # Vizag Routes
    "VIZAG_BHILAI": Route("VIZAG_BHILAI", "VIZAG", "BHILAI", 580, 1100, 2.2, 7),
    "VIZAG_BOKARO": Route("VIZAG_BOKARO", "VIZAG", "BOKARO", 750, 1350, 2.8, 5),
    "VIZAG_DURGAPUR": Route("VIZAG_DURGAPUR", "VIZAG", "DURGAPUR", 800, 1450, 3.0, 4),
    "VIZAG_ROURKELA": Route("VIZAG_ROURKELA", "VIZAG", "ROURKELA", 620, 1150, 2.4, 6),
    "VIZAG_BURNPUR": Route("VIZAG_BURNPUR", "VIZAG", "BURNPUR", 850, 1500, 3.2, 4),
    
    # Gangavaram Routes
    "GANGAVARAM_BHILAI": Route("GANGAVARAM_BHILAI", "GANGAVARAM", "BHILAI", 560, 1050, 2.1, 8),
    "GANGAVARAM_BOKARO": Route("GANGAVARAM_BOKARO", "GANGAVARAM", "BOKARO", 730, 1300, 2.7, 5),
    "GANGAVARAM_DURGAPUR": Route("GANGAVARAM_DURGAPUR", "GANGAVARAM", "DURGAPUR", 780, 1400, 2.9, 4),
    "GANGAVARAM_ROURKELA": Route("GANGAVARAM_ROURKELA", "GANGAVARAM", "ROURKELA", 600, 1100, 2.3, 7),
    "GANGAVARAM_BURNPUR": Route("GANGAVARAM_BURNPUR", "GANGAVARAM", "BURNPUR", 830, 1480, 3.1, 4),
    
    # Gopalpur Routes
    "GOPALPUR_BHILAI": Route("GOPALPUR_BHILAI", "GOPALPUR", "BHILAI", 520, 1000, 2.0, 6),
    "GOPALPUR_BOKARO": Route("GOPALPUR_BOKARO", "GOPALPUR", "BOKARO", 550, 1050, 2.1, 5),
    "GOPALPUR_DURGAPUR": Route("GOPALPUR_DURGAPUR", "GOPALPUR", "DURGAPUR", 500, 980, 2.0, 5),
    "GOPALPUR_ROURKELA": Route("GOPALPUR_ROURKELA", "GOPALPUR", "ROURKELA", 280, 600, 1.2, 8),
    "GOPALPUR_BURNPUR": Route("GOPALPUR_BURNPUR", "GOPALPUR", "BURNPUR", 520, 1000, 2.0, 5),
}


def get_route(port_id: str, plant_id: str) -> Optional[Route]:
    """Get route between port and plant"""
    route_id = f"{port_id}_{plant_id}"
    return PORT_PLANT_ROUTES.get(route_id)


def get_all_routes_for_port(port_id: str) -> List[Route]:
    """Get all routes from a port"""
    return [r for r in PORT_PLANT_ROUTES.values() if r.port_id == port_id]


def get_all_routes_for_plant(plant_id: str) -> List[Route]:
    """Get all routes to a plant"""
    return [r for r in PORT_PLANT_ROUTES.values() if r.plant_id == plant_id]
