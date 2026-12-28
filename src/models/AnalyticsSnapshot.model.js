const mongoose = require('mongoose');

const analyticsSnapshotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true, index: true }, // "YYYY-MM-DD"

    // User metrics
    users: {
      totalRegistered: { type: Number, default: 0 },
      newSignups: { type: Number, default: 0 },
      activeUsers: { type: Number, default: 0 },       // any activity that day
      newActiveUsers: { type: Number, default: 0 },    // first-ever visit that day
      returningUsers: { type: Number, default: 0 },    // activity + previous activity
      vipUsers: { type: Number, default: 0 },
    },

    // Activity metrics
    activity: {
      totalEvents: { type: Number, default: 0 },
      totalPageViews: { type: Number, default: 0 },
      uniquePages: { type: Number, default: 0 },
      topPages: [
        {
          page: String,
          count: Number,
        },
      ],
    },

    // Session metrics
    sessions: {
      total: { type: Number, default: 0 },
      avgDurationMs: { type: Number, default: 0 },
      avgPageViewsPerSession: { type: Number, default: 0 },
    },

    // Reports generated
    reports: {
      vedicReportsGenerated: { type: Number, default: 0 },
      genericReportsUsed: { type: Number, default: 0 },
    },

    // Engagement
    engagement: {
      avgSessionsPerUser: { type: Number, default: 0 },
      topDropOffPages: [
        {
          page: String,
          count: Number,
        },
      ],
    },
  },
  { timestamps: true }
);

analyticsSnapshotSchema.index({ date: -1 });

module.exports = mongoose.model('AnalyticsSnapshot', analyticsSnapshotSchema);