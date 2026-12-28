const {
  getActiveDeck,
  getTodayDateString,
  buildCardPayload,
  pickThreeCardsForUser,
  synthesizeCombinedReading,
} = require('../services/tarot.service');

const POSITION_TITLES = [
  'Mind & Emotion (मन और भावना)',
  'Action & Intent (कर्म और संकल्प)',
  'Destiny & Outcome (भाग्य और परिणाम)',
];

// ────────────────────────────────────────────────────────────────────
// GET /api/v1/tarot/draw-three (Stateless, Token-Free)
// ────────────────────────────────────────────────────────────────────
const getDailyThree = async (req, res, next) => {
  try {
    const timezone = req.query?.timezone || 'Asia/Kolkata';
    const date = getTodayDateString(req.query?.date, timezone);
    const seedKey = req.query?.deviceId || req.query?.name || 'guest';

    // If client asks for immediate full spread via ?revealAll=true
    if (req.query?.revealAll === 'true') {
      const category = req.query?.category || 'general';
      const picks = await pickThreeCardsForUser(seedKey, date);
      const allCards = picks.map((pk) => {
        const payload = buildCardPayload(pk.card, pk.orientation, category, pk.position);
        payload.positionTitle = POSITION_TITLES[pk.position];
        return payload;
      });
      const combinedReading = synthesizeCombinedReading(allCards, {}, category);

      return res.json({
        success: true,
        hasDrawn: true,
        date,
        category,
        revealedCount: 3,
        revealedPositions: [0, 1, 2],
        cards: allCards,
        combinedReading,
      });
    }

    return res.json({
      success: true,
      hasDrawn: false,
      date,
      totalCards: 3,
      revealedCount: 0,
      revealedPositions: [],
      hiddenPositions: [0, 1, 2],
      slots: [
        { slotIndex: 0, positionTitle: POSITION_TITLES[0] },
        { slotIndex: 1, positionTitle: POSITION_TITLES[1] },
        { slotIndex: 2, positionTitle: POSITION_TITLES[2] },
      ],
      message: 'तीन कार्ड तैयार हैं। किसी भी कार्ड को खोलें।',
    });
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────────
// POST /api/v1/tarot/draw-three (Stateless, Token-Free)
// Body: { position: 0|1|2, revealedPositions?: number[], timezone?, date?, category?, deviceId?, name? }
// ────────────────────────────────────────────────────────────────────
const drawThreeCard = async (req, res, next) => {
  try {
    const timezone = req.body?.timezone || 'Asia/Kolkata';
    const date = getTodayDateString(req.body?.date, timezone);
    const category = req.body?.category || 'general';
    const seedKey = req.body?.deviceId || req.body?.name || 'guest';

    const position = Number.isInteger(req.body?.position) ? req.body.position : -1;
    if (position < 0 || position > 2) {
      return res.status(400).json({
        success: false,
        message: 'position must be 0, 1, or 2',
      });
    }

    const clientRevealed = Array.isArray(req.body?.revealedPositions)
      ? req.body.revealedPositions.filter((p) => Number.isInteger(p) && p >= 0 && p <= 2)
      : [];

    const picks = await pickThreeCardsForUser(seedKey, date);
    const newRevealedPositions = Array.from(new Set([...clientRevealed, position])).sort((a, b) => a - b);

    const p = picks[position];
    const newCard = buildCardPayload(p.card, p.orientation, category, p.position);
    newCard.positionTitle = POSITION_TITLES[p.position];

    const remainingCount = 3 - newRevealedPositions.length;

    if (remainingCount > 0) {
      const hiddenPositions = [0, 1, 2].filter((pp) => !newRevealedPositions.includes(pp));
      return res.json({
        success: true,
        hasDrawn: false,
        date,
        revealedCount: newRevealedPositions.length,
        card: newCard,
        revealedPositions: newRevealedPositions,
        hiddenPositions,
        remainingCount,
        message: `कार्ड ${position + 1} प्रकट हुआ। ${remainingCount} कार्ड बाकी हैं।`,
      });
    }

    const allCards = picks.map((pk) => {
      const payload = buildCardPayload(pk.card, pk.orientation, category, pk.position);
      payload.positionTitle = POSITION_TITLES[pk.position];
      return payload;
    });

    const combinedReading = synthesizeCombinedReading(allCards, {}, category);

    return res.status(201).json({
      success: true,
      hasDrawn: true,
      date,
      category,
      revealedCount: 3,
      revealedPositions: [0, 1, 2],
      card: newCard,
      cards: allCards,
      combinedReading,
      message: 'आपके तीनों कार्ड प्रकट हुए! 🎴',
    });
  } catch (error) {
    next(error);
  }
};

// ────────────────────────────────────────────────────────────────────
// GET /api/v1/tarot/history (Stateless — empty)
// ────────────────────────────────────────────────────────────────────
const getHistory = async (req, res) => {
  res.json({
    success: true,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    data: [],
  });
};

// ────────────────────────────────────────────────────────────────────
// DELETE /api/v1/tarot/history/:id (Stateless)
// ────────────────────────────────────────────────────────────────────
const deleteHistoryEntry = async (req, res) => {
  return res.json({
    success: true,
    message: 'Reading deleted',
  });
};

module.exports = {
  getDailyThree,
  drawThreeCard,
  getHistory,
  deleteHistoryEntry,
};
