const express = require('express');
const {
  adminLogin,
  getAdminMe,
  changeAdminPassword,
  createAdmin,
  listAdmins,
  updateAdmin,
  deleteAdmin,
} = require('../../controllers/admin/adminAuth.controller');
const {
  protectAdmin,
  auditLogger,
} = require('../../middleware/adminAuth.middleware');

const router = express.Router();

// ── Public ──────────────────────────────────────────────
router.post('/login', adminLogin);

// ── Authenticated ───────────────────────────────────────
router.use(protectAdmin, auditLogger);

router.get('/me', getAdminMe);
router.post('/change-password', changeAdminPassword);

// Admin account management (all authenticated admins)
router.post('/create', createAdmin);
router.get('/list', listAdmins);
router.put('/:id', updateAdmin);
router.delete('/:id', deleteAdmin);

module.exports = router;