# SAIL Logistics Cost Optimization Engine
# Configuration settings

from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"

# Cost constants (in INR)
DEMURRAGE_RATE_PER_DAY = 25000  # USD per day for bulk carriers
USD_TO_INR = 83.5

# Capacity constraints
MAX_PORT_CALLS_PER_VESSEL = 2
MIN_RAKE_AVAILABILITY_DAYS = 2

# Weather API (OpenWeatherMap)
WEATHER_API_KEY = "b589f45bd5e4a1f6828ff209e4aa644f"  # User provided key
WEATHER_API_URL = "https://api.openweathermap.org/data/2.5/forecast"

# Port coordinates for weather lookup
PORT_COORDINATES = {
    "PARADIP": (20.2667, 86.6167),
    "HALDIA": (22.0667, 88.0667),
    "VIZAG": (17.6868, 83.2185),
    "GANGAVARAM": (17.6200, 83.1900),
    "GOPALPUR": (19.2583, 84.9167),
}

# Origin country coordinates (major ports)
ORIGIN_COORDINATES = {
    "AUSTRALIA": (-33.8688, 151.2093),      # Sydney
    "INDONESIA": (-6.1145, 106.8501),       # Jakarta
    "SOUTH_AFRICA": (-33.9249, 18.4241),    # Cape Town
    "USA": (29.7604, -95.3698),             # Houston
    "OMAN": (23.6139, 58.5922),             # Muscat
    "MOZAMBIQUE": (-25.9692, 32.5732),      # Maputo
}
