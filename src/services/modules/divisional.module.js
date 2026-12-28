const { ZODIAC_SIGNS } = require('../astrology.service');

// ============================================================================
// SHODASVARGA (16 Divisional Charts) — Classical Vedic Formulas
//
// All formulas below follow Brihat Parashara Hora Shastra (BPHS) and
// match AstroSage's Shodashvarga Table exactly.
//
// Sign indices are 0-based: Aries=0, Taurus=1, ..., Pisces=11
// ============================================================================

// Sign classification helpers
const MOVABLE_SIGNS = [0, 3, 6, 9];       // Aries, Cancer, Libra, Capricorn
const FIXED_SIGNS = [1, 4, 7, 10];        // Taurus, Leo, Scorpio, Aquarius
const DUAL_SIGNS = [2, 5, 8, 11];         // Gemini, Virgo, Sagittarius, Pisces

const FIERY_SIGNS = [0, 4, 8];            // Aries, Leo, Sagittarius
const EARTHY_SIGNS = [1, 5, 9];           // Taurus, Virgo, Capricorn
const AIRY_SIGNS = [2, 6, 10];            // Gemini, Libra, Aquarius
const WATERY_SIGNS = [3, 7, 11];          // Cancer, Scorpio, Pisces

function isOddSign(signIdx) {
  // Odd signs (1-based): Aries, Gemini, Leo, Libra, Sagittarius, Aquarius
  return signIdx % 2 === 0; // 0-based: even index = odd sign
}

// ============================================================================
// D-1 LAGNA — Rashi (identity)
// ============================================================================
function d1(longitude) {
  return Math.floor(longitude / 30) % 12;
}

// ============================================================================
// D-2 HORA — only two signs possible: Cancer (3) or Leo (4)
//
// Odd sign: first 15° → Leo, second 15° → Cancer
// Even sign: first 15° → Cancer, second 15° → Leo
// ============================================================================
function d2(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const firstHalf = D < 15;
  const oddSign = isOddSign(S);

  if (oddSign) {
    return firstHalf ? 4 : 3;   // Leo : Cancer
  } else {
    return firstHalf ? 3 : 4;   // Cancer : Leo
  }
}

// ============================================================================
// D-3 DREKKANA
// 1st third (0-10°)    → same sign
// 2nd third (10-20°)   → +4 signs
// 3rd third (20-30°)   → +8 signs
// ============================================================================
function d3(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 10); // 0,1,2
  return (S + part * 4) % 12;
}

// ============================================================================
// D-4 CHATURTHAMSHA
// 1st quarter (0-7.5°)    → same sign
// 2nd quarter (7.5-15°)   → +3 signs
// 3rd quarter (15-22.5°)  → +6 signs
// 4th quarter (22.5-30°)  → +9 signs
// ============================================================================
function d4(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 7.5); // 0..3
  return (S + part * 3) % 12;
}

// ============================================================================
// D-7 SAPTAMSHA
// Odd sign: start from same sign
// Even sign: start from 7th sign from it
// Each division = 30/7 ≈ 4.2857°
// ============================================================================
function d7(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / (30 / 7)) % 7;
  const start = isOddSign(S) ? S : (S + 6) % 12;
  return (start + part) % 12;
}

// ============================================================================
// D-9 NAVAMSHA
// Movable sign: start from same sign
// Fixed sign:   start from 9th sign from it
// Dual sign:    start from 5th sign from it
// Each division = 30/9 = 3.3333°
// ============================================================================
function d9(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / (30 / 9)) % 9;

  let start;
  if (MOVABLE_SIGNS.includes(S)) start = S;
  else if (FIXED_SIGNS.includes(S)) start = (S + 8) % 12;
  else start = (S + 4) % 12; // Dual

  return (start + part) % 12;
}

// ============================================================================
// D-10 DASHAMSHA
// Odd sign: start from same sign
// Even sign: start from 9th sign from it
// Each division = 3°
// ============================================================================
function d10(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 3) % 10;
  const start = isOddSign(S) ? S : (S + 8) % 12;
  return (start + part) % 12;
}

// ============================================================================
// D-12 DWADASHAMSHA
// Start from same sign, 12 divisions of 2.5° each
// ============================================================================
function d12(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 2.5) % 12;
  return (S + part) % 12;
}

// ============================================================================
// D-16 SHODASHAMSHA
// Movable sign: start from Aries
// Fixed sign:   start from Leo
// Dual sign:    start from Sagittarius
// Each division = 1.875°
// ============================================================================
function d16(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / (30 / 16)) % 16;

  let start;
  if (MOVABLE_SIGNS.includes(S)) start = 0;       // Aries
  else if (FIXED_SIGNS.includes(S)) start = 4;    // Leo
  else start = 8;                                  // Sagittarius

  return (start + part) % 12;
}

// ============================================================================
// D-20 VIMSHAMSHA
// Movable sign: start from Aries
// Fixed sign:   start from Sagittarius
// Dual sign:    start from Leo
// Each division = 1.5°
// ============================================================================
function d20(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 1.5) % 20;

  let start;
  if (MOVABLE_SIGNS.includes(S)) start = 0;       // Aries
  else if (FIXED_SIGNS.includes(S)) start = 8;    // Sagittarius
  else start = 4;                                  // Leo

  return (start + part) % 12;
}

// ============================================================================
// D-24 CHATURVIMSHAMSHA
// Odd sign: start from Leo
// Even sign: start from Cancer
// Each division = 1.25°
// ============================================================================
function d24(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 1.25) % 24;

  const start = isOddSign(S) ? 4 : 3; // Leo : Cancer
  return (start + part) % 12;
}

// ============================================================================
// D-27 SAPTAVIMSHAMSHA (Bhamsha)
// Fiery sign:   start from Aries
// Earthy sign:  start from Cancer
// Airy sign:    start from Libra
// Watery sign:  start from Capricorn
// Each division = 30/27 ≈ 1.1111°
// ============================================================================
function d27(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / (30 / 27)) % 27;

  let start;
  if (FIERY_SIGNS.includes(S)) start = 0;         // Aries
  else if (EARTHY_SIGNS.includes(S)) start = 3;   // Cancer
  else if (AIRY_SIGNS.includes(S)) start = 6;     // Libra
  else start = 9;                                  // Capricorn

  return (start + part) % 12;
}

// ============================================================================
// D-30 TRIMSHAMSHA
// Odd sign: 5° Mars(Aries), 5° Saturn(Aquarius), 8° Jupiter(Sagittarius),
//           7° Mercury(Gemini), 5° Venus(Libra)
// Even sign: 5° Venus(Taurus), 7° Mercury(Virgo), 8° Jupiter(Pisces),
//            5° Saturn(Capricorn), 5° Mars(Scorpio)
// ============================================================================
function d30(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const odd = isOddSign(S);

  if (odd) {
    if (D < 5)  return 0;   // Mars    → Aries
    if (D < 10) return 10;  // Saturn  → Aquarius
    if (D < 18) return 8;   // Jupiter → Sagittarius
    if (D < 25) return 2;   // Mercury → Gemini
    return 6;                // Venus   → Libra
  } else {
    if (D < 5)  return 1;   // Venus   → Taurus
    if (D < 12) return 5;   // Mercury → Virgo
    if (D < 20) return 11;  // Jupiter → Pisces
    if (D < 25) return 9;   // Saturn  → Capricorn
    return 7;                // Mars    → Scorpio
  }
}

// ============================================================================
// D-40 KHAVEDAMSHA
// Odd sign: start from Aries
// Even sign: start from Libra
// Each division = 0.75°
// ============================================================================
function d40(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 0.75) % 40;

  const start = isOddSign(S) ? 0 : 6; // Aries : Libra
  return (start + part) % 12;
}

// ============================================================================
// D-45 AKSHVEDAMSHA
// Movable sign: start from Aries
// Fixed sign:   start from Leo
// Dual sign:    start from Sagittarius
// Each division = 30/45 ≈ 0.6667°
// ============================================================================
function d45(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / (30 / 45)) % 45;

  let start;
  if (MOVABLE_SIGNS.includes(S)) start = 0;       // Aries
  else if (FIXED_SIGNS.includes(S)) start = 4;    // Leo
  else start = 8;                                  // Sagittarius

  return (start + part) % 12;
}

// ============================================================================
// D-60 SHASHTIAMSHA
// Start from same sign, 60 divisions of 0.5° each
// ============================================================================
function d60(longitude) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;
  const part = Math.floor(D / 0.5) % 60;
  return (S + part) % 12;
}

// ============================================================================
// MASTER DISPATCHER
// ============================================================================
const VARGA_FUNCS = {
  D1: d1,
  D2: d2,
  D3: d3,
  D4: d4,
  D7: d7,
  D9: d9,
  D10: d10,
  D12: d12,
  D16: d16,
  D20: d20,
  D24: d24,
  D27: d27,
  D30: d30,
  D40: d40,
  D45: d45,
  D60: d60,
};

// Return 0-based sign index
function getDivisionalSignIndex(longitude, divType) {
  const fn = VARGA_FUNCS[divType];
  if (!fn) return d1(longitude);
  return fn(longitude);
}

// Return 1-based sign number (Rashi number 1..12)
function getDivisionalSignNum(longitude, divNum) {
  // divNum can be passed as a number (1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60)
  // OR as a string ("D1", "D2", etc.). We normalize.
  let key;
  if (typeof divNum === 'string') {
    key = divNum;
  } else {
    key = 'D' + divNum;
  }
  const idx = getDivisionalSignIndex(longitude, key);
  return idx + 1;
}

// ============================================================================
// NAVAMSHA CHART (existing function — uses d9 internally now)
// ============================================================================
function calculateNavamshaChart(planetaryPositions) {
  return planetaryPositions.map((p) => {
    const navSignIdx = d9(p.longitude || 0);
    return {
      planet: p.planet,
      d1Sign: p.sign,
      d9Sign: ZODIAC_SIGNS[navSignIdx],
      d9House: (navSignIdx % 12) + 1,
      isVargottama: p.sign === ZODIAC_SIGNS[navSignIdx],
    };
  });
}

// ============================================================================
// SHODASVARGA TABLE
// Matches AstroSage's "Shodashvarga Table" and "Shodashvarga Bhav Table"
// ============================================================================
const DIVISION_DEFS = [
  { code: 'D1',  div: 1,  name: 'Lagna' },
  { code: 'D2',  div: 2,  name: 'Hora' },
  { code: 'D3',  div: 3,  name: 'Drekkana' },
  { code: 'D4',  div: 4,  name: 'Chaturthamsha' },
  { code: 'D7',  div: 7,  name: 'Saptamamsha' },
  { code: 'D9',  div: 9,  name: 'Navamsha' },
  { code: 'D10', div: 10, name: 'Dashamamsha' },
  { code: 'D12', div: 12, name: 'Dwadashamamsha' },
  { code: 'D16', div: 16, name: 'Shodashamsha' },
  { code: 'D20', div: 20, name: 'Vimshamsha' },
  { code: 'D24', div: 24, name: 'Chaturvimshamsha' },
  { code: 'D27', div: 27, name: 'Saptavimshamsha' },
  { code: 'D30', div: 30, name: 'Trimshamsha' },
  { code: 'D40', div: 40, name: 'Khavedamsha' },
  { code: 'D45', div: 45, name: 'Akshvedamsha' },
  { code: 'D60', div: 60, name: 'Shashtiamsha' },
];

const PLANET_KEYS = ['Lagna', 'Sun', 'Moon', 'Mars', 'Mer', 'Jup', 'Ven', 'Sat', 'Rah', 'Ket', 'Ure', 'Nep', 'Plu'];

// Map planet full names to their 3-letter table key
const PLANET_ALIASES = {
  Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mer', Jupiter: 'Jup',
  Venus: 'Ven', Saturn: 'Sat', Rahu: 'Rah', Ketu: 'Ket', Uranus: 'Ure',
  Neptune: 'Nep', Pluto: 'Plu',
};

function getShodashvargaTable(planetaryPositions, lagnaLongitude) {
  // Build a longitude map: Lagna + each of the 12 planets
  const longMap = {};

  longMap.Lagna =
    typeof lagnaLongitude === 'number' && !isNaN(lagnaLongitude)
      ? lagnaLongitude
      : (planetaryPositions[0]?.longitude || 0);

  planetaryPositions.forEach((p) => {
    const alias = PLANET_ALIASES[p.planet] || p.planet;
    longMap[alias] = p.longitude || 0;
  });

  // Outer-planet fallbacks (if not provided) — AstroSage uses real sweph
  // positions, so if your kundli doesn't compute them, leave them undefined
  // here and the table will show what sweph gives.

  // -------- Sign table --------
  const signTableRows = DIVISION_DEFS.map((div, idx) => {
    const signs = {};
    PLANET_KEYS.forEach((pk) => {
      const long = longMap[pk] !== undefined ? longMap[pk] : 0;
      signs[pk] = getDivisionalSignNum(long, div.div); // 1..12
    });
    return {
      sn: idx + 1,
      name: div.name,
      signs,
    };
  });

  // -------- Bhava table (house from Lagna in that varga) --------
  const bhavTableRows = signTableRows.map((row) => {
    const lagnaSign = row.signs.Lagna; // 1..12
    const bhavs = {};
    PLANET_KEYS.forEach((pk) => {
      const pSign = row.signs[pk];
      // House = ((pSign - lagnaSign + 12) % 12) + 1
      bhavs[pk] = ((pSign - lagnaSign + 12) % 12) + 1;
    });
    return {
      sn: row.sn,
      name: row.name,
      bhavs,
    };
  });

  return {
    signTableRows,
    bhavTableRows,
  };
}

module.exports = {
  calculateNavamshaChart,
  getShodashvargaTable,
  getDivisionalSignIndex,
  getDivisionalSignNum,
  DIVISION_DEFS,
  PLANET_KEYS,
  // Expose individual varga functions for testing
  d1, d2, d3, d4, d7, d9, d10, d12,
  d16, d20, d24, d27, d30, d40, d45, d60,
};