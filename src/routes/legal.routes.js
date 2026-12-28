const express = require('express');
const {
  listPublishedLegalDocuments,
  getPublishedLegalDocument,
} = require('../controllers/legal.controller');

const router = express.Router();

router.get('/', listPublishedLegalDocuments);
router.get('/:type', getPublishedLegalDocument);

module.exports = router;
