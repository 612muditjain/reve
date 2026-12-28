const express = require('express');
const {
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
} = require('../../controllers/admin/adminReport.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

// All routes require admin auth + audit logging
router.use(protectAdmin, auditLogger);

// Permanent Download History & Quota Audit
router.get('/downloads', listDownloadRecords);

// ============================================================
// STATS — must come first
// ============================================================
router.get('/stats', getReportStats);

// ============================================================
// GENERIC REPORTS (legacy Report model)
// ============================================================
router.get('/generic', listGenericReports);
router.post('/generic', createGenericReport);
router.get('/generic/:id', getGenericReportById);
router.put('/generic/:id', updateGenericReport);
router.delete('/generic/:id', deleteGenericReport);

// ============================================================
// VEDIC REPORTS
// ============================================================

// Bulk delete — must come BEFORE /:id routes
router.post('/vedic/bulk-delete', bulkDeleteVedicReports);

// Generate
router.post('/vedic/generate', generateVedicReport);

// List & detail
router.get('/vedic', listVedicReports);
router.get('/vedic/:id', getVedicReportById);
router.get('/vedic/:id/summary', getVedicReportSummary);

// Mutations
router.put('/vedic/:id', updateVedicReport);
router.post('/vedic/:id/regenerate', regenerateVedicReport);
router.delete('/vedic/:id', deleteVedicReport);

module.exports = router;