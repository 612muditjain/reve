const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    page: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['view', 'click', 'search', 'submit', 'close', 'session_end'],
      default: 'view',
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    deviceInfo: {
      platform: { type: String, trim: true },       // "ios", "android", "web"
      appVersion: { type: String, trim: true },
      osVersion: { type: String, trim: true },
      model: { type: String, trim: true },
      userAgent: { type: String, trim: true },
    },
    ip: { type: String, trim: true },
    dwellTimeMs: { type: Number, default: 0 },       // client-sent
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: false }
);

// Compound indexes for common queries
userActivitySchema.index({ userId: 1, timestamp: -1 });
userActivitySchema.index({ userId: 1, sessionId: 1, timestamp: 1 });
userActivitySchema.index({ page: 1, timestamp: -1 });

// TTL — auto-delete after 180 days (configurable via env)
const TTL_DAYS = parseInt(process.env.ACTIVITY_TTL_DAYS || '180', 10);
userActivitySchema.index(
  { timestamp: 1 },
  { expireAfterSeconds: TTL_DAYS * 24 * 60 * 60 }
);

module.exports = mongoose.model('UserActivity', userActivitySchema);