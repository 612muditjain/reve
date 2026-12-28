const express = require('express');
/*
const {
  trackActivity,
  endSession,
  trackActivityBatch,
} = require('../controllers/activity.controller');
const { protect } = require('../middleware/auth.middleware');
*/

const router = express.Router();

// Tracking is paused; keep the handlers above for future re-enablement.
// router.post('/track', protect, trackActivity);
// router.post('/session-end', protect, endSession);
// router.post('/batch', protect, trackActivityBatch);

module.exports = router;