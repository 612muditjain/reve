const express = require('express');
const {
  listPlans,
  getPlanById,
  createPlan,
  updatePlan,
  togglePlanActive,
  reorderPlans,
  deletePlan,
  listOrders,
  getOrderById,
  updateOrderStatus,
  getRevenueDashboard,
} = require('../../controllers/admin/adminPricing.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// Revenue dashboard
router.get('/revenue', getRevenueDashboard);

// Plans
router.get('/plans', listPlans);
router.post('/plans', createPlan);
router.put('/plans/reorder', reorderPlans);
router.get('/plans/:id', getPlanById);
router.put('/plans/:id', updatePlan);
router.put('/plans/:id/toggle', togglePlanActive);
router.delete('/plans/:id', deletePlan);

// Orders
router.get('/orders', listOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router;