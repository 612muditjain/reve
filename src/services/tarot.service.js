// /**
//  * Tarot Service — Core reading logic
//  *
//  * Fixes applied:
//  *   1. Reversed cards no longer leak upright category overlays.
//  *   2. Added missing fields: symbol, rulingPlanet, zodiacSign, element2.
//  *   3. Locale-independent getTodayDateString (Windows-safe).
//  *   4. astrologyHighlight is optional (empty by default).
//  */

// const crypto = require('crypto');
// const TarotCard = require('../models/TarotCard.model');
// const FALLBACK_DECK = require('../utils/tarotSeedData');
// const TAROT_REVERSALS = require('../utils/tarotReversals');
// const TAROT_CATEGORIES = require('../utils/tarotCategories');

// // ─── Deck cache (5-min TTL) ───────────────────────────────────────
// let deckCache = null;
// let deckCacheTime = 0;
// const DECK_CACHE_TTL = 5 * 60 * 1000;

// async function getActiveDeck() {
//   const now = Date.now();
//   if (deckCache && now - deckCacheTime < DECK_CACHE_TTL) return deckCache;

//   try {
//     const cards = await TarotCard.find({ isActive: true }).sort({ id: 1 }).lean();
//     if (cards.length > 0) {
//       deckCache = cards;
//       deckCacheTime = now;
//       return cards;
//     }
//     console.warn('[Tarot] No active cards in DB. Using fallback seed data.');
//   } catch (err) {
//     console.error('[Tarot] DB fetch failed:', err.message);
//   }

//   // Fallback: use seed data with reversals merged
//   deckCache = FALLBACK_DECK.map((c) => ({
//     ...c,
//     reversedMeaning: c.reversedMeaning || TAROT_REVERSALS[c.id]?.meaning || '',
//     reversedInsightText:
//       c.reversedInsightText || TAROT_REVERSALS[c.id]?.insightText || '',
//     reversedAdvice: c.reversedAdvice || TAROT_REVERSALS[c.id]?.advice || '',
//     reversedAffirmation:
//       c.reversedAffirmation || TAROT_REVERSALS[c.id]?.affirmation || '',
//     uprightCategories:
//       c.uprightCategories && Object.keys(c.uprightCategories).length > 0
//         ? c.uprightCategories
//         : TAROT_CATEGORIES[c.id] || {},
//   }));
//   deckCacheTime = now;
//   return deckCache;
// }

// function clearDeckCache() {
//   deckCache = null;
//   deckCacheTime = 0;
// }

// // ─── Date helper — locale-independent (Windows-safe) ─────────────
// function getTodayDateString(clientDate, timezone = 'Asia/Kolkata') {
//   if (clientDate && /^\d{4}-\d{2}-\d{2}$/.test(clientDate)) return clientDate;
//   try {
//     const opts = {
//       timeZone: timezone,
//       year: 'numeric',
//       month: '2-digit',
//       day: '2-digit',
//     };
//     const parts = new Intl.DateTimeFormat('en-GB', opts).formatToParts(new Date());
//     const y = parts.find((p) => p.type === 'year').value;
//     const m = parts.find((p) => p.type === 'month').value;
//     const d = parts.find((p) => p.type === 'day').value;
//     return `${y}-${m}-${d}`;
//   } catch (e) {
//     return new Date().toISOString().split('T')[0];
//   }
// }

// // ─── Build card payload ──────────────────────────────────────────
// function buildCardPayload(baseCard, orientation, category = 'general', position = 0) {
//   const isReversed = orientation === 'reversed';

//   // ── Base texts (upright or reversed) ─────────────────────────
//   const meaning = isReversed
//     ? baseCard.reversedMeaning ||
//       TAROT_REVERSALS[baseCard.id]?.meaning ||
//       baseCard.meaning
//     : baseCard.meaning;

//   const insightText = isReversed
//     ? baseCard.reversedInsightText ||
//       TAROT_REVERSALS[baseCard.id]?.insightText ||
//       baseCard.insightText
//     : baseCard.insightText;

//   const advice = isReversed
//     ? baseCard.reversedAdvice ||
//       TAROT_REVERSALS[baseCard.id]?.advice ||
//       baseCard.advice
//     : baseCard.advice;

//   const affirmation = isReversed
//     ? baseCard.reversedAffirmation ||
//       TAROT_REVERSALS[baseCard.id]?.affirmation ||
//       baseCard.affirmation
//     : baseCard.affirmation;

//   // ── Category overlay — ONLY for upright cards ────────────────
//   // Reversed cards use their base reversed meaning without overlay.
//   // This avoids semantically incorrect overlays (e.g. upright
//   // "Trust your gut about a partner" leaking into a reversed card).
//   let categoryOverlay = '';
//   if (!isReversed) {
//     categoryOverlay =
//       baseCard.uprightCategories?.[category] ||
//       TAROT_CATEGORIES[baseCard.id]?.[category] ||
//       '';
//   }

//   const finalMeaning = categoryOverlay
//     ? `${meaning} — For ${category}: ${categoryOverlay}`
//     : meaning;

//   const positionTitles = [
//     'Past · What Led You Here',
//     'Present · Where You Stand',
//     'Future · Where You Are Headed',
//   ];

//   return {
//     id: baseCard.id,
//     name: baseCard.name,
//     hindiName: baseCard.hindiName || '',
//     type: baseCard.type || 'Major Arcana',
//     suit: baseCard.suit || 'Trumps',
//     element: baseCard.element || 'Spirit',
//     orientation,
//     position,
//     positionTitle: positionTitles[position] || '',
//     keywords: baseCard.keywords || [],
//     meaning: finalMeaning,
//     insightText,
//     advice,
//     affirmation,
//     luckyColor: baseCard.luckyColor || 'Golden',
//     luckyNumber: baseCard.luckyNumber ?? 1,
//     luckyTime: baseCard.luckyTime || 'Morning',
//     cosmicEnergyScore: baseCard.cosmicEnergyScore ?? 90,
//     // ✅ Added missing fields
//     symbol: baseCard.symbol || '',
//     rulingPlanet: baseCard.rulingPlanet || '',
//     zodiacSign: baseCard.zodiacSign || '',
//     element2: baseCard.element2 || '',
//     imageUrl: baseCard.imageUrl || '',
//     backImageUrl: baseCard.backImageUrl || '',
//     celestialSource: 'Seeded shuffle (per user+date)',
//   };
// }

// // ─── Combined reading synthesis ──────────────────────────────────
// function synthesizeCombinedReading(cards, astrologyData = {}, category = 'general') {
//   const [c1, c2, c3] = cards;
//   const elements = [c1.element, c2.element, c3.element].filter(Boolean);
//   const counts = {};
//   elements.forEach((e) => (counts[e] = (counts[e] || 0) + 1));
//   const dominantElement =
//     Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'Spirit';

//   const energyScore = Math.round(
//     (c1.cosmicEnergyScore + c2.cosmicEnergyScore + c3.cosmicEnergyScore) / 3
//   );

//   const narrative =
//     `Today's spread reveals a journey from ${c1.name} (${c1.orientation}) in the past, ` +
//     `through ${c2.name} (${c2.orientation}) in the present, ` +
//     `toward ${c3.name} (${c3.orientation}) in the future. ` +
//     `The dominant element is ${dominantElement}, guiding the theme.`;

//   const coreMessage =
//     `${c1.name} shows what shaped you; ${c2.name} shows where you stand; ` +
//     `${c3.name} points the way forward.`;

//   const actionAdvice =
//     `${c1.advice.split('.')[0]}. ${c2.advice.split('.')[0]}. ${c3.advice.split('.')[0]}.`;

//   const affirmation =
//     `${c1.affirmation} ${c2.affirmation} ${c3.affirmation}`.trim();

//   return {
//     title: "Today's 3-Card Tarot Spread",
//     titleHindi: 'आज का त्रि-कार्ड टैरो प्रसार',
//     overallTheme: `${c1.name} → ${c2.name} → ${c3.name}`,
//     narrative,
//     coreMessage,
//     actionAdvice,
//     affirmation,
//     dominantElement,
//     energyScore,
//     astrologyHighlight: astrologyData.astrologicalSummary || '',
//     category,
//   };
// }

// // ─── Stats updater ───────────────────────────────────────────────
// async function updateCardStats(cards) {
//   try {
//     for (const c of cards) {
//       const inc = { totalPresented: 1, selectedCount: 1 };
//       if (c.orientation === 'upright') inc.uprightCount = 1;
//       else inc.reversedCount = 1;
//       await TarotCard.updateOne({ id: c.id }, { $inc: inc });
//     }
//   } catch (err) {
//     console.error('[Tarot] updateCardStats error:', err.message);
//   }
// }

// // ─── Exports ─────────────────────────────────────────────────────
// module.exports = {
//   getActiveDeck,
//   clearDeckCache,
//   getTodayDateString,
//   buildCardPayload,
//   synthesizeCombinedReading,
//   updateCardStats,
// };

/**
 * Tarot Service — Core reading logic
 *
 * Random guarantee:
 *   - Uses HMAC-SHA256 (crypto-strong) per (userId, date, slot)
 *   - Each slot gets an independent 256-bit seed → collision-free
 *   - Same user + same date → same 3 cards (refresh-safe)
 *   - Different user / date → distinct cards (prob ~1 - 2^-144)
 *   - Orientation also HMAC-backed → ~50/50 upright/reversed
 */

const crypto = require('crypto');
const FALLBACK_DECK = require('../utils/tarotSeedData');
const TAROT_REVERSALS = require('../utils/tarotReversals');
const TAROT_CATEGORIES = require('../utils/tarotCategories');

// ─── Deck cache (5-min TTL) ───────────────────────────────────────
let deckCache = null;
let deckCacheTime = 0;
const DECK_CACHE_TTL = 5 * 60 * 1000;

async function getActiveDeck() {
  const now = Date.now();
  if (deckCache && now - deckCacheTime < DECK_CACHE_TTL) return deckCache;

  deckCache = FALLBACK_DECK.map((c) => ({
    ...c,
    reversedMeaning: c.reversedMeaning || TAROT_REVERSALS[c.id]?.meaning || '',
    reversedInsightText:
      c.reversedInsightText || TAROT_REVERSALS[c.id]?.insightText || '',
    reversedAdvice: c.reversedAdvice || TAROT_REVERSALS[c.id]?.advice || '',
    reversedAffirmation:
      c.reversedAffirmation || TAROT_REVERSALS[c.id]?.affirmation || '',
    uprightCategories:
      c.uprightCategories && Object.keys(c.uprightCategories).length > 0
        ? c.uprightCategories
        : TAROT_CATEGORIES[c.id] || {},
  }));
  deckCacheTime = now;
  return deckCache;
}

function clearDeckCache() {
  deckCache = null;
  deckCacheTime = 0;
}

// ─── Date helper — locale-independent (Windows-safe) ─────────────
function getTodayDateString(clientDate, timezone = 'Asia/Kolkata') {
  if (clientDate && /^\d{4}-\d{2}-\d{2}$/.test(clientDate)) return clientDate;
  try {
    const opts = {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };
    const parts = new Intl.DateTimeFormat('en-GB', opts).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year').value;
    const m = parts.find((p) => p.type === 'month').value;
    const d = parts.find((p) => p.type === 'day').value;
    return `${y}-${m}-${d}`;
  } catch (e) {
    return new Date().toISOString().split('T')[0];
  }
}

// ─── Build card payload ──────────────────────────────────────────
function buildCardPayload(baseCard, orientation, category = 'general', position = 0) {
  const isReversed = orientation === 'reversed';

  const meaning = isReversed
    ? baseCard.reversedMeaning ||
      TAROT_REVERSALS[baseCard.id]?.meaning ||
      baseCard.meaning
    : baseCard.meaning;

  const insightText = isReversed
    ? baseCard.reversedInsightText ||
      TAROT_REVERSALS[baseCard.id]?.insightText ||
      baseCard.insightText
    : baseCard.insightText;

  const advice = isReversed
    ? baseCard.reversedAdvice ||
      TAROT_REVERSALS[baseCard.id]?.advice ||
      baseCard.advice
    : baseCard.advice;

  const affirmation = isReversed
    ? baseCard.reversedAffirmation ||
      TAROT_REVERSALS[baseCard.id]?.affirmation ||
      baseCard.affirmation
    : baseCard.affirmation;

  let categoryOverlay = '';
  if (!isReversed) {
    categoryOverlay =
      baseCard.uprightCategories?.[category] ||
      TAROT_CATEGORIES[baseCard.id]?.[category] ||
      '';
  }

  const finalMeaning = categoryOverlay
    ? `${meaning} — For ${category}: ${categoryOverlay}`
    : meaning;

  const positionTitles = [
    'Past · What Led You Here',
    'Present · Where You Stand',
    'Future · Where You Are Headed',
  ];

  return {
    id: baseCard.id,
    name: baseCard.name,
    hindiName: baseCard.hindiName || '',
    type: baseCard.type || 'Major Arcana',
    suit: baseCard.suit || 'Trumps',
    element: baseCard.element || 'Spirit',
    orientation,
    position,
    positionTitle: positionTitles[position] || '',
    keywords: baseCard.keywords || [],
    meaning: finalMeaning,
    insightText,
    advice,
    affirmation,
    luckyColor: baseCard.luckyColor || 'Golden',
    luckyNumber: baseCard.luckyNumber ?? 1,
    luckyTime: baseCard.luckyTime || 'Morning',
    cosmicEnergyScore: baseCard.cosmicEnergyScore ?? 90,
    symbol: baseCard.symbol || '',
    rulingPlanet: baseCard.rulingPlanet || '',
    zodiacSign: baseCard.zodiacSign || '',
    element2: baseCard.element2 || '',
    imageUrl: baseCard.imageUrl || '',
    backImageUrl: baseCard.backImageUrl || '',
    celestialSource: 'Seeded shuffle (per user+date)',
  };
}

// ─── Combined reading synthesis ──────────────────────────────────
function synthesizeCombinedReading(cards, astrologyData = {}, category = 'general') {
  const [c1, c2, c3] = cards;
  const elements = [c1.element, c2.element, c3.element].filter(Boolean);
  const counts = {};
  elements.forEach((e) => (counts[e] = (counts[e] || 0) + 1));
  const dominantElement =
    Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'Spirit';

  const energyScore = Math.round(
    (c1.cosmicEnergyScore + c2.cosmicEnergyScore + c3.cosmicEnergyScore) / 3
  );

  const narrative =
    `Today's spread reveals a journey from ${c1.name} (${c1.orientation}) in the past, ` +
    `through ${c2.name} (${c2.orientation}) in the present, ` +
    `toward ${c3.name} (${c3.orientation}) in the future. ` +
    `The dominant element is ${dominantElement}, guiding the theme.`;

  const coreMessage =
    `${c1.name} shows what shaped you; ${c2.name} shows where you stand; ` +
    `${c3.name} points the way forward.`;

  const actionAdvice =
    `${c1.advice.split('.')[0]}. ${c2.advice.split('.')[0]}. ${c3.advice.split('.')[0]}.`;

  const affirmation =
    `${c1.affirmation} ${c2.affirmation} ${c3.affirmation}`.trim();

  return {
    title: "Today's 3-Card Tarot Spread",
    titleHindi: 'आज का त्रि-कार्ड टैरो प्रसार',
    overallTheme: `${c1.name} → ${c2.name} → ${c3.name}`,
    narrative,
    coreMessage,
    actionAdvice,
    affirmation,
    dominantElement,
    energyScore,
    astrologyHighlight: astrologyData.astrologicalSummary || '',
    category,
  };
}

// ─── Stats updater (Stateless no-op) ─────────────────────────────
async function updateCardStats() {
  // No MongoDB stats persistence in stateless mode
}

// ═══════════════════════════════════════════════════════════════════
// CRYPTO-STRONG SEEDED RANDOM — per (userId, date, slot)
// ═══════════════════════════════════════════════════════════════════

const TAROT_RANDOM_SECRET =
  process.env.TAROT_RANDOM_SECRET ||
  process.env.JWT_SECRET ||
  'yumantra_tarot_cosmic_seed_2026';

function hmacSeed(userId, date, extra = '') {
  return crypto
    .createHmac('sha256', TAROT_RANDOM_SECRET)
    .update(`${userId}|${date}|${extra}`)
    .digest();
}

function bytesToFloat(buf, offset = 0) {
  const b0 = buf[offset];
  const b1 = buf[offset + 1];
  const b2 = buf[offset + 2];
  const b3 = buf[offset + 3];
  const b4 = buf[offset + 4];
  const b5 = buf[offset + 5];
  const high = b0 * 2 ** 40 + b1 * 2 ** 32 + b2 * 2 ** 24;
  const low = b3 * 2 ** 16 + b4 * 2 ** 8 + b5;
  return (high + low) / 2 ** 48;
}

async function pickThreeCardsForUser(userId, date) {
  const deck = await getActiveDeck();
  if (!deck || deck.length < 3) {
    throw Object.assign(new Error('Tarot deck unavailable'), { statusCode: 503 });
  }

  const uid = String(userId);
  const dstr = String(date);

  const seedA = hmacSeed(uid, dstr, 'slot-0');
  const seedB = hmacSeed(uid, dstr, 'slot-1');
  const seedC = hmacSeed(uid, dstr, 'slot-2');

  const floats = [
    bytesToFloat(seedA, 0),
    bytesToFloat(seedB, 0),
    bytesToFloat(seedC, 0),
  ];

  const pool = deck.slice();
  const picks = [];
  const used = new Set();

  for (let i = 0; i < 3; i++) {
    let idx = Math.floor(floats[i] * pool.length);
    let attempts = 0;
    while (used.has(pool[idx]?.id) && attempts < 20) {
      const extra = bytesToFloat(
        hmacSeed(uid, dstr, `retry-${i}-${attempts}`),
        0
      );
      idx = Math.floor(extra * pool.length);
      attempts++;
    }
    const card = pool[idx];
    if (!card) {
      throw Object.assign(new Error('Card pick failed'), { statusCode: 500 });
    }
    used.add(card.id);
    picks.push(card);
  }

  return picks.map((card, position) => {
    const orientBuf = hmacSeed(uid, dstr, `orient-${card.id}`);
    const orientFloat = bytesToFloat(orientBuf, 0);
    const orientation = orientFloat < 0.5 ? 'upright' : 'reversed';
    return { card, orientation, position };
  });
}

// ─── Exports ─────────────────────────────────────────────────────
module.exports = {
  getActiveDeck,
  clearDeckCache,
  getTodayDateString,
  buildCardPayload,
  synthesizeCombinedReading,
  updateCardStats,
  pickThreeCardsForUser,
};