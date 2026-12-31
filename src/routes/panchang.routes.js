'use strict';

const express = require('express');
const {
  getPanchang,
  getDayPanchang,
  getMonthlyCalendarController,
  getSankrantisController,
  getFestivalsController,
  getHolidaysController,
} = require('../controllers/panchang.controller');
const { optionalProtect } = require('../middleware/auth.middleware');

const router = express.Router();

// ⭐ NAYA PUBLIC ROUTE: Bina authentication ke Panchang data dega
router.get('/public/today', getPanchang);

// Existing routes (with optional protection)
router.get('/today', optionalProtect, getPanchang);
router.get('/day', optionalProtect, getDayPanchang);
router.get('/calendar', optionalProtect, getMonthlyCalendarController);
router.get('/sankranti', optionalProtect, getSankrantisController);
router.get('/festivals', optionalProtect, getFestivalsController);
router.get('/holidays', optionalProtect, getHolidaysController);

module.exports = router;