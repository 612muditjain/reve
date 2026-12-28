// src/routes/astrology.routes.js
const express = require('express');
const { getKundli, getMyKundli, getDailyHoroscope, getDivisionalCharts } = require('../controllers/astrology.controller');
const { matchMake } = require('../controllers/matchmaker.controller');
const {
  getFullVedicReport,
  getMyFullVedicReport,
  downloadMyFullVedicReportPDF,
  downloadKundliPDF,
  downloadMyKundliPDF,
  downloadSavedChartPDF,
  downloadSavedChartFullReportPDF, // ⭐ Naya import
  getAvakahadaChakra,
  getNavamshaChart,
  getDashaReport,
  getAshtakvargaReport,
  getDoshaReports,
  getJaiminiReport,
  getMySavedVedicReports,
  getSavedVedicReportById,
  deleteSavedVedicReportById,
} = require('../controllers/advancedAstrology.controller');
const {
  protect,
  optionalProtect,
  requireCompletedProfile,
} = require('../middleware/auth.middleware');
const { scanPalm } = require('../controllers/palmistry.controller');

const router = express.Router();

router.post('/palm-reading', optionalProtect, scanPalm);

const { getCategoryInsight } = require('../controllers/categories.controller');

// Basic Kundli & Horoscope
router.get('/kundli', optionalProtect, requireCompletedProfile, getKundli);
router.post('/kundli', optionalProtect, requireCompletedProfile, getKundli);
router.get('/my-kundli', protect, requireCompletedProfile, getMyKundli);
router.get('/divisional-charts', protect, requireCompletedProfile, getDivisionalCharts);
router.post('/divisional-charts', protect, requireCompletedProfile, getDivisionalCharts);
router.post('/gun-milan', protect, requireCompletedProfile, matchMake);
router.post('/matchmaking', protect, requireCompletedProfile, matchMake);
router.get('/horoscope/daily', protect, requireCompletedProfile, getDailyHoroscope);
router.get('/category/:categoryName', protect, requireCompletedProfile, getCategoryInsight);
router.get('/category-insights/:categoryName', protect, requireCompletedProfile, getCategoryInsight);

// Comprehensive 25-Module Advanced Vedic Astrology Endpoints
router.get('/full-report', optionalProtect, requireCompletedProfile, getFullVedicReport);
router.post('/full-report', optionalProtect, requireCompletedProfile, getFullVedicReport);
router.get('/my-full-report', protect, requireCompletedProfile, getMyFullVedicReport);

// ⭐ PDF Download Endpoints (Quota Enforced)
router.get('/kundli/download-pdf', protect, requireCompletedProfile, downloadKundliPDF);
router.get('/my-kundli/download-pdf', protect, requireCompletedProfile, downloadMyKundliPDF);
router.get('/my-full-report/download-pdf', protect, requireCompletedProfile, downloadMyFullVedicReportPDF);

// ⭐ Saved Charts PDF Endpoints
router.get('/saved-charts/:chartId/download-pdf', protect, requireCompletedProfile, downloadSavedChartPDF);
router.get('/saved-charts/:chartId/full-report/download-pdf', protect, requireCompletedProfile, downloadSavedChartFullReportPDF); // ⭐ Naya route

router.post('/avakahada-chakra', protect, requireCompletedProfile, getAvakahadaChakra);
router.post('/navamsha-chart', protect, requireCompletedProfile, getNavamshaChart);
router.post('/dasha-report', protect, requireCompletedProfile, getDashaReport);
router.post('/ashtakvarga-report', protect, requireCompletedProfile, getAshtakvargaReport);
router.post('/dosha-reports', protect, requireCompletedProfile, getDoshaReports);
router.post('/jaimini-report', protect, requireCompletedProfile, getJaiminiReport);

// Saved 25-Module Vedic Reports MongoDB Management
router.get('/saved-reports', protect, requireCompletedProfile, getMySavedVedicReports);
router.get('/saved-reports/:id', protect, requireCompletedProfile, getSavedVedicReportById);
router.delete('/saved-reports/:id', protect, requireCompletedProfile, deleteSavedVedicReportById);

module.exports = router;