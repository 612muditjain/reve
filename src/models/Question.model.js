const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    questionText: { type: String, required: true },
    category: { type: String, default: 'General Astrological Advice' },
    status: { type: String, enum: ['Pending', 'In Review', 'Answered'], default: 'Answered' },
    astrologerName: { type: String, default: 'Swiss Ephemeris Vedic Engine' },
    astrologerAnswer: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
