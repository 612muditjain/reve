'use strict';

const express = require('express');
const {
  getLiveHoraAndChoghadiya,
  getShubhMuhurat,
  getBabyNames,
  getVastuDirections,
  interpretDream,
  analyzeFaceReading,
  getMoleology,
} = require('../controllers/cosmicTools.controller');

const router = express.Router();

router.get('/live-hora', getLiveHoraAndChoghadiya);
router.get('/muhurat', getShubhMuhurat);
router.get('/baby-names', getBabyNames);
router.get('/vastu-directions', getVastuDirections);
router.post('/dream', interpretDream);
router.post('/face-reading', analyzeFaceReading);
router.get('/moleology', getMoleology);

module.exports = router;
