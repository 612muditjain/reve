const crypto = require('crypto');
const TarotShuffle = require('../models/TarotShuffle.model');
const { getActiveDeck } = require('./tarot.service');

const SECRET = process.env.JWT_SECRET || 'yumantra_super_secret_cosmic_key_2026';
const SHUFFLE_TTL_MS = 15 * 60 * 1000;
const VISIBLE_SLOTS = 22;
const CARDS_TO_PICK = 3;

// ─── Token helpers ────────────────────────────────────────────────
function signToken({ userId, date, shuffleId, cardId, slotIndex }) {
  const payload = `${userId}|${date}|${shuffleId}|${cardId}|${slotIndex}`;
  const hmac = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${slotIndex}.${cardId}.${hmac.slice(0, 32)}`;
}

function verifyToken(token, { userId, date, shuffleId }) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [slotStr, cardStr, sig] = parts;
  const slotIndex = parseInt(slotStr, 10);
  const cardId = parseInt(cardStr, 10);
  if (!Number.isInteger(slotIndex) || !Number.isInteger(cardId)) return null;

  const expected = crypto
    .createHmac('sha256', SECRET)
    .update(`${userId}|${date}|${shuffleId}|${cardId}|${slotIndex}`)
    .digest('hex')
    .slice(0, 32);

  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  return { slotIndex, cardId };
}

function secureRandom() {
  return crypto.randomInt(0, 1_000_000) / 1_000_000;
}

// ─── Create shuffle ──────────────────────────────────────────────
async function createShuffle(userId, date, category = 'general') {
  const deck = await getActiveDeck();
  if (!deck || deck.length < VISIBLE_SLOTS) {
    throw new Error('Deck too small to build shuffle');
  }

  const shuffleId = crypto.randomBytes(16).toString('hex');

  const shuffled = deck.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(secureRandom() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const slots = shuffled.slice(0, VISIBLE_SLOTS).map((card, slotIndex) => ({
    slotIndex,
    cardId: card.id,
    token: signToken({ userId, date, shuffleId, cardId: card.id, slotIndex }),
  }));

  const expiresAt = new Date(Date.now() + SHUFFLE_TTL_MS);

  const shuffleDoc = await TarotShuffle.create({
    shuffleId,
    userId,
    date,
    category,
    slots,
    expiresAt,
  });

  return {
    shuffleId: shuffleDoc.shuffleId,
    expiresAt: shuffleDoc.expiresAt,
    expiresInMs: SHUFFLE_TTL_MS,
    cardsToPick: CARDS_TO_PICK,
    visibleSlots: VISIBLE_SLOTS,
    slots: shuffleDoc.slots.map((s) => ({
      slotIndex: s.slotIndex,
      token: s.token,
    })),
  };
}

// ─── Resolve selection ───────────────────────────────────────────
async function resolveSelection(userId, date, shuffleId, tokens) {
  if (!shuffleId || typeof shuffleId !== 'string') {
    throw Object.assign(new Error('shuffleId is required'), { statusCode: 400 });
  }
  if (!Array.isArray(tokens) || tokens.length !== CARDS_TO_PICK) {
    throw Object.assign(
      new Error(`You must pick exactly ${CARDS_TO_PICK} cards`),
      { statusCode: 400 }
    );
  }

  // Query by shuffleId + userId (no date — avoids timezone mismatch)
  const shuffleDoc = await TarotShuffle.findOne({
    shuffleId,
    userId,
  }).lean();

  if (!shuffleDoc) {
    throw Object.assign(
      new Error('Shuffle not found or expired. Please shuffle again.'),
      { statusCode: 400 }
    );
  }

  if (new Date(shuffleDoc.expiresAt) < new Date()) {
    throw Object.assign(
      new Error('Shuffle expired. Please shuffle again.'),
      { statusCode: 400 }
    );
  }

  const validTokens = new Map(
    shuffleDoc.slots.map((s) => [
      s.token,
      { slotIndex: s.slotIndex, cardId: s.cardId },
    ])
  );

  const seenSlots = new Set();
  const seenCards = new Set();
  const resolved = [];

  for (const token of tokens) {
    const slotData = validTokens.get(token);
    if (!slotData) {
      throw Object.assign(
        new Error('Invalid or expired card selection. Please shuffle again.'),
        { statusCode: 400 }
      );
    }

    // Use shuffle's stored date for HMAC verification (not request date)
    const decoded = verifyToken(token, {
      userId,
      date: shuffleDoc.date,
      shuffleId,
    });

    if (
      !decoded ||
      decoded.slotIndex !== slotData.slotIndex ||
      decoded.cardId !== slotData.cardId
    ) {
      throw Object.assign(new Error('Tampered card selection detected'), {
        statusCode: 400,
      });
    }

    if (seenSlots.has(decoded.slotIndex)) {
      throw Object.assign(new Error('Duplicate slot selected'), {
        statusCode: 400,
      });
    }
    if (seenCards.has(decoded.cardId)) {
      throw Object.assign(new Error('Duplicate card selected'), {
        statusCode: 400,
      });
    }

    seenSlots.add(decoded.slotIndex);
    seenCards.add(decoded.cardId);
    resolved.push({ slotIndex: decoded.slotIndex, cardId: decoded.cardId });
  }

  const deck = await getActiveDeck();
  const cardById = new Map(deck.map((c) => [c.id, c]));

  return resolved.map((r) => {
    const card = cardById.get(r.cardId);
    if (!card) {
      throw Object.assign(new Error('Selected card no longer available'), {
        statusCode: 400,
      });
    }
    return { slotIndex: r.slotIndex, card };
  });
}

async function consumeShuffle(shuffleId) {
  await TarotShuffle.deleteOne({ shuffleId });
}

async function cleanupUserShuffles(userId, date) {
  await TarotShuffle.deleteMany({
    userId,
    date,
    expiresAt: { $lt: new Date() },
  });
}

module.exports = {
  VISIBLE_SLOTS,
  CARDS_TO_PICK,
  SHUFFLE_TTL_MS,
  createShuffle,
  resolveSelection,
  consumeShuffle,
  cleanupUserShuffles,
};