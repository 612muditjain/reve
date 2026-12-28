const express = require('express');
const { askQuestion, getMyQuestions } = require('../controllers/questions.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/ask', protect, askQuestion);
router.get('/my-questions', protect, getMyQuestions);

module.exports = router;
