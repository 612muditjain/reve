const express = require('express');
const {
  listLegalDocuments,
  createLegalDocument,
  updateLegalDocument,
  deleteLegalDocument,
} = require('../../controllers/legal.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);
router.get('/', listLegalDocuments);
router.post('/', createLegalDocument);
router.put('/:type', updateLegalDocument);
router.delete('/:type', deleteLegalDocument);

module.exports = router;
