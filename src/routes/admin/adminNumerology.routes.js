const express = require('express');
const {
  listTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  toggleTemplateActive,
  getOverview,
  getStats,
} = require('../../controllers/admin/adminNumerology.controller');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// Stats & Overview — must come before /:id
router.get('/stats', getStats);
router.get('/overview', getOverview);

// List by type
router.get('/:type', listTemplates);

// Single template CRUD
router.get('/template/:id', getTemplateById);
router.post('/:type', createTemplate);                       // Create
router.put('/template/:id', updateTemplate);                 // Update
router.put('/template/:id/toggle', toggleTemplateActive);    // Toggle
router.delete('/template/:id', deleteTemplate);              // Delete

module.exports = router;