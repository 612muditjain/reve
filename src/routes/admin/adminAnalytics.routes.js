const express = require('express');
const {
  getUserActivity,
  getUserOverview,
  getUserSessions,
  getUserSessionDetail,
  getInactiveUsers,
  getNeverUsedUsers,
  getPageStats,
  getRetentionStats,
  getAnalyticsDashboard,
} = require('../../controllers/admin/adminAnalytics.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// Legacy activity/session analytics are paused; keep handlers for future use.
// router.get('/dashboard', getAnalyticsDashboard);
// router.get('/page-stats', getPageStats);
// router.get('/retention', getRetentionStats);
// router.get('/inactive-users', getInactiveUsers);
// router.get('/never-used-users', getNeverUsedUsers);

// router.get('/user/:userId/activity', getUserActivity);
// router.get('/user/:userId/overview', getUserOverview);
// router.get('/user/:userId/sessions', getUserSessions);
// router.get('/user/:userId/session/:sessionId', getUserSessionDetail);

module.exports = router;