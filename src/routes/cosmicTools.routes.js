'use strict';

const express = require('express');
const {
  getLiveHoraAndChoghadiya,
  getShubhMuhurat,
  getBabyNames,
  getVastuDirections,
  analyzeFaceReading,
  getMoleology,
  getGocharAndSadeSati,
  getRetrogradeAndEclipse,
  getDishaShool,
  getPanchakAndBhadra,
  getPrashnaKundli,
  getGemstoneRudraksha,
  getVratUpvas,
  getIshtaDevta,
  getTimingHeatmap,
  analyzeSignatureReading,
  getDailyLuckyCard,
  getMuhuratDirections,
  getMantras,
  getEbooks,
  getEbookById,
  getMusicTracks,
} = require('../controllers/cosmicTools.controller');

const router = express.Router();

router.get('/live-hora', getLiveHoraAndChoghadiya);
router.get('/muhurat', getShubhMuhurat);
router.get('/muhurat-directions', getMuhuratDirections);
router.get('/mantras', getMantras);
router.get('/ebooks', getEbooks);
router.get('/ebooks/:bookId', getEbookById);
router.get('/music-tracks', getMusicTracks);
router.get('/baby-names', getBabyNames);
router.get('/vastu-directions', getVastuDirections);
router.post('/face-reading', analyzeFaceReading);
router.get('/moleology', getMoleology);

// Phase 1 Dynamic Cosmic Tools
router.get('/gochar', getGocharAndSadeSati);
router.get('/retrograde-eclipse', getRetrogradeAndEclipse);
router.get('/disha-shool', getDishaShool);
router.get('/panchak-bhadra', getPanchakAndBhadra);

// Phase 2 Dynamic Cosmic Tools
router.post('/prashna-kundli', getPrashnaKundli);
router.get('/gemstone-rudraksha', getGemstoneRudraksha);
router.get('/vrat-upvas', getVratUpvas);
router.get('/ishta-devta', getIshtaDevta);
router.get('/timing-heatmap', getTimingHeatmap);

// Phase 3 Dynamic Cosmic Tools
router.post('/signature-scan', analyzeSignatureReading);
router.get('/daily-lucky-card', getDailyLuckyCard);

module.exports = router;
