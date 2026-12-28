const User = require('../models/User.model');
const ReportDownloadRecord = require('../models/ReportDownloadRecord.model');

/**
 * Get normalized quota values for a user.
 */
function getNormalizedQuotas(user) {
  const currentPlan = user.currentPlan || 'free';
  // Free users have 5 kundli quota, 0 vedic quota by default
  const defaultKundliQuota = currentPlan === 'free' ? 5 : 5;
  const defaultVedicQuota = 0;

  const kundliQuota = Number.isFinite(user.kundliQuota) ? user.kundliQuota : defaultKundliQuota;
  const kundliUsed = Number.isFinite(user.kundliUsed) ? user.kundliUsed : 0;
  const vedicReportQuota = Number.isFinite(user.vedicReportQuota) ? user.vedicReportQuota : defaultVedicQuota;
  const vedicReportsUsed = Number.isFinite(user.vedicReportsUsed) ? user.vedicReportsUsed : 0;

  return {
    currentPlan,
    isVip: Boolean(user.isVip),
    kundli: {
      total: kundliQuota,
      used: kundliUsed,
      remaining: Math.max(0, kundliQuota - kundliUsed),
      hasQuota: kundliUsed < kundliQuota,
    },
    vedic: {
      total: vedicReportQuota,
      used: vedicReportsUsed,
      remaining: Math.max(0, vedicReportQuota - vedicReportsUsed),
      hasQuota: vedicReportsUsed < vedicReportQuota,
    },
  };
}

/**
 * Check and consume a Kundli quota credit, then create a permanent ReportDownloadRecord.
 * Throws an error with statusCode 403 if quota is exceeded.
 */
async function checkAndConsumeKundliQuota({
  userId,
  personName,
  dateOfBirth,
  timeOfBirth,
  placeOfBirth,
  gender = 'male',
  source = 'pdf_download',
  chartId = null,
  savedReportId = null,
  ipAddress = null,
}) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  const quotaInfo = getNormalizedQuotas(user);

  if (!quotaInfo.kundli.hasQuota) {
    const error = new Error(
      `Kundli report quota exceeded (${quotaInfo.kundli.used}/${quotaInfo.kundli.total} used on ${quotaInfo.currentPlan.toUpperCase()} plan). Please upgrade your plan to generate or download more Kundli reports.`
    );
    error.statusCode = 403;
    error.code = 'KUNDLI_QUOTA_EXCEEDED';
    error.quota = quotaInfo;
    throw error;
  }

  // Atomically increment kundliUsed
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $inc: { kundliUsed: 1 },
      $setOnInsert: { kundliQuota: 5 },
    },
    { new: true }
  );

  // Create permanent immutable record
  const record = await ReportDownloadRecord.create({
    userId,
    reportType: 'kundli',
    personName: personName || user.name || 'User',
    dateOfBirth: dateOfBirth || (user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : ''),
    timeOfBirth: timeOfBirth || user.timeOfBirth || '',
    placeOfBirth: placeOfBirth || user.placeOfBirth || '',
    gender: gender || user.gender || 'male',
    planAtDownload: user.currentPlan || 'free',
    source,
    chartId: chartId ? String(chartId) : undefined,
    savedReportId: savedReportId || undefined,
    ipAddress,
    downloadedAt: new Date(),
  });

  return {
    record,
    quota: getNormalizedQuotas(updatedUser),
  };
}

/**
 * Check and consume a Vedic Report quota credit, then create a permanent ReportDownloadRecord.
 * Throws an error with statusCode 403 if quota is exceeded or free user.
 */
async function checkAndConsumeVedicQuota({
  userId,
  personName,
  dateOfBirth,
  timeOfBirth,
  placeOfBirth,
  gender = 'male',
  source = 'pdf_download',
  chartId = null,
  savedReportId = null,
  ipAddress = null,
}) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  const quotaInfo = getNormalizedQuotas(user);

  if (quotaInfo.vedic.total <= 0) {
    const error = new Error(
      `Full Vedic Astrology reports are only available on paid plans (Basic ₹99, Silver ₹199, Gold ₹499, Platinum ₹999). Your current plan is ${quotaInfo.currentPlan.toUpperCase()}. Please upgrade to access Full Vedic Reports.`
    );
    error.statusCode = 403;
    error.code = 'VEDIC_REPORT_UPGRADE_REQUIRED';
    error.quota = quotaInfo;
    throw error;
  }

  if (!quotaInfo.vedic.hasQuota) {
    const error = new Error(
      `Vedic report quota exhausted (${quotaInfo.vedic.used}/${quotaInfo.vedic.total} used on ${quotaInfo.currentPlan.toUpperCase()} plan). Please upgrade your plan for additional Vedic reports.`
    );
    error.statusCode = 403;
    error.code = 'VEDIC_QUOTA_EXCEEDED';
    error.quota = quotaInfo;
    throw error;
  }

  // Atomically increment vedicReportsUsed
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $inc: { vedicReportsUsed: 1 } },
    { new: true }
  );

  // Create permanent immutable record
  const record = await ReportDownloadRecord.create({
    userId,
    reportType: 'vedic',
    personName: personName || user.name || 'User',
    dateOfBirth: dateOfBirth || (user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : ''),
    timeOfBirth: timeOfBirth || user.timeOfBirth || '',
    placeOfBirth: placeOfBirth || user.placeOfBirth || '',
    gender: gender || user.gender || 'male',
    planAtDownload: user.currentPlan || 'free',
    source,
    chartId: chartId ? String(chartId) : undefined,
    savedReportId: savedReportId || undefined,
    ipAddress,
    downloadedAt: new Date(),
  });

  return {
    record,
    quota: getNormalizedQuotas(updatedUser),
  };
}

/**
 * When a user deletes a saved chart or saved vedic report:
 * Mark the permanent download record with isOriginalDeleted = true.
 * NOTE: WE NEVER REDUCE kundliUsed OR vedicReportsUsed COUNTERS!
 * This guarantees users cannot bypass quota by deleting reports.
 */
async function markRecordDeleted({ userId, chartId, savedReportId }) {
  const query = { userId };
  if (chartId) query.chartId = String(chartId);
  if (savedReportId) query.savedReportId = savedReportId;

  const result = await ReportDownloadRecord.updateMany(query, {
    $set: {
      isOriginalDeleted: true,
      originalDeletedAt: new Date(),
    },
  });

  return result;
}

module.exports = {
  getNormalizedQuotas,
  checkAndConsumeKundliQuota,
  checkAndConsumeVedicQuota,
  markRecordDeleted,
};
