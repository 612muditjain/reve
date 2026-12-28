const mongoose = require('mongoose');

const userAnalyticsSummarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    lastVisitAt: { type: Date, index: true },
    lastPage: { type: String },
    lastSessionId: { type: String },
    totalSessions: { type: Number, default: 0 },
    totalPageViews: { type: Number, default: 0 },
    totalDurationMs: { type: Number, default: 0 },
    firstVisitAt: { type: Date },

    // Page frequency — top pages for fast "most visited" query
    pageViewCounts: {
      type: Map,
      of: Number,
      default: {},
    },

    // Recent pages (last 10, for quick "recently visited")
    recentPages: [
      {
        page: String,
        timestamp: Date,
      },
    ],

    // Drop-off page — last page user was on before going inactive
    dropOffPage: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserAnalyticsSummary', userAnalyticsSummarySchema);