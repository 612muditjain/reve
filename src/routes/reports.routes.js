const express = require('express');
const { getReportsList, getReportById } = require('../controllers/reports.controller');
const { protect, requireCompletedProfile } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', protect, requireCompletedProfile, getReportsList);
router.get('/:id', protect, requireCompletedProfile, getReportById);

module.exports = router;
