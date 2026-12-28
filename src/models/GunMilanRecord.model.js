const mongoose = require('mongoose');

const gunMilanRecordSchema = new mongoose.Schema(
  {
    person1: {
      name: { type: String, required: true },
      dob: { type: String, required: true },
      tob: { type: String },
      pob: { type: String, default: '' },
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.2090 },
      moonSign: String,
      nakshatra: String,
      isManglik: Boolean,
    },
    person2: {
      name: { type: String, required: true },
      dob: { type: String, required: true },
      tob: { type: String },
      pob: { type: String, default: '' },
      lat: { type: Number, default: 19.0760 },
      lng: { type: Number, default: 72.8777 },
      moonSign: String,
      nakshatra: String,
      isManglik: Boolean,
    },
    
    // ⭐ ADDED: Store the form type (relationship, friends, business, family)
    formType: { 
      type: String, 
      enum: ['relationship', 'friends', 'business', 'family'],
      default: 'relationship',
      index: true 
    },

    totalScore: { type: Number, required: true },
    maxScore: { type: Number, default: 36 },
    compatibilityPercentage: { type: String, required: true },
    verdict: { type: String, required: true },
    ashtaKootaBreakdown: { type: Array, default: [] },
    manglikCheck: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GunMilanRecord', gunMilanRecordSchema);