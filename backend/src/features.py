import pandas as pd
import numpy as np

def create_features(df):
    df = df.copy()
    # Lag features
    df['aqi_lag_1']  = df['aqi'].shift(1)   # 1-hour lag
    df['aqi_lag_6']  = df['aqi'].shift(6)   # 6-hour lag
    df['aqi_lag_24'] = df['aqi'].shift(24)  # 24-hour lag (same time yesterday)

    # Time-based features
    if not isinstance(df.index, pd.DatetimeIndex):
        df.index = pd.to_datetime(df.index)
        
    df['hour']       = df.index.hour
    df['dayofweek']  = df.index.dayofweek
    df['month']      = df.index.month
    df['is_weekend'] = (df['dayofweek'] >= 5).astype(int)

    # Rolling statistics
    df['aqi_roll_mean_6']  = df['aqi'].rolling(6).mean()
    df['aqi_roll_std_24']  = df['aqi'].rolling(24).std()

    df.dropna(inplace=True)
    return df
