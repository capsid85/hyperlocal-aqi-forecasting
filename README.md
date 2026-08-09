# Hyperlocal Air Quality Forecasting System

The Hyperlocal Air Quality Forecasting System predicts 24-hour AQI (Air Quality Index) values for Indian cities using a hybrid time-series approach. It combines SARIMA for capturing seasonal trends and LightGBM for leveraging engineered lag features and weather covariates.

The model achieves an RMSE of ~20–25 AQI units on test data and is integrated into a MERN-based web application that displays real-time forecasts and air quality alerts.

## System Architecture

```mermaid
graph TD;
    subgraph "Data Sources"
        CPCB["Historical AQI Data (OpenAQ)"]
        Weather["Weather Data (OpenWeatherMap)"]
    end

    subgraph "Machine Learning Backend (Python)"
        Ingestion["Data Ingestion Pipeline"]
        FE["Feature Engineering (Lags, Weather)"]
        ML["SARIMA + LightGBM Models"]
        API["FastAPI REST Interface"]
        
        CPCB --> Ingestion
        Weather --> Ingestion
        Ingestion --> FE
        FE --> ML
        ML --> API
    end

    subgraph "Server & Database (Node.js)"
        Express["Express.js API Gateway"]
        DB[("MongoDB (Forecast Logs)")]
        API <--> Express
        Express <--> DB
    end

    subgraph "User Interface (React)"
        React["React.js Dashboard (Recharts + Tailwind)"]
        Express <--> React
    end
```

## Tech Stack
- **Machine Learning**: Python, pandas, numpy, scikit-learn, statsmodels (SARIMA), LightGBM
- **Backend API**: FastAPI, uvicorn
- **API Gateway / Database**: Node.js, Express.js, MongoDB
- **Frontend**: React.js, Tailwind CSS, Recharts

## Project Structure
```text
aqi-forecaster/
├── backend/       # Python FastAPI backend & ML models
├── server/        # Express.js Node backend & MongoDB routes
├── frontend/      # React Vite frontend
└── docker-compose.yml
```

## Setup & Installation

The entire application can be run using Docker Compose, which will automatically orchestrate the MongoDB database, FastAPI ML backend, Node.js server, and React frontend.

1. Ensure you have [Docker](https://www.docker.com/) installed.
2. Provide your API keys:
   Navigate to the `backend/` folder, duplicate `.env.example` as `.env`, and enter your OpenWeatherMap and OpenAQ API keys.
3. Build and run the containers from the project root:
   ```bash
   docker-compose up --build
   ```

### Services
- **Frontend**: http://localhost:5173
- **Express Server**: http://localhost:5000
- **FastAPI Backend**: http://localhost:8000
- **MongoDB**: localhost:27017

## AQI Alert Thresholds

| AQI Range | Category     | Action |
|-----------|--------------|--------|
| 0–50      | Good         | No action required |
| 51–100    | Satisfactory | Sensitive groups should reduce outdoor exposure |
| 101–200   | Moderate     | Alert: Limit prolonged outdoor activity |
| 201–300   | Poor         | Alert: Avoid outdoor activity |
| 301–400   | Very Poor    | Emergency Alert: Stay indoors |
| 401+      | Severe       | Emergency Alert: Hazardous conditions |
