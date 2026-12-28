// src/routes/auth.routes.js
const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  signup,
  login,
  requestAccountDeletion,
  restoreAccount,
  googleAuth,
  completeProfile,
  logout,
  getMe,
  changePassword,
  updateFcmToken,
  removeFcmToken,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  addSavedChart,
  getSavedCharts,
  updateSavedChart,
  deleteSavedChart,
} = require('../controllers/auth.controller');
const {
  protect,
  requireCompletedProfile,
} = require('../middleware/auth.middleware');

const router = express.Router();

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many reset requests. Please try again in 15 minutes.',
  },
});

const accountRestoreLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many reactivation attempts. Please try again in 15 minutes.',
  },
});

// ── Public Routes ──────────────────────────────────────────────
router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/account/restore', accountRestoreLimiter, restoreAccount);
router.post('/forgot-password', resetLimiter, forgotPassword);
router.post('/reset-password', resetLimiter, resetPassword);

// ── Protected Routes ───────────────────────────────────────────
router.put('/complete-profile', completeProfile);
router.post('/logout', protect, logout);
router.delete('/account', protect, requestAccountDeletion);
router.get('/me', protect, getMe);
router.post('/change-password', protect, changePassword);
router.put('/fcm-token', protect, updateFcmToken);
router.delete('/fcm-token', protect, removeFcmToken);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// ⭐ Saved Charts — Removed `requireCompletedProfile` so fresh users can add family members
router
  .route('/saved-charts')
  .get(protect, getSavedCharts)
  .post(protect, addSavedChart);

router
  .route('/saved-charts/:chartId')
  .put(protect, updateSavedChart)
  .delete(protect, deleteSavedChart);

module.exports = router;