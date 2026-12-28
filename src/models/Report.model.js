const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, required: true },
    category: { type: String, enum: ['Kundli', 'Career', 'Love', 'Palmistry', 'Numerology'], default: 'Kundli' },
    summary: { type: String, required: true },
    pdfUrl: { type: String, default: '' },
    isVerified: { type: Boolean, default: true },
    details: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
