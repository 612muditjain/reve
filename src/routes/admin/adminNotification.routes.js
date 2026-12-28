const express = require('express');
const rateLimit = require('express-rate-limit');
const { sendNotification } = require('../../controllers/notification.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

const sendLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many notification requests. Please try again in a minute.',
  },
});

router.use(protectAdmin, auditLogger);
router.post('/send', sendLimiter, sendNotification);

module.exports = router;
