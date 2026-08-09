const express = require('express');
const axios = require('axios');
const ForecastLog = require('../models/ForecastLog');
const router = express.Router();

router.get('/forecast/:city', async (req, res) => {
  try {
    const { city } = req.params;
    // Calling the FastAPI backend which will run on port 8000
    const response = await axios.get(
      `http://127.0.0.1:8000/forecast?city=${city}`
    );
    
    // Save to MongoDB asynchronously
    if (response.data && response.data.forecast) {
      const forecast24h = response.data.forecast;
      const currentAqi = forecast24h.length > 0 ? forecast24h[0].aqi : null;
      ForecastLog.create({
        city,
        currentAqi,
        forecast24h
      }).catch(err => console.error("Failed to log forecast to DB:", err));
    }
    
    res.json(response.data);
  } catch (err) {
    console.error("Error calling FastAPI:", err.message);
    res.status(500).json({ error: err.message, details: "Ensure FastAPI is running on port 8000" });
  }
});

router.get('/metrics', async (req, res) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/metrics`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/history', async (req, res) => {
  try {
    const logs = await ForecastLog.find().sort({ timestamp: -1 }).limit(10);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
