const mongoose = require('mongoose');

const vedicReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    personName: { type: String, required: true, default: 'User' },
    gender: { type: String, default: 'male' },
    dateOfBirth: { type: String, required: true },
    timeOfBirth: { type: String, required: true },
    placeOfBirth: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    calculationEngine: { type: String, default: 'Official Swiss Ephemeris (sweph 2.10.3 Modular Vedic Engine)' },
    reportType: { type: String, default: 'Full 25-Module Vedic Astrology Report' },
    fullReportData: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VedicReport', vedicReportSchema);
