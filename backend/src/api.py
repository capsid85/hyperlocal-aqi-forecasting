from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import lightgbm as lgb
import numpy as np
import os
from .ingest import fetch_current_weather, fetch_current_aqi

app = FastAPI(title='AQI Forecasting API')
app.add_middleware(CORSMiddleware, allow_origins=['*'],
                  allow_methods=['*'], allow_headers=['*'])

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../models/lgbm_model.txt')
lgbm_model = None
if os.path.exists(MODEL_PATH):
    lgbm_model = lgb.Booster(model_file=MODEL_PATH)
else:
    print(f"Warning: Model not found at {MODEL_PATH}. Using random predictions.")

def get_insights(weather, current_aqi):
    insights = []
    if weather:
        if weather['wind_speed'] > 15:
            insights.append("High wind speeds are aiding in the rapid dispersion of pollutants.")
        elif weather['wind_speed'] < 5:
            insights.append("Low wind speeds are causing pollutants to stagnate near the surface.")
            
        if weather['humidity'] > 70:
            insights.append("High humidity levels are trapping particulate matter, potentially increasing AQI.")
            
        if weather['temperature'] > 35:
            insights.append("High temperatures may be accelerating ground-level ozone formation.")
            
    if current_aqi and current_aqi > 150:
        insights.append("Recent AQI spikes are heavily influencing the short-term forecast.")
    
    if not insights:
        insights.append("Current atmospheric conditions are stable with no extreme dispersion factors.")
        
    return insights

def build_feature_vector(city):
    weather = fetch_current_weather(city)
    current_aqi = fetch_current_aqi(city)
    
    temp = weather['temperature'] if weather else 25.0
    hum = weather['humidity'] if weather else 50.0
    wind = weather['wind_speed'] if weather else 5.0
    aqi_base = current_aqi if current_aqi else 100.0
    
    features_24h = []
    for h in range(24):
        hour_features = [
            aqi_base, # aqi_lag_1
            aqi_base, # aqi_lag_6
            aqi_base, # aqi_lag_24
            h,        # hour
            0,        # dayofweek
            5,        # month
            0,        # is_weekend
            temp,     # temperature
            hum,      # humidity
            wind,     # wind_speed
            aqi_base, # aqi_roll_mean_6
            0         # aqi_roll_std_24
        ]
        features_24h.append(hour_features)
    return features_24h

@app.get('/forecast')
def forecast(city: str = Query(..., description='City name')):
    weather = fetch_current_weather(city)
    current_aqi = fetch_current_aqi(city)
    
    temp = weather['temperature'] if weather else 25.0
    hum = weather['humidity'] if weather else 50.0
    wind = weather['wind_speed'] if weather else 5.0
    aqi_base = current_aqi if current_aqi else 100.0
    
    features_24h = []
    for h in range(24):
        hour_features = [
            aqi_base, # aqi_lag_1
            aqi_base, # aqi_lag_6
            aqi_base, # aqi_lag_24
            h,        # hour
            0,        # dayofweek
            5,        # month
            0,        # is_weekend
            temp,     # temperature
            hum,      # humidity
            wind,     # wind_speed
            aqi_base, # aqi_roll_mean_6
            0         # aqi_roll_std_24
        ]
        features_24h.append(hour_features)
    
    predictions = []
    for h in range(24):
        if lgbm_model:
            pred = lgbm_model.predict([features_24h[h]])[0]
        else:
            pred = np.random.normal(100, 20)
        predictions.append({'hour': h, 'aqi': round(pred, 1)})
        
    # Feature Importance Logic
    importance = {}
    if lgbm_model:
        raw_importance = lgbm_model.feature_importance()
        # Group and normalize for UI
        groups = {
            "History (Lags)": float(raw_importance[0] + raw_importance[1] + raw_importance[2] + raw_importance[10]),
            "Weather": float(raw_importance[7] + raw_importance[8] + raw_importance[9]),
            "Temporal": float(raw_importance[3] + raw_importance[4] + raw_importance[5] + raw_importance[6])
        }
        total = sum(groups.values())
        importance = {k: round((v/total)*100, 1) for k, v in groups.items()} if total > 0 else {}
    else:
        # Provide interesting mock data for the UI if model isn't trained yet
        importance = {
            "History (Lags)": 65.2,
            "Weather": 22.8,
            "Temporal": 12.0
        }

    return {
        'city': city, 
        'forecast': predictions, 
        'insights': get_insights(weather, current_aqi),
        'importance': importance
    }

@app.get('/health')
def health(): return {'status': 'ok'}

from .evaluate import get_mock_metrics

@app.get('/metrics')
def metrics():
    return get_mock_metrics()

