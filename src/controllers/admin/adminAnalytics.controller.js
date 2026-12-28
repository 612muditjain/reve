const mongoose = require('mongoose');
const UserActivity = require('../../models/UserActivity.model');
const UserSession = require('../../models/UserSession.model');
const UserAnalyticsSummary = require('../../models/UserAnalyticsSummary.model');
const User = require('../../models/User.model');

// ============================================================
// GET /api/v1/admin/analytics/user/:userId/activity
// Full activity timeline for a specific user
// ============================================================
const getUserActivity = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const filter = { userId };
    if (req.query.action) filter.action = req.query.action;
    if (req.query.page_path) filter.page = req.query.page_path;
    if (req.query.from || req.query.to) {
      filter.timestamp = {};
      if (req.query.from) filter.timestamp.$gte = new Date(req.query.from);
      if (req.query.to) filter.timestamp.$lte = new Date(req.query.to);
    }

    const [activities, total, summary] = await Promise.all([
      UserActivity.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserActivity.countDocuments(filter),
      UserAnalyticsSummary.findOne({ userId }).lean(),
    ]);

    res.json({
      success: true,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary: summary || null,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/user/:userId/overview
// High-level analytics summary for one user
// ============================================================
const getUserOverview = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const [user, summary, lastSession, last5Sessions] = await Promise.all([
      User.findById(userId).select('name email astroId createdAt isVip').lean(),
      UserAnalyticsSummary.findOne({ userId }).lean(),
      UserSession.findOne({ userId }).sort({ lastActivityAt: -1 }).lean(),
      UserSession.find({ userId }).sort({ lastActivityAt: -1 }).limit(5).lean(),
    ]);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Compute days since last visit
    let daysSinceLastVisit = null;
    let status = 'never_used';
    if (summary?.lastVisitAt) {
      const diffMs = Date.now() - new Date(summary.lastVisitAt).getTime();
      daysSinceLastVisit = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (daysSinceLastVisit <= 1) status = 'active_today';
      else if (daysSinceLastVisit <= 7) status = 'active_this_week';
      else if (daysSinceLastVisit <= 30) status = 'active_this_month';
      else if (daysSinceLastVisit <= 90) status = 'dormant';
      else status = 'inactive';
    }

    // Top pages from summary
    const pageViewCounts = summary?.pageViewCounts || {};
    const topPages = Object.entries(pageViewCounts)
      .map(([page, count]) => ({ page, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      success: true,
      data: {
        user,
        currentStatus: status,
        daysSinceLastVisit,
        lastVisitAt: summary?.lastVisitAt || null,
        lastPage: summary?.lastPage || null,
        dropOffPage: summary?.dropOffPage || null,
        firstVisitAt: summary?.firstVisitAt || null,
        totals: {
          sessions: summary?.totalSessions || 0,
          pageViews: summary?.totalPageViews || 0,
          totalDurationMs: summary?.totalDurationMs || 0,
          topPages,
        },
        recentPages: summary?.recentPages || [],
        lastSession,
        recentSessions: last5Sessions,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/user/:userId/sessions
// List sessions for a user
// ============================================================
const getUserSessions = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      UserSession.find({ userId })
        .sort({ lastActivityAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserSession.countDocuments({ userId }),
    ]);

    res.json({
      success: true,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/user/:userId/session/:sessionId
// Page-by-page breakdown of a session
// ============================================================
const getUserSessionDetail = async (req, res, next) => {
  try {
    const { userId, sessionId } = req.params;

    const [session, activities] = await Promise.all([
      UserSession.findOne({ sessionId, userId }).lean(),
      UserActivity.find({ sessionId, userId })
        .sort({ timestamp: 1 })
        .lean(),
    ]);

    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    res.json({
      success: true,
      data: {
        session,
        timeline: activities,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/inactive-users
// Users who haven't used the app for N days
// ============================================================
const getInactiveUsers = async (req, res, next) => {
  try {
    const {
      daysInactive = 30,
      page = 1,
      limit = 50,
    } = req.query;

    const daysNum = Math.max(1, parseInt(daysInactive, 10) || 30);
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const cutoff = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

    // Find all users whose summary's lastVisitAt < cutoff
    const [inactiveSummaries, total] = await Promise.all([
      UserAnalyticsSummary.find({
        lastVisitAt: { $lt: cutoff },
      })
        .sort({ lastVisitAt: 1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email astroId isVip')
        .lean(),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $lt: cutoff } }),
    ]);

    const data = inactiveSummaries.map((s) => ({
      userId: s.userId?._id || null,
      name: s.userId?.name || 'Unknown',
      email: s.userId?.email || '',
      astroId: s.userId?.astroId || '',
      isVip: s.userId?.isVip || false,
      lastVisitAt: s.lastVisitAt,
      lastPage: s.lastPage,
      dropOffPage: s.dropOffPage,
      daysSinceLastVisit: Math.floor(
        (Date.now() - new Date(s.lastVisitAt).getTime()) / (1000 * 60 * 60 * 24)
      ),
      totalSessions: s.totalSessions,
      totalPageViews: s.totalPageViews,
    }));

    res.json({
      success: true,
      filters: { daysInactive: daysNum },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/never-used-users
// Users who signed up but NEVER opened the app / tracked any activity
// ============================================================
const getNeverUsedUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    // Users who have no summary record
    const activeUserIds = await UserAnalyticsSummary.distinct('userId');

    const [users, total] = await Promise.all([
      User.find({ _id: { $nin: activeUserIds } })
        .select('name email astroId isVip createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments({ _id: { $nin: activeUserIds } }),
    ]);

    res.json({
      success: true,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/page-stats
// Aggregate page popularity + trends
// ============================================================
const getPageStats = async (req, res, next) => {
  try {
    const days = Math.max(1, parseInt(req.query.days, 10) || 30);
    const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [topPages, pageTrend, uniqueUsers] = await Promise.all([
      // Top pages by visit count
      UserActivity.aggregate([
        { $match: { timestamp: { $gte: fromDate } } },
        { $group: { _id: '$page', count: { $sum: 1 }, uniqueUsers: { $addToSet: '$userId' } } },
        { $project: { page: '$_id', count: 1, uniqueUsers: { $size: '$uniqueUsers' }, _id: 0 } },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ]),
      // Daily trend for last N days
      UserActivity.aggregate([
        { $match: { timestamp: { $gte: fromDate } } },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
              page: '$page',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.date': 1 } },
      ]),
      UserActivity.distinct('userId', { timestamp: { $gte: fromDate } }),
    ]);

    // Drop-off page analysis
    const dropOffs = await UserAnalyticsSummary.aggregate([
      { $match: { dropOffPage: { $exists: true, $ne: null } } },
      { $group: { _id: '$dropOffPage', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        periodDays: days,
        uniqueUsersInPeriod: uniqueUsers.length,
        topPages,
        dailyTrend: pageTrend,
        topDropOffPages: dropOffs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/retention
// Retention summary (7-day, 14-day, 30-day)
// ============================================================
const getRetentionStats = async (req, res, next) => {
  try {
    const now = Date.now();
    const windows = [1, 7, 14, 30, 60, 90];

    const results = {};
    for (const days of windows) {
      const cutoff = new Date(now - days * 24 * 60 * 60 * 1000);
      const count = await UserAnalyticsSummary.countDocuments({
        lastVisitAt: { $gte: cutoff },
      });
      results[`${days}d`] = count;
    }

    const totalUsers = await User.countDocuments({});
    const activeUsers = await UserAnalyticsSummary.countDocuments({});

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        neverUsedUsers: totalUsers - activeUsers,
        activeInWindow: results,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/admin/analytics/dashboard
// Combined dashboard
// ============================================================
const getAnalyticsDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeToday,
      activeThisWeek,
      activeThisMonth,
      neverUsed,
      totalActivities,
      activitiesToday,
      totalSessions,
      sessionsToday,
    ] = await Promise.all([
      User.countDocuments({}),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: todayStart } }),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: weekAgo } }),
      UserAnalyticsSummary.countDocuments({ lastVisitAt: { $gte: monthAgo } }),
      User.countDocuments({}) - (await UserAnalyticsSummary.countDocuments({})),
      UserActivity.countDocuments({}),
      UserActivity.countDocuments({ timestamp: { $gte: todayStart } }),
      UserSession.countDocuments({}),
      UserSession.countDocuments({ startedAt: { $gte: todayStart } }),
    ]);

    // Top 5 pages last 7 days
    const topPages = await UserActivity.aggregate([
      { $match: { timestamp: { $gte: weekAgo } } },
      { $group: { _id: '$page', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          activeToday,
          activeThisWeek,
          activeThisMonth,
          neverUsed,
        },
        activities: {
          total: totalActivities,
          today: activitiesToday,
        },
        sessions: {
          total: totalSessions,
          today: sessionsToday,
        },
        topPagesLast7Days: topPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserActivity,
  getUserOverview,
  getUserSessions,
  getUserSessionDetail,
  getInactiveUsers,
  getNeverUsedUsers,
  getPageStats,
  getRetentionStats,
  getAnalyticsDashboard,
};