const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema(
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
      unique: true,
    },
    startedAt: { type: Date, default: Date.now },
    lastActivityAt: { type: Date, default: Date.now, index: true },
    endedAt: { type: Date, default: null },
    durationMs: { type: Number, default: 0 },
    pageCount: { type: Number, default: 0 },
    entryPage: { type: String },
    exitPage: { type: String },
    deviceInfo: {
      platform: { type: String, trim: true },
      appVersion: { type: String, trim: true },
      osVersion: { type: String, trim: true },
      model: { type: String, trim: true },
      userAgent: { type: String, trim: true },
    },
    ip: { type: String, trim: true },
  },
  { timestamps: false }
);

userSessionSchema.index({ userId: 1, lastActivityAt: -1 });

const TTL_DAYS = parseInt(process.env.SESSION_TTL_DAYS || '365', 10);
userSessionSchema.index(
  { lastActivityAt: 1 },
  { expireAfterSeconds: TTL_DAYS * 24 * 60 * 60 }
);

module.exports = mongoose.model('UserSession', userSessionSchema);