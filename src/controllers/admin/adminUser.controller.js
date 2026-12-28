const mongoose = require('mongoose');
const User = require('../../models/User.model');
const VedicReport = require('../../models/VedicReport.model');
const Question = require('../../models/Question.model');
const DailyTarotDraw = require('../../models/DailyTarotDraw.model');
const GunMilanRecord = require('../../models/GunMilanRecord.model');
const CategoryForecast = require('../../models/CategoryForecast.model');
const PricingPlan = require('../../models/PricingPlan.model');

// ============================================================
// LIST USERS — paginated, searchable, filterable
// GET /api/v1/admin/users
// ============================================================
const listUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      gender,
      isVip,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { astroId: regex },
        { placeOfBirth: regex },
      ];
    }
    if (gender && ['male', 'female', 'other'].includes(gender)) {
      filter.gender = gender;
    }
    if (isVip !== undefined) {
      filter.isVip = isVip === 'true' || isVip === true;
    }

    // Sort
    const allowedSortFields = ['createdAt', 'name', 'email', 'lastLoginAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sort = { [sortField]: sortDirection };

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -savedCharts.kundliData') // exclude heavy fields
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1,
      },
      filters: { search, gender, isVip, sortBy, sortOrder },
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET USER DETAIL — full profile + counts
// GET /api/v1/admin/users/:id
// ============================================================
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Aggregate stats in parallel
    const [
      vedicReportsCount,
      questionsCount,
      tarotDrawsCount,
      gunMilanCount,
      categoryForecastsCount,
    ] = await Promise.all([
      VedicReport.countDocuments({ userId: id }),
      Question.countDocuments({ user: id }),
      DailyTarotDraw.countDocuments({ userId: id }),
      GunMilanRecord.countDocuments({
        $or: [{ 'person1.name': user.name }, { 'person2.name': user.name }],
      }),
      CategoryForecast.countDocuments({ dob: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '' }),
    ]);

    // Last activity
    const lastVedicReport = await VedicReport.findOne({ userId: id })
      .sort({ createdAt: -1 })
      .select('createdAt personName')
      .lean();

    const lastQuestion = await Question.findOne({ user: id })
      .sort({ createdAt: -1 })
      .select('createdAt questionText')
      .lean();

    // Saved charts (strip heavy kundliData)
    const savedCharts = (user.savedCharts || []).map((c) => ({
      _id: c._id,
      personName: c.personName,
      relation: c.relation,
      gender: c.gender,
      dateOfBirth: c.dateOfBirth,
      timeOfBirth: c.timeOfBirth,
      placeOfBirth: c.placeOfBirth,
      sunSign: c.sunSign,
      moonSign: c.moonSign,
      risingSign: c.risingSign,
      createdAt: c.createdAt,
    }));

    res.json({
      success: true,
      data: {
        ...user,
        savedCharts,
        stats: {
          vedicReportsCount,
          questionsCount,
          tarotDrawsCount,
          gunMilanCount,
          categoryForecastsCount,
          savedChartsCount: savedCharts.length,
        },
        lastActivity: {
          lastVedicReportAt: lastVedicReport?.createdAt || null,
          lastVedicReportName: lastVedicReport?.personName || null,
          lastQuestionAt: lastQuestion?.createdAt || null,
          lastQuestionText: lastQuestion?.questionText || null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE USER — admin can edit any field
// PUT /api/v1/admin/users/:id
// ============================================================
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Allowed fields for admin edit
    const allowedFields = [
      'name', 'email', 'gender', 'phone',
      'dateOfBirth', 'timeOfBirth', 'placeOfBirth',
      'latitude', 'longitude',
      'astroId', 'isVip', 'currentPlan',
      'kundliQuota', 'vedicReportQuota', 'kundliUsed', 'vedicReportsUsed',
      'sunSign', 'moonSign', 'risingSign',
    ];

    const changes = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        changes[field] = req.body[field];
        user[field] = req.body[field];
      }
    }

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    await user.save();

    if (req.audit) {
      await req.audit('user.update', 'user', user._id, {
        changedFields: Object.keys(changes),
        changes,
      });
    }

    const updated = await User.findById(id).select('-password -savedCharts.kundliData').lean();

    res.json({
      success: true,
      message: 'User updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// TOGGLE VIP STATUS
// PUT /api/v1/admin/users/:id/vip
// ============================================================
const toggleVipStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isVip = !user.isVip;
    await user.save();

    if (req.audit) {
      await req.audit('user.toggle_vip', 'user', user._id, { isVip: user.isVip });
    }

    res.json({
      success: true,
      message: `User VIP status ${user.isVip ? 'enabled' : 'disabled'}`,
      data: { _id: user._id, isVip: user.isVip },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE USER — with cascade cleanup
// DELETE /api/v1/admin/users/:id
// ============================================================
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    // Prevent admin from deleting themselves (if admin somehow = user)
    if (req.admin && String(req.admin._id) === String(id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const snapshot = { email: user.email, name: user.name, astroId: user.astroId };

    // Cascade delete related records
    const cascadeResults = await Promise.allSettled([
      VedicReport.deleteMany({ userId: id }),
      Question.deleteMany({ user: id }),
      DailyTarotDraw.deleteMany({ userId: id }),
    ]);

    await User.findByIdAndDelete(id);

    if (req.audit) {
      await req.audit('user.delete', 'user', id, {
        snapshot,
        cascade: cascadeResults.map((r) => ({
          status: r.status,
          deletedCount: r.value?.deletedCount || 0,
        })),
      });
    }

    res.json({
      success: true,
      message: 'User and all related records deleted',
      data: {
        deletedUser: snapshot,
        cascadeDeleted: {
          vedicReports: cascadeResults[0].value?.deletedCount || 0,
          questions: cascadeResults[1].value?.deletedCount || 0,
          tarotDraws: cascadeResults[2].value?.deletedCount || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET USER'S SAVED CHARTS (detailed view)
// GET /api/v1/admin/users/:id/saved-charts
// ============================================================
const getUserSavedCharts = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('name savedCharts');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({
      success: true,
      userName: user.name,
      count: user.savedCharts?.length || 0,
      data: user.savedCharts || [],
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET USER'S VEDIC REPORTS
// GET /api/v1/admin/users/:id/vedic-reports
// ============================================================
const getUserVedicReports = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      VedicReport.find({ userId: id })
        .select('-fullReportData') // exclude huge report payload
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      VedicReport.countDocuments({ userId: id }),
    ]);

    res.json({
      success: true,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET USER'S QUESTIONS
// GET /api/v1/admin/users/:id/questions
// ============================================================
const getUserQuestions = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      Question.find({ user: id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Question.countDocuments({ user: id }),
    ]);

    res.json({
      success: true,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// EXPORT USERS — CSV
// GET /api/v1/admin/users/export/csv
// ============================================================
const exportUsersCsv = async (req, res, next) => {
  try {
    const { gender, isVip } = req.query;
    const filter = {};
    if (gender) filter.gender = gender;
    if (isVip !== undefined) filter.isVip = isVip === 'true';

    const users = await User.find(filter)
      .select('name email gender phone astroId dateOfBirth timeOfBirth placeOfBirth latitude longitude isVip sunSign moonSign risingSign createdAt')
      .sort({ createdAt: -1 })
      .lean();

    if (req.audit) {
      await req.audit('user.export', 'user', null, {
        format: 'csv',
        count: users.length,
        filters: { gender, isVip },
      });
    }

    const headers = [
      'Name', 'Email', 'Gender', 'Phone', 'AstroId',
      'DateOfBirth', 'TimeOfBirth', 'PlaceOfBirth',
      'Latitude', 'Longitude', 'IsVIP',
      'SunSign', 'MoonSign', 'RisingSign', 'RegisteredAt',
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val).replace(/"/g, '""');
      return /[",\n\r]/.test(str) ? `"${str}"` : str;
    };

    const rows = users.map((u) => [
      u.name,
      u.email,
      u.gender,
      u.phone,
      u.astroId,
      u.dateOfBirth ? new Date(u.dateOfBirth).toISOString().split('T')[0] : '',
      u.timeOfBirth,
      u.placeOfBirth,
      u.latitude,
      u.longitude,
      u.isVip ? 'Yes' : 'No',
      u.sunSign,
      u.moonSign,
      u.risingSign,
      u.createdAt ? new Date(u.createdAt).toISOString() : '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

    const filename = `users-export-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csvContent); // BOM for Excel compatibility
  } catch (error) {
    next(error);
  }
};

// ============================================================
// USER STATS — dashboard summary
// GET /api/v1/admin/users/stats
// ============================================================
const getUserStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      total,
      vipCount,
      maleCount,
      femaleCount,
      otherGenderCount,
      todayCount,
      weekCount,
      monthCount,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isVip: true }),
      User.countDocuments({ gender: 'male' }),
      User.countDocuments({ gender: 'female' }),
      User.countDocuments({ gender: 'other' }),
      User.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments({ createdAt: { $gte: startOfWeek } }),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
    ]);

    // Signups per day for last 30 days
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const signupTrend = await User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top places (top 10)
    const topPlaces = await User.aggregate([
      { $match: { placeOfBirth: { $exists: true, $ne: '' } } },
      { $group: { _id: '$placeOfBirth', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Top moon signs
    const topMoonSigns = await User.aggregate([
      { $match: { moonSign: { $exists: true, $ne: '' } } },
      { $group: { _id: '$moonSign', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: {
        totals: {
          totalUsers: total,
          vipUsers: vipCount,
          freeUsers: total - vipCount,
          maleUsers: maleCount,
          femaleUsers: femaleCount,
          otherGenderUsers: otherGenderCount,
        },
        growth: {
          todaySignups: todayCount,
          lastWeekSignups: weekCount,
          thisMonthSignups: monthCount,
        },
        signupTrendLast30Days: signupTrend,
        topPlaces,
        topMoonSigns,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPGRADE / OVERRIDE USER PLAN (Admin)
// POST /api/v1/admin/users/:id/upgrade-plan
// Body: { planKey, addKundliQuota, addVedicQuota }
// ============================================================
const upgradePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { planKey, addKundliQuota, addVedicQuota } = req.body;

    if (!planKey || typeof planKey !== 'string') {
      return res.status(400).json({ success: false, message: 'planKey is required.' });
    }

    const VALID_PLANS = ['free', 'basic', 'silver', 'gold', 'platinum'];
    const normalizedKey = planKey.trim().toLowerCase();
    if (!VALID_PLANS.includes(normalizedKey)) {
      return res.status(400).json({
        success: false,
        message: `Invalid planKey. Must be one of: ${VALID_PLANS.join(', ')}.`,
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Fetch plan details to get correct default quotas
    const plan = await PricingPlan.findOne({ key: normalizedKey, isActive: true }).lean();

    // Determine quota increments
    // If addKundliQuota/addVedicQuota are given, use them; else use plan defaults
    const kundliInc = Number.isFinite(Number(addKundliQuota))
      ? Number(addKundliQuota)
      : (plan ? plan.kundliQuota : 0);
    const vedicInc = Number.isFinite(Number(addVedicQuota))
      ? Number(addVedicQuota)
      : (plan ? plan.vedicReportQuota : 0);

    const isVip = normalizedKey !== 'free';

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          currentPlan: normalizedKey,
          isVip,
        },
        $inc: {
          kundliQuota: kundliInc,
          vedicReportQuota: vedicInc,
        },
      },
      { new: true }
    );

    return res.json({
      success: true,
      message: `User plan upgraded to '${normalizedKey}' successfully.`,
      data: {
        userId: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        currentPlan: updatedUser.currentPlan,
        isVip: updatedUser.isVip,
        kundliQuota: updatedUser.kundliQuota,
        vedicReportQuota: updatedUser.vedicReportQuota,
        kundliUsed: updatedUser.kundliUsed,
        vedicReportsUsed: updatedUser.vedicReportsUsed,
        kundliRemaining: Math.max(0, updatedUser.kundliQuota - updatedUser.kundliUsed),
        vedicRemaining: Math.max(0, updatedUser.vedicReportQuota - updatedUser.vedicReportsUsed),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  getUserById,
  updateUser,
  toggleVipStatus,
  deleteUser,
  getUserSavedCharts,
  getUserVedicReports,
  getUserQuestions,
  exportUsersCsv,
  getUserStats,
  upgradePlan,
};