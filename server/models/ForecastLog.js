const mongoose = require('mongoose');

const forecastLogSchema = new mongoose.Schema({
  city: {
    type: String,
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  currentAqi: {
    type: Number
  },
  forecast24h: [{
    hour: Number,
    aqi: Number
  }]
});

module.exports = mongoose.model('ForecastLog', forecastLogSchema);
