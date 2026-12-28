const express = require('express');
const {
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
} = require('../../controllers/admin/adminUser.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

// All routes require admin auth + audit logging
router.use(protectAdmin, auditLogger);

// Stats & export first — must come BEFORE /:id to avoid conflicts
router.get('/stats', getUserStats);
router.get('/export/csv', exportUsersCsv);

// List & detail
router.get('/', listUsers);
router.get('/:id', getUserById);

// Nested resources
router.get('/:id/saved-charts', getUserSavedCharts);
router.get('/:id/vedic-reports', getUserVedicReports);
router.get('/:id/questions', getUserQuestions);

// Mutations
router.put('/:id', updateUser);
router.put('/:id/vip', toggleVipStatus);
router.post('/:id/upgrade-plan', upgradePlan);
router.delete('/:id', deleteUser);

module.exports = router;