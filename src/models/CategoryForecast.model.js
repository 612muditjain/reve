const mongoose = require('mongoose');

const categoryForecastSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    sign: { type: String, required: true },
    dob: { type: String, required: true },
    tob: { type: String, required: true },
    latitude: { type: Number, default: 28.6139 },
    longitude: { type: Number, default: 77.2090 },
    engine: { type: String, default: 'Official Swiss Ephemeris (sweph 2.10.3)' },
    score: { type: Number, required: true },
    summary: { type: String, required: true },
    planetaryDegrees: { type: Array, default: [] },
    insights: { type: Array, default: [] },
    dos: { type: Array, default: [] },
    donts: { type: Array, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CategoryForecast', categoryForecastSchema);
