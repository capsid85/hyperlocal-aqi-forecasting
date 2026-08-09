import pandas as pd
import numpy as np
import lightgbm as lgb
from sklearn.model_selection import TimeSeriesSplit
import os

FEATURES = ['aqi_lag_1','aqi_lag_6','aqi_lag_24',
            'hour','dayofweek','month','is_weekend',
            'temperature','humidity','wind_speed',
            'aqi_roll_mean_6','aqi_roll_std_24']
TARGET = 'aqi'

def generate_mock_data():
    dates = pd.date_range('2025-01-01', '2026-01-01', freq='h')
    df = pd.DataFrame(index=dates)
    df['aqi'] = np.random.normal(100, 20, len(df))
    for col in FEATURES:
        if col not in df.columns:
            df[col] = np.random.normal(50, 10, len(df))
    return df

def train_model():
    print("Generating mock data for training...")
    df = generate_mock_data()
    
    # Simple split
    split = int(len(df) * 0.8)
    train, val = df.iloc[:split], df.iloc[split:]
    
    X_train, y_train = train[FEATURES], train[TARGET]
    X_val, y_val = val[FEATURES], val[TARGET]

    params = {
        'objective': 'regression',
        'metric': 'rmse',
        'learning_rate': 0.05,
        'num_leaves': 63,
        'feature_fraction': 0.8,
        'bagging_fraction': 0.8,
        'bagging_freq': 5,
        'verbose': -1
    }

    dtrain = lgb.Dataset(X_train, label=y_train)
    dval   = lgb.Dataset(X_val,   label=y_val, reference=dtrain)

    print("Training LightGBM model...")
    model = lgb.train(
        params, dtrain,
        num_boost_round=50, # Reduced for quick mock training
        valid_sets=[dval],
        callbacks=[lgb.early_stopping(10)]
    )
    
    os.makedirs('../models', exist_ok=True)
    model.save_model('../models/lgbm_model.txt')
    print("Model saved to ../models/lgbm_model.txt")

if __name__ == "__main__":
    train_model()
