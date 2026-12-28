const express = require('express');
const router = express.Router();
const { scanPalm } = require('../controllers/palmistry.controller');

// Token-free Gemini Palmistry Scan
router.post('/scan', scanPalm);

module.exports = router;
