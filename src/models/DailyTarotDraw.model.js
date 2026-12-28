// const mongoose = require('mongoose');

// // ============================================================================
// // SINGLE CARD SUB-SCHEMA (used in 3-card array)
// // ============================================================================
// const singleCardSchema = new mongoose.Schema({
//   id: { type: Number, required: true },
//   name: { type: String, required: true },
//   hindiName: { type: String, default: '' },
//   type: { type: String, default: 'Major Arcana' },
//   suit: { type: String, default: 'Trumps' },
//   element: { type: String, default: 'Spirit' },
//   orientation: { type: String, default: 'Upright' },
//   position: { type: Number, default: 0 },   // 0=Past, 1=Present, 2=Future
//   positionTitle: { type: String, default: '' },
//   keywords: [{ type: String }],
//   meaning: { type: String, required: true },
//   insightText: { type: String, required: true },
//   advice: { type: String, required: true },
//   affirmation: { type: String, default: '' },
//   luckyColor: { type: String, default: 'Golden' },
//   luckyNumber: { type: Number, default: 1 },
//   luckyTime: { type: String, default: 'Morning' },
//   cosmicEnergyScore: { type: Number, default: 90 },
//   celestialSource: { type: String, default: '' },
// }, { _id: false });

// // ============================================================================
// // COMBINED READING SUB-SCHEMA
// // ============================================================================
// const combinedReadingSchema = new mongoose.Schema({
//   title: { type: String, default: '' },
//   titleHindi: { type: String, default: '' },
//   overallTheme: { type: String, default: '' },
//   narrative: { type: String, default: '' },
//   coreMessage: { type: String, default: '' },
//   actionAdvice: { type: String, default: '' },
//   affirmation: { type: String, default: '' },
//   dominantElement: { type: String, default: '' },
//   energyScore: { type: Number, default: 90 },
// }, { _id: false });

// // ============================================================================
// // LEGACY SINGLE-CARD SCHEMA (isolated, hidden from API responses)
// // ============================================================================
// const legacySingleCardSchema = new mongoose.Schema({
//   id: { type: Number },
//   name: { type: String },
//   hindiName: { type: String, default: '' },
//   type: { type: String, default: 'Major Arcana' },
//   suit: { type: String, default: 'Trumps' },
//   element: { type: String, default: 'Spirit' },
//   orientation: { type: String, default: 'Upright' },
//   keywords: [{ type: String }],
//   meaning: { type: String },
//   insightText: { type: String },
//   advice: { type: String },
//   affirmation: { type: String, default: '' },
//   luckyColor: { type: String, default: 'Golden' },
//   luckyNumber: { type: Number, default: 1 },
//   luckyTime: { type: String, default: 'Morning' },
//   cosmicEnergyScore: { type: Number, default: 90 },
// }, { _id: false });

// // ============================================================================
// // MAIN DAILY TAROT DRAW SCHEMA
// // ============================================================================
// const dailyTarotDrawSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: true,
//       index: true,
//     },
//     date: {
//       type: String,
//       required: true,
//       index: true, // 'YYYY-MM-DD'
//     },

//     // ── 3-card draw (main feature) ──────────────────────────────────
//     cards: { type: [singleCardSchema], default: [] },
//     combinedReading: { type: combinedReadingSchema, default: null },
//     alreadyDrawn: { type: Boolean, default: false },

//     // ── Legacy single-card draw (hidden from API) ───────────────────
//     card: {
//       type: legacySingleCardSchema,
//       default: null,
//       select: false,
//     },

//     presentedCardIds: [{ type: Number }],
//     selectedPosition: { type: Number, default: 0 },
//     astrologyData: { type: Object, default: {} },

//     drawMode: {
//       type: String,
//       enum: ['single', 'triple'],
//       default: 'triple',
//       index: true,
//     },
//   },
//   { timestamps: true }
// );

// // ── ✅ Only index that matters: 1 draw per user per day per mode ──
// dailyTarotDrawSchema.index(
//   { userId: 1, date: 1, drawMode: 1 },
//   { unique: true }
// );

// // ── Fast lookup by mode ───────────────────────────────────────────
// dailyTarotDrawSchema.index({ userId: 1, drawMode: 1, date: -1 });

// module.exports = mongoose.model('DailyTarotDraw', dailyTarotDrawSchema);

const mongoose = require('mongoose');

const singleCardSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    hindiName: { type: String, default: '' },
    type: { type: String, default: 'Major Arcana' },
    suit: { type: String, default: 'Trumps' },
    element: { type: String, default: 'Spirit' },
    orientation: {
      type: String,
      enum: ['upright', 'reversed'],
      required: true,
      default: 'upright',
    },
    position: { type: Number, default: 0 },
    positionTitle: { type: String, default: '' },
    keywords: [{ type: String }],
    meaning: { type: String, required: true },
    insightText: { type: String, required: true },
    advice: { type: String, required: true },
    affirmation: { type: String, default: '' },
    luckyColor: { type: String, default: 'Golden' },
    luckyNumber: { type: Number, default: 1 },
    luckyTime: { type: String, default: 'Morning' },
    cosmicEnergyScore: { type: Number, default: 90 },
    celestialSource: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const combinedReadingSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    titleHindi: { type: String, default: '' },
    overallTheme: { type: String, default: '' },
    narrative: { type: String, default: '' },
    coreMessage: { type: String, default: '' },
    actionAdvice: { type: String, default: '' },
    affirmation: { type: String, default: '' },
    dominantElement: { type: String, default: '' },
    energyScore: { type: Number, default: 90 },
    astrologyHighlight: { type: String, default: '' },
  },
  { _id: false }
);

const legacySingleCardSchema = new mongoose.Schema(
  {
    id: { type: Number },
    name: { type: String },
    hindiName: { type: String, default: '' },
    type: { type: String, default: 'Major Arcana' },
    suit: { type: String, default: 'Trumps' },
    element: { type: String, default: 'Spirit' },
    orientation: { type: String, default: 'upright' },
    keywords: [{ type: String }],
    meaning: { type: String },
    insightText: { type: String },
    advice: { type: String },
    affirmation: { type: String, default: '' },
    luckyColor: { type: String, default: 'Golden' },
    luckyNumber: { type: Number, default: 1 },
    luckyTime: { type: String, default: 'Morning' },
    cosmicEnergyScore: { type: Number, default: 90 },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const dailyTarotDrawSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true },
    userTimezone: { type: String, default: 'Asia/Kolkata' },
    category: {
      type: String,
      enum: ['general', 'love', 'career', 'health', 'finance', 'spiritual'],
      default: 'general',
    },

    cards: { type: [singleCardSchema], default: [] },
    combinedReading: { type: combinedReadingSchema, default: null },

    card: { type: legacySingleCardSchema, default: null, select: false },

    presentedCardIds: [{ type: Number }],
    selectedPosition: { type: Number, default: 0 },
    astrologyData: { type: Object, default: {} },

    drawMode: {
      type: String,
      enum: ['single', 'triple'],
      default: 'triple',
    },

    // ── Reveal progress tracking (before full save) ────────────
    // Values: 0,1,2 — which positions have been revealed so far.
    // Once all 3 revealed → `cards` array filled, `hasDrawn: true`.
    // Stale docs (not completed within 48h) auto-expire via TTL below.
    revealedPositions: { type: [Number], default: [] },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

dailyTarotDrawSchema.index(
  { userId: 1, date: 1, drawMode: 1 },
  { unique: true }
);
dailyTarotDrawSchema.index({ userId: 1, drawMode: 1, date: -1 });

// ── TTL for incomplete draws (partial progress abandoned) ──────
// Incomplete docs auto-delete after 48 hours.
// MongoDB partialFilterExpression strictly requires equality ($eq), $exists: true, or range.
// Expression { isCompleted: false } is fully supported.
dailyTarotDrawSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 60 * 60 * 48,
    partialFilterExpression: { isCompleted: false },
    name: 'partial_progress_ttl',
  }
);

module.exports = mongoose.model('DailyTarotDraw', dailyTarotDrawSchema);