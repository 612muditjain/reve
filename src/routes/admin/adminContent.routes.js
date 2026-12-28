const express = require('express');
const {
  getContentSchema, // <-- Imported
  listContent,
  getContentById,
  getContentByKey,
  createContent,
  updateContent,
  toggleContentActive,
  getContentHistory,
  deleteContent,
  bulkUpdateContent,
  getContentStats,
} = require('../../controllers/admin/adminContent.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// Stats & Schema — must be before /:id
router.get('/stats', getContentStats);
router.get('/schema/:category', getContentSchema); // <-- New Route

// Lookup by key
router.get('/by-key/:key', getContentByKey);

// Bulk update — before /:id
router.put('/bulk-update', bulkUpdateContent);

// CRUD
router.get('/', listContent);
router.post('/', createContent);
router.get('/:id', getContentById);
router.put('/:id', updateContent);
router.put('/:id/toggle-active', toggleContentActive);
router.get('/:id/history', getContentHistory);
router.delete('/:id', deleteContent);

module.exports = router;