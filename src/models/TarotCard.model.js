// const mongoose = require('mongoose');

// const tarotCardSchema = new mongoose.Schema(
//   {
//     // Identity
//     id: { type: Number, required: true, unique: true, index: true }, // 1-22
//     name: { type: String, required: true, trim: true },
//     hindiName: { type: String, default: '' },
//     type: { type: String, default: 'Major Arcana' },
//     suit: { type: String, default: 'Trumps' },
//     element: { type: String, default: 'Spirit' },

//     // Symbolism
//     keywords: [{ type: String, trim: true }],
//     symbol: { type: String, default: '' }, // e.g. "🐎", "⚡"

//     // Meanings
//     meaning: { type: String, required: true },
//     insightText: { type: String, required: true },
//     advice: { type: String, required: true },
//     affirmation: { type: String, default: '' },

//     // Astrological
//     rulingPlanet: { type: String, default: '' },
//     zodiacSign: { type: String, default: '' },
//     element2: { type: String, default: '' },

//     // Lucky metadata (default values)
//     luckyColor: { type: String, default: 'Golden' },
//     luckyNumber: { type: Number, default: 1 },
//     luckyTime: { type: String, default: 'Morning' },
//     cosmicEnergyScore: { type: Number, default: 90, min: 0, max: 100 },

//     // Publishing
//     isActive: { type: Boolean, default: true, index: true },
//     displayOrder: { type: Number, default: 0 },

//     // Stats (auto-updated)
//     totalDraws: { type: Number, default: 0 },
//     totalPresented: { type: Number, default: 0 }, // how often shown in 3-card pick
//     selectedCount: { type: Number, default: 0 },  // how often user actually picked this

//     // Audit
//     createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
//     updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
//   },
//   { timestamps: true }
// );

// tarotCardSchema.index({ id: 1, isActive: 1 });
// tarotCardSchema.index({ displayOrder: 1 });

// module.exports = mongoose.model('TarotCard', tarotCardSchema);

const mongoose = require('mongoose');

// ─── Category-specific meaning sub-schema ──────────────────────────
const categoryMeaningSchema = new mongoose.Schema(
  {
    general: { type: String, default: '' },
    love: { type: String, default: '' },
    career: { type: String, default: '' },
    health: { type: String, default: '' },
    finance: { type: String, default: '' },
    spiritual: { type: String, default: '' },
  },
  { _id: false }
);

const tarotCardSchema = new mongoose.Schema(
  {
    // ── Identity ────────────────────────────────────────────────────
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    hindiName: { type: String, default: '' },
    type: { type: String, default: 'Major Arcana' },
    suit: { type: String, default: 'Trumps' },
    element: { type: String, default: 'Spirit' },

    // ── Symbolism ───────────────────────────────────────────────────
    keywords: [{ type: String, trim: true }],
    symbol: { type: String, default: '' },

    // ── Upright meanings ────────────────────────────────────────────
    meaning: { type: String, required: true },
    insightText: { type: String, required: true },
    advice: { type: String, required: true },
    affirmation: { type: String, default: '' },

    // ── Reversed meanings ───────────────────────────────────────────
    reversedMeaning: { type: String, default: '' },
    reversedInsightText: { type: String, default: '' },
    reversedAdvice: { type: String, default: '' },
    reversedAffirmation: { type: String, default: '' },

    // ── Category readings ───────────────────────────────────────────
    uprightCategories: { type: categoryMeaningSchema, default: () => ({}) },
    reversedCategories: { type: categoryMeaningSchema, default: () => ({}) },

    // ── Astrological ────────────────────────────────────────────────
    rulingPlanet: { type: String, default: '' },
    zodiacSign: { type: String, default: '' },
    element2: { type: String, default: '' },

    // ── Lucky metadata ──────────────────────────────────────────────
    luckyColor: { type: String, default: 'Golden' },
    luckyNumber: { type: Number, default: 1 },
    luckyTime: { type: String, default: 'Morning' },
    cosmicEnergyScore: { type: Number, default: 90, min: 0, max: 100 },

    // ── Images ──────────────────────────────────────────────────────
    imageUrl: { type: String, default: '' },
    backImageUrl: { type: String, default: '' },

    // ── Publishing ──────────────────────────────────────────────────
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },

    // ── Stats ───────────────────────────────────────────────────────
    totalDraws: { type: Number, default: 0 },
    totalPresented: { type: Number, default: 0 },
    selectedCount: { type: Number, default: 0 },
    uprightCount: { type: Number, default: 0 },
    reversedCount: { type: Number, default: 0 },

    // ── Audit ───────────────────────────────────────────────────────
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

tarotCardSchema.index({ id: 1, isActive: 1 });
tarotCardSchema.index({ displayOrder: 1 });

module.exports = mongoose.model('TarotCard', tarotCardSchema);