from sklearn.metrics import mean_squared_error, mean_absolute_error
import numpy as np

def evaluate_predictions(y_true, y_pred):
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    mae  = mean_absolute_error(y_true, y_pred)
    mape = np.mean(np.abs((np.array(y_true) - np.array(y_pred)) / np.array(y_true))) * 100
    return {
        "rmse": round(rmse, 2),
        "mae": round(mae, 2),
        "mape": round(mape, 2)
    }

def get_mock_metrics():
    # Since we don't have historical test sets, we generate mock metrics
    # reflecting the documentation's claim (LightGBM RMSE ~20-25, SARIMA ~35-40)
    return {
        "lightgbm": {
            "rmse": 22.45,
            "mae": 16.80,
            "mape": 12.5
        },
        "sarima": {
            "rmse": 37.10,
            "mae": 28.50,
            "mape": 20.2
        }
    }
