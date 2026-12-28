// const express = require('express');
// const {
//   listCards,
//   getCardById,
//   createCard,     // <-- NEW
//   updateCard,
//   deleteCard,     // <-- NEW
//   toggleCardActive,
//   resetCardToDefault,
//   listDraws,
//   getDrawById,
//   getTarotAnalytics,
//   bulkToggleCards,
// } = require('../../controllers/admin/adminTarot.controller');
// const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

// const router = express.Router();

// router.use(protectAdmin, auditLogger);

// // Analytics
// router.get('/analytics', getTarotAnalytics);

// // Bulk
// router.put('/cards/bulk-toggle', bulkToggleCards);

// // CRUD
// router.get('/cards', listCards);
// router.post('/cards', createCard);            // <-- NEW
// router.get('/cards/:id', getCardById);
// router.put('/cards/:id', updateCard);
// router.delete('/cards/:id', deleteCard);      // <-- NEW
// router.put('/cards/:id/toggle', toggleCardActive);
// router.post('/cards/:id/reset', resetCardToDefault);

// // Draws
// router.get('/draws', listDraws);
// router.get('/draws/:id', getDrawById);

// module.exports = router;

const express = require('express');
const {
  listCards, getCardById, createCard, updateCard, deleteCard,
  toggleCardActive, resetCardToDefault, bulkToggleCards,
  uploadCardImage, uploadCardBackImage, removeCardImage,
  listDraws, getDrawById, getTarotAnalytics,
} = require('../../controllers/admin/adminTarot.controller');

const { singleImage } = require('../../middleware/upload.middleware');
const { protectAdmin, auditLogger } = require('../../middleware/adminAuth.middleware');

const router = express.Router();

router.use(protectAdmin, auditLogger);

// ── Analytics ──────────────────────────────────────────────────────
router.get('/analytics', getTarotAnalytics);

// ── Bulk ───────────────────────────────────────────────────────────
router.put('/cards/bulk-toggle', bulkToggleCards);

// ── Card CRUD ──────────────────────────────────────────────────────
router.get('/cards', listCards);
router.post('/cards', createCard);
router.get('/cards/:id', getCardById);
router.put('/cards/:id', updateCard);
router.delete('/cards/:id', deleteCard);
router.put('/cards/:id/toggle', toggleCardActive);
router.post('/cards/:id/reset', resetCardToDefault);

// ── Image upload (multipart/form-data) ─────────────────────────────
router.post('/cards/:id/image', singleImage('image'), uploadCardImage);
router.post('/cards/:id/back-image', singleImage('backImage'), uploadCardBackImage);
router.delete('/cards/:id/image', removeCardImage);

// ── Draws ──────────────────────────────────────────────────────────
router.get('/draws', listDraws);
router.get('/draws/:id', getDrawById);

module.exports = router;