const express = require('express');
const { getNumerology, getDailyNumerology } = require('../controllers/numerology.controller');
const { protect, requireCompletedProfile } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/daily', protect, requireCompletedProfile, getDailyNumerology);
router.get('/calculate', protect, requireCompletedProfile, getDailyNumerology);
router.post('/calculate', protect, requireCompletedProfile, getNumerology);

module.exports = router;
