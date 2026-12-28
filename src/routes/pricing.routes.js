const express = require('express');
const {
  getPlans,
  getPlanByKey,
  createOrder,
  verifyOrderPayment,
  handleCashfreeWebhook,
  getMyOrders,
  getMySubscription,
  getMyUsage,
} = require('../controllers/pricing.controller');
const { protect, optionalProtect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/cashfree/webhook', handleCashfreeWebhook);

// Public — no auth needed
router.get('/plans', optionalProtect, getPlans);
router.get('/plans/:key', optionalProtect, getPlanByKey);

// Authenticated
router.post('/purchase', protect, createOrder);
router.post('/orders/:orderId/verify', protect, verifyOrderPayment);
router.get('/my-orders', protect, getMyOrders);
router.get('/my-subscription', protect, getMySubscription);
router.get('/my-usage', protect, getMyUsage);

module.exports = router;