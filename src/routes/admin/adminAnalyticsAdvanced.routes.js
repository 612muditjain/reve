const express = require('express');
const {
  getMasterDashboard,
  getUserFlow,
  getCohorts,
  getPageAnalytics,
  exportAnalytics,
  triggerSnapshot,
} = require('../../controllers/admin/adminAnalyticsAdvanced.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// Master dashboard — single-call everything
router.get('/master-dashboard', getMasterDashboard);

// User activity/session analytics are paused; keep routes for future use.
// router.get('/user-flow', getUserFlow);

// Retention cohorts
router.get('/cohorts', getCohorts);

// router.get('/page/:pageName', getPageAnalytics);

// Export
router.get('/export', exportAnalytics);

// Manual snapshot trigger
router.post('/compute-snapshot', triggerSnapshot);

module.exports = router;