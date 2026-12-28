// const express = require('express');
// const {
//   getDailyThreeCards,
//   getDailyTarotStatus,
//   drawDailyTarot,
// } = require('../controllers/tarot.controller');
// const { protect, requireCompletedProfile } = require('../middleware/auth.middleware');

// const router = express.Router();

// // ── Main 3-card spread (GET = preview/status, POST = save) ─────────
// router.get('/daily-three', protect, requireCompletedProfile, getDailyThreeCards);
// router.post('/daily-three', protect, requireCompletedProfile, getDailyThreeCards);

// // ── Legacy single-card endpoints (keep if needed) ─────────────────
// router.get('/daily-status', protect, requireCompletedProfile, getDailyTarotStatus);
// router.post('/draw-daily', protect, requireCompletedProfile, drawDailyTarot);

// module.exports = router;

// const express = require('express');
// const {
//   getHiddenDeck,
//   reshuffleDeck,
//   drawManualSelection,
//   getHistory,
//   deleteHistoryEntry,
// } = require('../controllers/tarot.controller');

// const { protect } = require('../middleware/auth.middleware');

// const router = express.Router();

// // ── Step 1: Load deck / today's saved reading ─────────────────────
// router.get('/deck', protect, getHiddenDeck);

// // ── Step 2: Re-shuffle the deck ───────────────────────────────────
// router.post('/shuffle', protect, reshuffleDeck);

// // ── Step 3: Reveal + save selected cards ──────────────────────────
// router.post('/draw-manual', protect, drawManualSelection);

// // ── History ───────────────────────────────────────────────────────
// router.get('/history', protect, getHistory);
// router.delete('/history/:id', protect, deleteHistoryEntry);

// module.exports = router;

const express = require('express');
const {
  getDailyThree,
  drawThreeCard,
  getHistory,
  deleteHistoryEntry,
} = require('../controllers/tarot.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// ── Main 3-card spread ────────────────────────────────────────────
// GET  → hidden slots (or saved / partial progress)
// POST → reveal next card (0→1→2 sequential); position 2 saves
router.get('/draw-three', protect, getDailyThree);
router.post('/draw-three', protect, drawThreeCard);

// ── History ───────────────────────────────────────────────────────
router.get('/history', protect, getHistory);
router.delete('/history/:id', protect, deleteHistoryEntry);

module.exports = router;