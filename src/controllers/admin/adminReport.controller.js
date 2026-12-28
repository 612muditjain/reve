const mongoose = require('mongoose');
const VedicReport = require('../../models/VedicReport.model');
const Report = require('../../models/Report.model');
const User = require('../../models/User.model');
const ReportDownloadRecord = require('../../models/ReportDownloadRecord.model');
const { calculateCompleteAdvancedAstrology } = require('../../services/advancedAstrology.service');

// ============================================================
// HELPERS
// ============================================================

/**
 * Normalize fullReportData so it ALWAYS has an `advancedModules` wrapper.
 * Handles 3 shapes found in the wild:
 *   (A) { advancedModules: {...}, ... }         → merge top-level into wrapper
 *   (B) { "1_avakahadaChakra": ..., ... }       → wrap entire object
 *   (C) null / undefined                        → leave as-is
 */
const normalizeFullReportData = (report) => {
  if (!report || !report.fullReportData) return report;
  const f = report.fullReportData;

  if (f.advancedModules && typeof f.advancedModules === 'object') {
    report.fullReportData = {
      ...f,
      ...f.advancedModules,
      advancedModules: f.advancedModules,
    };
  } else {
    report.fullReportData = { ...f, advancedModules: f };
  }
  return report;
};

/**
 * Convert Mongo ObjectId / Extended JSON `{$oid}` → string.
 * Safe to call on any value.
 */
const toIdString = (v) => {
  if (v == null) return null;
  if (typeof v === 'string') return v;
  if (typeof v === 'object') {
    if (typeof v.$oid === 'string') return v.$oid;
    if (typeof v.toString === 'function') {
      const s = v.toString();
      if (s && s !== '[object Object]') return s;
    }
  }
  return null;
};

// ============================================================
// LIST VEDIC REPORTS — paginated, searchable, filterable
// GET /api/v1/admin/reports/vedic
// ============================================================
const listVedicReports = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      userId,
      gender,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { personName: regex },
        { placeOfBirth: regex },
        { dateOfBirth: regex },
      ];
    }
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      filter.userId = userId;
    }
    if (gender && ['male', 'female', 'other'].includes(gender.toLowerCase())) {
      filter.gender = gender.toLowerCase();
    }

    const allowedSortFields = ['createdAt', 'updatedAt', 'personName', 'dateOfBirth'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const [reports, total] = await Promise.all([
      VedicReport.find(filter)
        .select('-fullReportData') // exclude heavy payload from list
        .populate('userId', 'name email astroId') // ⬅️ CRITICAL: populate owner
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      VedicReport.countDocuments(filter),
    ]);

    // Ensure _id is always a plain string (defensive against Extended JSON)
    const data = reports.map((r) => ({
      ...r,
      _id: toIdString(r._id) || r._id,
    }));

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
      filters: { search, userId, gender, sortBy, sortOrder },
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET VEDIC REPORT BY ID — full detail (with heavy payload)
// GET /api/v1/admin/reports/vedic/:id
// ============================================================
const getVedicReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    let report = await VedicReport.findById(id).lean();
    if (!report) {
      return res.status(404).json({ success: false, message: 'Vedic report not found' });
    }

    // Enrich with user info
    let userInfo = null;
    if (report.userId) {
      userInfo = await User.findById(report.userId)
        .select('name email astroId isVip gender')
        .lean();
    }

    // Normalize fullReportData shape for the viewer
    report = normalizeFullReportData(report);

    // Defensive: ensure _id is a string
    report._id = toIdString(report._id) || report._id;

    res.json({
      success: true,
      data: {
        ...report,
        userInfo,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET VEDIC REPORT SUMMARY — without heavy fullReportData
// GET /api/v1/admin/reports/vedic/:id/summary
// ============================================================
const getVedicReportSummary = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const report = await VedicReport.findById(id)
      .select('-fullReportData')
      .lean();
    if (!report) {
      return res.status(404).json({ success: false, message: 'Vedic report not found' });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GENERATE VEDIC REPORT — calculate fresh
// POST /api/v1/admin/reports/vedic/generate
// ============================================================
const generateVedicReport = async (req, res, next) => {
  try {
    const {
      personName,
      gender,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      latitude,
      longitude,
      userId,
    } = req.body;

    if (!personName || !dateOfBirth || !timeOfBirth || !placeOfBirth) {
      return res.status(400).json({
        success: false,
        message: 'Required: personName, dateOfBirth, timeOfBirth, placeOfBirth',
      });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude required',
      });
    }

    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid userId' });
    }

    const fullReportData = calculateCompleteAdvancedAstrology({
      personName,
      gender: gender || 'male',
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      latitude: lat,
      longitude: lng,
    });

    const report = await VedicReport.create({
      userId: userId || undefined,
      personName,
      gender: gender || 'male',
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      latitude: lat,
      longitude: lng,
      fullReportData,
    });

    if (req.audit) {
      await req.audit('report.generate_vedic', 'vedic_report', report._id, {
        personName,
        dateOfBirth,
        userId: userId || null,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Vedic report generated successfully',
      data: {
        _id: report._id,
        personName: report.personName,
        dateOfBirth: report.dateOfBirth,
        timeOfBirth: report.timeOfBirth,
        placeOfBirth: report.placeOfBirth,
        userId: report.userId,
        createdAt: report.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE VEDIC REPORT — edit metadata only
// PUT /api/v1/admin/reports/vedic/:id
// ============================================================
const updateVedicReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const report = await VedicReport.findById(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Vedic report not found' });
    }

    const allowedFields = [
      'personName',
      'gender',
      'dateOfBirth',
      'timeOfBirth',
      'placeOfBirth',
      'latitude',
      'longitude',
      'userId',
    ];

    const changes = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        changes[field] = req.body[field];
        report[field] = req.body[field];
      }
    }

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update. Use /regenerate to recalculate report data.',
      });
    }

    await report.save();

    if (req.audit) {
      await req.audit('report.update_vedic', 'vedic_report', report._id, {
        changedFields: Object.keys(changes),
        changes,
      });
    }

    res.json({
      success: true,
      message: 'Report metadata updated. Use /regenerate to recalculate astrological data.',
      data: {
        _id: report._id,
        personName: report.personName,
        dateOfBirth: report.dateOfBirth,
        timeOfBirth: report.timeOfBirth,
        placeOfBirth: report.placeOfBirth,
        updatedAt: report.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// REGENERATE VEDIC REPORT
// POST /api/v1/admin/reports/vedic/:id/regenerate
// ============================================================
const regenerateVedicReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const report = await VedicReport.findById(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Vedic report not found' });
    }

    const fullReportData = calculateCompleteAdvancedAstrology({
      personName: report.personName,
      gender: report.gender,
      dateOfBirth: report.dateOfBirth,
      timeOfBirth: report.timeOfBirth,
      placeOfBirth: report.placeOfBirth,
      latitude: report.latitude,
      longitude: report.longitude,
    });

    report.fullReportData = fullReportData;
    await report.save();

    if (req.audit) {
      await req.audit('report.regenerate_vedic', 'vedic_report', report._id, {
        personName: report.personName,
      });
    }

    res.json({
      success: true,
      message: 'Report regenerated with fresh astrological data',
      data: {
        _id: report._id,
        personName: report.personName,
        updatedAt: report.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE VEDIC REPORT
// DELETE /api/v1/admin/reports/vedic/:id
// ============================================================
const deleteVedicReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const report = await VedicReport.findById(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Vedic report not found' });
    }

    const snapshot = {
      personName: report.personName,
      dateOfBirth: report.dateOfBirth,
      userId: report.userId,
    };

    await VedicReport.findByIdAndDelete(id);

    if (req.audit) {
      await req.audit('report.delete_vedic', 'vedic_report', id, { snapshot });
    }

    res.json({
      success: true,
      message: 'Vedic report deleted',
      data: { deletedReport: snapshot },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// BULK DELETE VEDIC REPORTS
// POST /api/v1/admin/reports/vedic/bulk-delete
// ============================================================
const bulkDeleteVedicReports = async (req, res, next) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'ids array required' });
    }

    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid report IDs' });
    }

    const result = await VedicReport.deleteMany({ _id: { $in: validIds } });

    if (req.audit) {
      await req.audit('report.bulk_delete_vedic', 'vedic_report', null, {
        requested: ids.length,
        valid: validIds.length,
        deleted: result.deletedCount,
      });
    }

    res.json({
      success: true,
      message: `${result.deletedCount} report(s) deleted`,
      data: {
        requested: ids.length,
        valid: validIds.length,
        deleted: result.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// REPORT STATS — dashboard
// GET /api/v1/admin/reports/stats
// ============================================================
const getReportStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalVedicReports, todayCount, weekCount, monthCount, totalGenericReports] =
      await Promise.all([
        VedicReport.countDocuments({}),
        VedicReport.countDocuments({ createdAt: { $gte: startOfToday } }),
        VedicReport.countDocuments({ createdAt: { $gte: startOfWeek } }),
        VedicReport.countDocuments({ createdAt: { $gte: startOfMonth } }),
        Report.countDocuments({}),
      ]);

    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dailyTrend = await VedicReport.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const topUsers = await VedicReport.aggregate([
      { $match: { userId: { $exists: true, $ne: null } } },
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

    const genderDist = await VedicReport.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        totals: {
          vedicReports: totalVedicReports,
          genericReports: totalGenericReports,
          totalReports: totalVedicReports + totalGenericReports,
        },
        growth: { todayCount, lastWeekCount: weekCount, thisMonthCount: monthCount },
        dailyTrendLast30Days: dailyTrend,
        topUsersByReportCount: topUsers,
        genderDistribution: genderDist,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GENERIC REPORT MANAGEMENT
// ============================================================

const listGenericReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', category } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { summary: regex }];
    }
    if (
      category &&
      ['Kundli', 'Career', 'Love', 'Palmistry', 'Numerology'].includes(category)
    ) {
      filter.category = category;
    }

    const [reports, total] = await Promise.all([
      Report.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Report.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      filters: { search, category },
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

const createGenericReport = async (req, res, next) => {
  try {
    const { title, category, summary, pdfUrl, isVerified, details } = req.body;

    if (!title || !summary) {
      return res.status(400).json({
        success: false,
        message: 'Required: title, summary',
      });
    }

    const report = await Report.create({
      title,
      category: category || 'Kundli',
      summary,
      pdfUrl: pdfUrl || '',
      isVerified: isVerified !== undefined ? isVerified : true,
      details: details || {},
    });

    if (req.audit) {
      await req.audit('report.create_generic', 'generic_report', report._id, {
        title,
        category,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Report created',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

const getGenericReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }
    const report = await Report.findById(id).lean();
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

const updateGenericReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const allowedFields = ['title', 'category', 'summary', 'pdfUrl', 'isVerified', 'details'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    const report = await Report.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    if (req.audit) {
      await req.audit('report.update_generic', 'generic_report', report._id, {
        changedFields: Object.keys(updates),
      });
    }

    res.json({ success: true, message: 'Report updated', data: report });
  } catch (error) {
    next(error);
  }
};

const deleteGenericReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }

    const report = await Report.findByIdAndDelete(id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    if (req.audit) {
      await req.audit('report.delete_generic', 'generic_report', id, {
        title: report.title,
      });
    }

    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// LIST DOWNLOAD RECORDS
// GET /api/v1/admin/reports/downloads
// ============================================================
const listDownloadRecords = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, reportType, userId, search = '' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (reportType && ['kundli', 'vedic'].includes(reportType)) {
      filter.reportType = reportType;
    }
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      filter.userId = userId;
    }
    if (search && search.trim()) {
      filter.personName = new RegExp(search.trim(), 'i');
    }

    const [records, total] = await Promise.all([
      ReportDownloadRecord.find(filter)
        .populate('userId', 'name email astroId currentPlan isVip')
        .sort({ downloadedAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ReportDownloadRecord.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      count: records.length,
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listVedicReports,
  getVedicReportById,
  getVedicReportSummary,
  generateVedicReport,
  updateVedicReport,
  regenerateVedicReport,
  deleteVedicReport,
  bulkDeleteVedicReports,
  getReportStats,
  listDownloadRecords,
  listGenericReports,
  createGenericReport,
  getGenericReportById,
  updateGenericReport,
  deleteGenericReport,
};