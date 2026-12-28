const mongoose = require('mongoose');
const User = require('../../models/User.model');
const UserActivity = require('../../models/UserActivity.model');
const UserSession = require('../../models/UserSession.model');
const UserAnalyticsSummary = require('../../models/UserAnalyticsSummary.model');
const VedicReport = require('../../models/VedicReport.model');
const AnalyticsSnapshot = require('../../models/AnalyticsSnapshot.model');

const DAY_MS = 24 * 60 * 60 * 1000;

// ============================================================
// Helpers
// ============================================================
function parsePeriod(period = '30d') {
  const now = new Date();
  const periodMap = {
    '1d': 1, '7d': 7, '14d': 14, '30d': 30, '60d': 60, '90d': 90, '180d': 180,
  };
  const days = periodMap[period] || 30;
  const fromDate = new Date(now.getTime() - days * DAY_MS);
  return { fromDate, toDate: now, days, period };
}

function formatDuration(ms) {
  if (!ms || ms < 1000) return `${Math.round(ms || 0)}ms`;
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

/**
 * Compute retention buckets for a cohort of users.
 *
 * A user is "retained at D{N}" if they generate a Vedic report on or after
 * signup + N days. Report generation is the astrology app's usage event.
 */
async function computeRetentionForUsers(users, windows = [1, 3, 7, 14, 30]) {
  const retention = {};
  for (const d of windows) {
    retention[`d${d}`] = { count: 0, percent: null, eligibleCount: 0 };
  }

  if (!users || users.length === 0) return retention;

  const userIds = users.map((u) => u._id);

  // Use persisted astrology report activity rather than optional page tracking.
  const allReports = await VedicReport.aggregate([
    { $match: { userId: { $in: userIds } } },
    {
      $group: {
        _id: '$userId',
        timestamps: {
          $push: { $ifNull: ['$updatedAt', '$createdAt'] },
        },
      },
    },
  ]);

  const reportMap = new Map();
  allReports.forEach((report) => {
    reportMap.set(
      String(report._id),
      report.timestamps.map((t) => new Date(t).getTime()).filter(Number.isFinite)
    );
  });

  const nowMs = Date.now();
  for (const u of users) {
    const signupMs = new Date(u.createdAt).getTime();
    if (!Number.isFinite(signupMs)) continue;

    const userReports = reportMap.get(String(u._id)) || [];

    for (const d of windows) {
      const cutoff = signupMs + d * DAY_MS;
      // Do not count users whose retention window has not elapsed as zeroes.
      if (cutoff > nowMs) continue;

      retention[`d${d}`].eligibleCount += 1;
      if (userReports.some((t) => t >= cutoff)) {
        retention[`d${d}`].count += 1;
      }
    }
  }

  for (const d of windows) {
    const bucket = retention[`d${d}`];
    if (bucket.eligibleCount > 0) {
      bucket.percent = Math.round((bucket.count / bucket.eligibleCount) * 100);
    }
  }

  return retention;
}

// ============================================================
// GET /api/v1/admin/analytics/master-dashboard
// ============================================================
const getMasterDashboard = async (req, res, next) => {
  try {
    const { fromDate, toDate, days, period } = parsePeriod(
      req.query.period || '30d'
    );

    // ============================================================
    // KPIs — overall
    // ============================================================
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
    const monthAgo = new Date(now.getTime() - 30 * DAY_MS);

    const [
      totalUsers,
      activeToday,
      activeThisWeek,
      activeThisMonth,
      totalSessions,
      totalReports,
      totalActivities,
    ] = await Promise.all([
      User.countDocuments({}),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: todayStart } }),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: weekAgo } }),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: monthAgo } }),
      UserSession.countDocuments({}),
      VedicReport.countDocuments({}),
      UserActivity.countDocuments({}),
    ]);

    const usersWithSummary = await UserAnalyticsSummary.countDocuments({});
    const neverUsedUsers = Math.max(0, totalUsers - usersWithSummary);

    const sessionAgg = await UserSession.aggregate([
      { $match: { startedAt: { $gte: fromDate, $lte: toDate } } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          avgDurationMs: { $avg: '$durationMs' },
          avgPageViews: { $avg: '$pageCount' },
        },
      },
    ]);
    const periodSessions = sessionAgg[0] || {
      count: 0,
      avgDurationMs: 0,
      avgPageViews: 0,
    };

    const kpis = {
      totalUsers,
      activeUsers: {
        today: activeToday,
        week: activeThisWeek,
        month: activeThisMonth,
      },
      neverUsedUsers,
      inactive30dUsers: Math.max(0, totalUsers - activeThisMonth),
      totalSessions,
      sessionsInPeriod: periodSessions.count,
      avgSessionDuration: formatDuration(periodSessions.avgDurationMs),
      avgSessionDurationMs: Math.round(periodSessions.avgDurationMs || 0),
      avgPageViewsPerSession: Number(
        (periodSessions.avgPageViews || 0).toFixed(2)
      ),
      totalReports,
      totalActivities,
      avgActivitiesPerSession:
        periodSessions.count > 0 && totalSessions > 0
          ? Number((totalActivities / totalSessions).toFixed(2))
          : 0,
    };

    // ============================================================
    // CHARTS — from snapshots if available, else live compute
    // ============================================================
    const snapshots = await AnalyticsSnapshot.find({
      date: {
        $gte: fromDate.toISOString().split('T')[0],
        $lte: toDate.toISOString().split('T')[0],
      },
    })
      .sort({ date: 1 })
      .lean();

    let dailyActiveUsers = [];
    let dailySessions = [];
    let dailySignups = [];
    let dailyReports = [];

    if (snapshots.length > 0) {
      dailyActiveUsers = snapshots.map((s) => ({
        date: s.date,
        count: s.users.activeUsers,
      }));
      dailySessions = snapshots.map((s) => ({
        date: s.date,
        count: s.sessions.total,
      }));
      dailySignups = snapshots.map((s) => ({
        date: s.date,
        count: s.users.newSignups,
      }));
      dailyReports = snapshots.map((s) => ({
        date: s.date,
        count: s.reports.vedicReportsGenerated,
      }));
    } else {
      const [dauAgg, sessionsAgg, signupsAgg, reportsAgg] = await Promise.all([
        UserActivity.aggregate([
          { $match: { timestamp: { $gte: fromDate, $lte: toDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
              users: { $addToSet: '$userId' },
            },
          },
          { $project: { date: '$_id', count: { $size: '$users' }, _id: 0 } },
          { $sort: { date: 1 } },
        ]),
        UserSession.aggregate([
          { $match: { startedAt: { $gte: fromDate, $lte: toDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
              count: { $sum: 1 },
            },
          },
          { $project: { date: '$_id', count: 1, _id: 0 } },
          { $sort: { date: 1 } },
        ]),
        User.aggregate([
          { $match: { createdAt: { $gte: fromDate, $lte: toDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $project: { date: '$_id', count: 1, _id: 0 } },
          { $sort: { date: 1 } },
        ]),
        VedicReport.aggregate([
          { $match: { createdAt: { $gte: fromDate, $lte: toDate } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $project: { date: '$_id', count: 1, _id: 0 } },
          { $sort: { date: 1 } },
        ]),
      ]);

      dailyActiveUsers = dauAgg;
      dailySessions = sessionsAgg;
      dailySignups = signupsAgg;
      dailyReports = reportsAgg;
    }

    // Top pages in period
    const topPages = await UserActivity.aggregate([
      { $match: { timestamp: { $gte: fromDate, $lte: toDate }, action: 'view' } },
      {
        $group: {
          _id: '$page',
          count: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' },
        },
      },
      {
        $project: {
          page: '$_id',
          count: 1,
          uniqueUsers: { $size: '$uniqueUsers' },
          _id: 0,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // ============================================================
    // RETENTION CURVE — astrology report usage by signup cohort
    // ============================================================
    const periodUsers = await User.find({
      createdAt: { $gte: fromDate, $lte: toDate },
    })
      .select('_id createdAt')
      .lean();

    const retentionBuckets = await computeRetentionForUsers(periodUsers, [
      1, 7, 14, 30, 60, 90,
    ]);

    const retentionCurve = {
      cohortSize: periodUsers.length,
      ...retentionBuckets,
    };

    // ============================================================
    // TOP DROP-OFF PAGES
    // ============================================================
    const dropOffPages = await UserAnalyticsSummary.aggregate([
      { $match: { dropOffPage: { $exists: true, $ne: null } } },
      { $group: { _id: '$dropOffPage', count: { $sum: 1 } } },
      { $project: { page: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // ============================================================
    // RECENT ACTIVITY
    // ============================================================
    const lastActiveUsers = await UserAnalyticsSummary.find({
      lastVisitAt: { $exists: true, $ne: null },
    })
      .sort({ lastVisitAt: -1 })
      .limit(10)
      .populate('userId', 'name email astroId isVip')
      .lean();

    const recentActiveUsers = lastActiveUsers.map((s) => ({
      userId: s.userId?._id || null,
      name: s.userId?.name || 'Unknown',
      email: s.userId?.email || '',
      lastVisitAt: s.lastVisitAt,
      lastPage: s.lastPage,
      daysSinceLastVisit: Math.floor(
        (Date.now() - new Date(s.lastVisitAt).getTime()) / DAY_MS
      ),
    }));

    res.json({
      success: true,
      period: {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
        days,
        label: period,
      },
      data: {
        // Keep astrology-app metrics; page activity and session metrics are paused.
        kpis: {
          totalUsers: kpis.totalUsers,
          totalReports: kpis.totalReports,
        },
        charts: {
          dailySignups,
          dailyReports,
          retentionCurve,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/user-flow
// ============================================================
const getUserFlow = async (req, res, next) => {
  try {
    const { fromDate, toDate, days } = parsePeriod(req.query.period || '30d');
    const flowLimit = Math.min(20, Math.max(5, parseInt(req.query.limit, 10) || 10));

    const transitions = await UserActivity.aggregate([
      {
        $match: {
          timestamp: { $gte: fromDate, $lte: toDate },
          action: 'view',
        },
      },
      { $sort: { userId: 1, sessionId: 1, timestamp: 1 } },
      {
        $group: {
          _id: { userId: '$userId', sessionId: '$sessionId' },
          pages: { $push: { page: '$page', timestamp: '$timestamp' } },
        },
      },
      {
        $project: {
          transitions: {
            $let: {
              vars: { pageList: '$pages' },
              in: {
                $map: {
                  input: {
                    $range: [0, { $subtract: [{ $size: '$$pageList' }, 1] }],
                  },
                  as: 'i',
                  in: {
                    from: { $arrayElemAt: ['$$pageList.page', '$$i'] },
                    to: {
                      $arrayElemAt: ['$$pageList.page', { $add: ['$$i', 1] }],
                    },
                  },
                },
              },
            },
          },
        },
      },
      { $unwind: '$transitions' },
      { $group: { _id: { from: '$transitions.from', to: '$transitions.to' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: flowLimit },
      { $project: { from: '$_id.from', to: '$_id.to', count: 1, _id: 0 } },
    ]);

    const topEntryPages = await UserSession.aggregate([
      { $match: { startedAt: { $gte: fromDate, $lte: toDate } } },
      { $group: { _id: '$entryPage', count: { $sum: 1 } } },
      { $project: { page: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const topExitPages = await UserSession.aggregate([
      {
        $match: {
          startedAt: { $gte: fromDate, $lte: toDate },
          exitPage: { $exists: true, $ne: null },
        },
      },
      { $group: { _id: '$exitPage', count: { $sum: 1 } } },
      { $project: { page: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const avgPages = await UserSession.aggregate([
      { $match: { startedAt: { $gte: fromDate, $lte: toDate } } },
      { $group: { _id: null, avg: { $avg: '$pageCount' } } },
    ]);

    res.json({
      success: true,
      period: { from: fromDate.toISOString(), to: toDate.toISOString(), days },
      data: {
        topTransitions: transitions,
        topEntryPages,
        topExitPages,
        avgPagesPerSession: Number((avgPages[0]?.avg || 0).toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/cohorts
// ============================================================
const getCohorts = async (req, res, next) => {
  try {
    const monthsBack = Math.min(12, Math.max(1, parseInt(req.query.months, 10) || 6));

    const now = new Date();
    const cohortMonths = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      cohortMonths.push({
        monthStr,
        start: d,
        end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59),
      });
    }

    const cohorts = [];
    const windows = [1, 7, 14, 30, 60, 90];

    for (const cohort of cohortMonths) {
      const users = await User.find({
        createdAt: { $gte: cohort.start, $lte: cohort.end },
      })
        .select('_id createdAt')
        .lean();

      if (users.length === 0) {
        const emptyRetention = {};
        for (const d of windows) {
          emptyRetention[`d${d}`] = {
            count: 0,
            percent: null,
            eligibleCount: 0,
          };
        }
        cohorts.push({
          month: cohort.monthStr,
          cohortSize: 0,
          retention: emptyRetention,
        });
        continue;
      }

      const retention = await computeRetentionForUsers(users, windows);
      cohorts.push({
        month: cohort.monthStr,
        cohortSize: users.length,
        retention,
      });
    }

    res.json({
      success: true,
      data: {
        cohorts,
        totalCohorts: cohorts.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/page/:pageName
// ============================================================
const getPageAnalytics = async (req, res, next) => {
  try {
    const { pageName } = req.params;
    const { fromDate, toDate, days } = parsePeriod(req.query.period || '30d');
    const page = decodeURIComponent(pageName);

    const [viewStats, dailyViews, avgDwellTime, dropOffCount] = await Promise.all([
      UserActivity.aggregate([
        { $match: { page, timestamp: { $gte: fromDate, $lte: toDate } } },
        {
          $group: {
            _id: null,
            totalViews: { $sum: 1 },
            uniqueUsers: { $addToSet: '$userId' },
          },
        },
        {
          $project: {
            totalViews: 1,
            uniqueUsers: { $size: '$uniqueUsers' },
            _id: 0,
          },
        },
      ]),
      UserActivity.aggregate([
        { $match: { page, timestamp: { $gte: fromDate, $lte: toDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            count: { $sum: 1 },
          },
        },
        { $project: { date: '$_id', count: 1, _id: 0 } },
        { $sort: { date: 1 } },
      ]),
      UserActivity.aggregate([
        {
          $match: {
            page,
            dwellTimeMs: { $gt: 0 },
            timestamp: { $gte: fromDate, $lte: toDate },
          },
        },
        { $group: { _id: null, avg: { $avg: '$dwellTimeMs' } } },
      ]),
      UserAnalyticsSummary.countDocuments({ dropOffPage: page }),
    ]);

    const stats = viewStats[0] || { totalViews: 0, uniqueUsers: 0 };

    const topVisitors = await UserActivity.aggregate([
      { $match: { page, timestamp: { $gte: fromDate, $lte: toDate } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $project: {
          userId: '$_id',
          count: 1,
          name: { $arrayElemAt: ['$user.name', 0] },
          email: { $arrayElemAt: ['$user.email', 0] },
          _id: 0,
        },
      },
    ]);

    res.json({
      success: true,
      page,
      period: { from: fromDate.toISOString(), to: toDate.toISOString(), days },
      data: {
        totalViews: stats.totalViews,
        uniqueUsers: stats.uniqueUsers,
        avgDwellTimeMs: Math.round(avgDwellTime[0]?.avg || 0),
        avgDwellTimeFormatted: formatDuration(avgDwellTime[0]?.avg || 0),
        dropOffCount,
        dailyViews,
        topVisitors,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/export
// ============================================================
const exportAnalytics = async (req, res, next) => {
  try {
    const { fromDate, toDate, days } = parsePeriod(req.query.period || '30d');
    const format = (req.query.format || 'json').toLowerCase();

    const snapshots = await AnalyticsSnapshot.find({
      date: {
        $gte: fromDate.toISOString().split('T')[0],
        $lte: toDate.toISOString().split('T')[0],
      },
    })
      .sort({ date: 1 })
      .lean();

    if (format === 'csv') {
      const headers = [
        'Date', 'Total Registered', 'New Signups', 'Active Users', 'New Active',
        'Returning', 'VIP Users', 'Total Events', 'Page Views', 'Sessions',
        'Avg Duration (ms)', 'Avg Page Views', 'Reports Generated',
      ];
      const escapeCsv = (val) => {
        if (val === null || val === undefined) return '';
        const str = String(val).replace(/"/g, '""');
        return /[",\n\r]/.test(str) ? `"${str}"` : str;
      };
      const rows = snapshots.map((s) => [
        s.date,
        s.users?.totalRegistered || 0,
        s.users?.newSignups || 0,
        s.users?.activeUsers || 0,
        s.users?.newActiveUsers || 0,
        s.users?.returningUsers || 0,
        s.users?.vipUsers || 0,
        s.activity?.totalEvents || 0,
        s.activity?.totalPageViews || 0,
        s.sessions?.total || 0,
        s.sessions?.avgDurationMs || 0,
        s.sessions?.avgPageViewsPerSession || 0,
        s.reports?.vedicReportsGenerated || 0,
      ]);
      const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
      const filename = `analytics-${fromDate.toISOString().split('T')[0]}-to-${toDate.toISOString().split('T')[0]}.csv`;

      if (req.audit) {
        await req.audit('analytics.export', 'analytics', null, { format: 'csv', period: days });
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send('\uFEFF' + csv);
    }

    if (req.audit) {
      await req.audit('analytics.export', 'analytics', null, { format: 'json', period: days });
    }

    res.json({
      success: true,
      period: { from: fromDate.toISOString(), to: toDate.toISOString(), days },
      count: snapshots.length,
      data: snapshots,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/v1/admin/analytics/compute-snapshot
// ============================================================
const triggerSnapshot = async (req, res, next) => {
  try {
    const { date, backfillDays } = req.body;
    const { computeSnapshotForDate, backfillSnapshots } = require('../../services/analyticsAggregator.service');

    if (backfillDays) {
      const days = Math.min(180, Math.max(1, parseInt(backfillDays, 10) || 30));
      const results = await backfillSnapshots(days);
      return res.json({
        success: true,
        message: `Backfilled ${results.filter((r) => r.success).length} / ${days} days`,
        data: results,
      });
    }

    const snapshot = await computeSnapshotForDate(date || new Date());
    res.json({ success: true, data: snapshot });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMasterDashboard,
  getUserFlow,
  getCohorts,
  getPageAnalytics,
  exportAnalytics,
  triggerSnapshot,
};