import os
import requests
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_KEY = os.getenv("OPENWEATHER_API_KEY")
OPENAQ_KEY = os.getenv("OPENAQ_API_KEY")

CITY_COORDS = {
    "Delhi": {"lat": 28.6139, "lon": 77.2090},
    "Bengaluru": {"lat": 12.9716, "lon": 77.5946},
    "Mumbai": {"lat": 19.0760, "lon": 72.8777},
    "Chennai": {"lat": 13.0827, "lon": 80.2707},
    "Hyderabad": {"lat": 17.3850, "lon": 78.4867}
}

def fetch_current_weather(city_name):
    coords = CITY_COORDS.get(city_name)
    if not coords or not OPENWEATHER_KEY:
        return None
    
    url = f"https://api.openweathermap.org/data/2.5/weather?lat={coords['lat']}&lon={coords['lon']}&appid={OPENWEATHER_KEY}&units=metric"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                "temperature": data["main"]["temp"],
                "humidity": data["main"]["humidity"],
                "wind_speed": data["wind"]["speed"],
            }
    except Exception as e:
        print(f"Error fetching weather: {e}")
    return None

def fetch_current_aqi(city_name):
    coords = CITY_COORDS.get(city_name)
    if not coords or not OPENAQ_KEY:
        return None
        
    url = f"https://api.openaq.org/v2/measurements?coordinates={coords['lat']},{coords['lon']}&radius=25000&parameter=pm25&limit=1"
    headers = {"X-API-Key": OPENAQ_KEY}
    
    try:
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            data = response.json()
            if data.get("results"):
                # Converting PM2.5 roughly to AQI scale for mock continuity if needed,
                # though OpenAQ returns raw values. A strict conversion is complex,
                # but we'll use the raw value scaled or just the raw PM2.5.
                # Assuming PM2.5 * 3 as a simplified AQI mapping for the mock.
                pm25 = data["results"][0]["value"]
                return max(0, min(500, pm25 * 3))
    except Exception as e:
        print(f"Error fetching AQI: {e}")
    return None
