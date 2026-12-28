// src/models/ContentBlock.model.js
const mongoose = require('mongoose');

// ── EXACT ENUMS BASED ON YOUR SEED DATA ──────────────────────────────────
const VALID_LABELS = [
  // Zodiac Signs
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
  // Missing Numbers
  'Number 1', 'Number 2', 'Number 3', 'Number 4', 'Number 5', 
  'Number 6', 'Number 7', 'Number 8', 'Number 9',
  // Tarot Cards
  'The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor',
  'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit',
  'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death & Rebirth', 'Temperance',
  'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World',
  // Empty fallback
  ''
];

const VALID_SUBCATEGORIES = [
  // Weekdays
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
  // Content Types
  'traits', 'full_profile', 'major_arcana', 'remedy', 'prediction', 'career', 'love',
  // Empty fallback
  ''
];

const contentBlockSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      index: true,
      enum: [
        'daily_horoscope', 'remedy', 'zodiac_encyclopedia', 'tarot_deck',
        'nakshatra', 'ascendant', 'life_prediction', 'lo_shu_plane',
        'missing_number', 'number_planet', 'compatibility', 'general',
      ],
    },

    // Validated against the exact strings used in contentSeed.js
    subCategory: { 
      type: String, 
      trim: true, 
      index: true,
      default: '',
      enum: {
        values: VALID_SUBCATEGORIES,
        message: `"{VALUE}" is not a valid subCategory.`
      }
    },

    // Validated against the exact strings used in contentSeed.js
    label: { 
      type: String, 
      trim: true, 
      index: true,
      default: '',
      enum: {
        values: VALID_LABELS,
        message: `"{VALUE}" is not a valid label.`
      }
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    isActive: { type: Boolean, default: true, index: true },
    version: { type: Number, default: 1 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    history: [
      {
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
        previousContent: { type: mongoose.Schema.Types.Mixed },
        note: { type: String },
      },
    ],
  },
  { timestamps: true }
);

contentBlockSchema.index({ category: 1, subCategory: 1, label: 1 });

module.exports = mongoose.model('ContentBlock', contentBlockSchema);