const User = require('../models/User.model');
const UserActivity = require('../models/UserActivity.model');
const UserSession = require('../models/UserSession.model');
const UserAnalyticsSummary = require('../models/UserAnalyticsSummary.model');
const VedicReport = require('../models/VedicReport.model');
const AnalyticsSnapshot = require('../models/AnalyticsSnapshot.model');

/**
 * Compute analytics snapshot for a given date (default: yesterday)
 * @param {Date|string} dateInput - date to compute (default yesterday)
 * @returns {Promise<Object>} snapshot
 */
async function computeSnapshotForDate(dateInput = null) {
  // Determine target date
  const now = new Date();
  const targetDate = dateInput ? new Date(dateInput) : new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const dateStr = targetDate.toISOString().split('T')[0];

  const dayStart = new Date(dateStr + 'T00:00:00.000Z');
  const dayEnd = new Date(dateStr + 'T23:59:59.999Z');

  // ============================================================
  // USER METRICS
  // ============================================================
  const [
    totalRegistered,
    newSignups,
    activeUserIds,
    vipUsers,
  ] = await Promise.all([
    User.countDocuments({ createdAt: { $lte: dayEnd } }),
    User.countDocuments({ createdAt: { $gte: dayStart, $lte: dayEnd } }),
    UserActivity.distinct('userId', { timestamp: { $gte: dayStart, $lte: dayEnd } }),
    User.countDocuments({ isVip: true, createdAt: { $lte: dayEnd } }),
  ]);

  // Split active users into new vs returning
  let newActiveUsers = 0;
  let returningUsers = 0;
  if (activeUserIds.length > 0) {
    // For each active user, check if this was their first-ever activity
    const firstActivityLookup = await UserActivity.aggregate([
      { $match: { userId: { $in: activeUserIds } } },
      { $group: { _id: '$userId', firstActivityAt: { $min: '$timestamp' } } },
    ]);

    for (const rec of firstActivityLookup) {
      if (rec.firstActivityAt >= dayStart && rec.firstActivityAt <= dayEnd) {
        newActiveUsers++;
      } else {
        returningUsers++;
      }
    }
  }

  // ============================================================
  // ACTIVITY METRICS
  // ============================================================
  const [totalEvents, totalPageViews, uniquePagesResult] = await Promise.all([
    UserActivity.countDocuments({ timestamp: { $gte: dayStart, $lte: dayEnd } }),
    UserActivity.countDocuments({ timestamp: { $gte: dayStart, $lte: dayEnd }, action: 'view' }),
    UserActivity.distinct('page', { timestamp: { $gte: dayStart, $lte: dayEnd } }),
  ]);

  const topPagesResult = await UserActivity.aggregate([
    { $match: { timestamp: { $gte: dayStart, $lte: dayEnd }, action: 'view' } },
    { $group: { _id: '$page', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { page: '$_id', count: 1, _id: 0 } },
  ]);

  // ============================================================
  // SESSION METRICS
  // ============================================================
  const sessionAgg = await UserSession.aggregate([
    { $match: { startedAt: { $gte: dayStart, $lte: dayEnd } } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        avgDurationMs: { $avg: '$durationMs' },
        avgPageViews: { $avg: '$pageCount' },
      },
    },
  ]);

  const sessionData = sessionAgg[0] || { total: 0, avgDurationMs: 0, avgPageViews: 0 };

  // ============================================================
  // REPORTS
  // ============================================================
  const vedicReportsGenerated = await VedicReport.countDocuments({
    createdAt: { $gte: dayStart, $lte: dayEnd },
  });

  // ============================================================
  // ENGAGEMENT
  // ============================================================
  const avgSessionsPerUser =
    activeUserIds.length > 0 ? sessionData.total / activeUserIds.length : 0;

  // Top drop-off pages — users who ended session on this page
  const dropOffs = await UserSession.aggregate([
    { $match: { endedAt: { $gte: dayStart, $lte: dayEnd } } },
    { $group: { _id: '$exitPage', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { page: '$_id', count: 1, _id: 0 } },
  ]);

  // ============================================================
  // BUILD SNAPSHOT
  // ============================================================
  const snapshot = {
    date: dateStr,
    users: {
      totalRegistered,
      newSignups,
      activeUsers: activeUserIds.length,
      newActiveUsers,
      returningUsers,
      vipUsers,
    },
    activity: {
      totalEvents,
      totalPageViews,
      uniquePages: uniquePagesResult.length,
      topPages: topPagesResult,
    },
    sessions: {
      total: sessionData.total,
      avgDurationMs: Math.round(sessionData.avgDurationMs || 0),
      avgPageViewsPerSession: Number((sessionData.avgPageViews || 0).toFixed(2)),
    },
    reports: {
      vedicReportsGenerated,
      genericReportsUsed: 0,
    },
    engagement: {
      avgSessionsPerUser: Number(avgSessionsPerUser.toFixed(2)),
      topDropOffPages: dropOffs,
    },
  };

  // Upsert (idempotent)
  const saved = await AnalyticsSnapshot.findOneAndUpdate(
    { date: dateStr },
    snapshot,
    { upsert: true, new: true }
  );

  return saved;
}

/**
 * Backfill snapshots for last N days
 * @param {number} days - number of days to backfill
 */
async function backfillSnapshots(days = 30) {
  const results = [];
  for (let i = days - 1; i >= 1; i--) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    try {
      const snap = await computeSnapshotForDate(date);
      results.push({ date: snap.date, success: true });
    } catch (err) {
      results.push({ date: date.toISOString().split('T')[0], success: false, error: err.message });
    }
  }
  return results;
}

module.exports = {
  computeSnapshotForDate,
  backfillSnapshots,
};