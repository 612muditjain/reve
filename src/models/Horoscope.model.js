const mongoose = require('mongoose');

const horoscopeSchema = new mongoose.Schema(
  {
    zodiacSign: {
      type: String,
      required: true,
      enum: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
    },
    date: { type: String, required: true }, // Format YYYY-MM-DD
    energyScore: { type: Number, default: 94 },
    luckyColor: { type: String, default: 'Golden Yellow' },
    luckyNumber: { type: Number, default: 7 },
    overview: { type: String, required: true },
    career: { type: String, required: true },
    love: { type: String, required: true },
    wealth: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Horoscope', horoscopeSchema);
