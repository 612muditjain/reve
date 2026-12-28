const express = require('express');
const { getCategoryInsight, getDailyHoroscope } = require('../controllers/categories.controller');
const { protect, requireCompletedProfile } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/horoscope/daily', protect, requireCompletedProfile, getDailyHoroscope);
router.get('/category/:categoryName', protect, requireCompletedProfile, getCategoryInsight);
router.get('/category-insights/:categoryName', protect, requireCompletedProfile, getCategoryInsight);

module.exports = router;
