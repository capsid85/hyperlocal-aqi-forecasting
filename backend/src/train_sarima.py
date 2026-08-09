from statsmodels.tsa.statespace.sarimax import SARIMAX
import pickle
import numpy as np
import pandas as pd
import os

def train_sarima():
    print("Generating mock data for SARIMA training...")
    dates = pd.date_range('2025-12-01', '2026-01-01', freq='h')
    train_aqi = np.random.normal(100, 20, len(dates))
    
    print("Training SARIMA model (mock settings)...")
    # Reduced order for faster mock training
    model = SARIMAX(
        train_aqi,
        order=(1, 0, 1),
        seasonal_order=(0, 0, 0, 0),
        enforce_stationarity=False,
        enforce_invertibility=False
    )
    sarima_fit = model.fit(disp=False)
    
    os.makedirs('../models', exist_ok=True)
    with open('../models/sarima_model.pkl', 'wb') as f:
        pickle.dump(sarima_fit, f)
    print("Model saved to ../models/sarima_model.pkl")

if __name__ == "__main__":
    train_sarima()
