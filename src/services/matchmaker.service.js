const { calculateKundli, NAKSHATRAS, ZODIAC_SIGNS } = require('./astrology.service');

// ============================================================================
// GANA MAPPING (27 Nakshatras)
// ============================================================================
const GANA_MAP = {
  Ashwini: 'Deva', Bharani: 'Manushya', Krittika: 'Rakshasa', Rohini: 'Manushya',
  Mrigashira: 'Deva', Ardra: 'Manushya', Punarvasu: 'Deva', Pushya: 'Deva',
  Ashlesha: 'Rakshasa', Magha: 'Rakshasa', 'Purva Phalguni': 'Manushya',
  'Uttara Phalguni': 'Manushya', Hasta: 'Deva', Chitra: 'Rakshasa',
  Swati: 'Deva', Vishakha: 'Rakshasa', Anuradha: 'Deva', Jyeshtha: 'Rakshasa',
  Mula: 'Rakshasa', 'Purva Ashadha': 'Manushya', 'Uttara Ashadha': 'Manushya',
  Shravana: 'Deva', Dhanishta: 'Rakshasa', Shatabhisha: 'Rakshasa',
  'Purva Bhadrapada': 'Manushya', 'Uttara Bhadrapada': 'Manushya', Revati: 'Deva',
};

// ============================================================================
// NADI MAPPING (27 Nakshatras)
// ============================================================================
const NADI_MAP = {
  Ashwini: 'Adi', Bharani: 'Madhya', Krittika: 'Antya', Rohini: 'Antya',
  Mrigashira: 'Madhya', Ardra: 'Adi', Punarvasu: 'Adi', Pushya: 'Madhya',
  Ashlesha: 'Antya', Magha: 'Antya', 'Purva Phalguni': 'Madhya',
  'Uttara Phalguni': 'Adi', Hasta: 'Adi', Chitra: 'Madhya',
  Swati: 'Antya', Vishakha: 'Antya', Anuradha: 'Madhya', Jyeshtha: 'Adi',
  Mula: 'Adi', 'Purva Ashadha': 'Madhya', 'Uttara Ashadha': 'Antya',
  Shravana: 'Antya', Dhanishta: 'Madhya', Shatabhisha: 'Adi',
  'Purva Bhadrapada': 'Adi', 'Uttara Bhadrapada': 'Madhya', Revati: 'Antya',
};

// ============================================================================
// VARNA MAPPING (12 Signs → 4 Varnas, higher number = higher varna)
// ============================================================================
const VARNA_MAP = {
  Cancer: 4, Scorpio: 4, Pisces: 4,      // Brahmin
  Aries: 3, Leo: 3, Sagittarius: 3,      // Kshatriya
  Taurus: 2, Virgo: 2, Capricorn: 2,     // Vaishya
  Gemini: 1, Libra: 1, Aquarius: 1,      // Shudra
};

// ============================================================================
// VASHYA MAPPING (5 categories)
// ============================================================================
const VASHYA_MAP = {
  Aries: 'Chatushpada', Taurus: 'Chatushpada', Leo: 'Chatushpada',
  Sagittarius: 'Chatushpada', Capricorn: 'Chatushpada',
  Gemini: 'Manav', Virgo: 'Manav', Libra: 'Manav', Aquarius: 'Manav',
  Cancer: 'Jalachar', Pisces: 'Jalachar',
  Scorpio: 'Vanchar',
};

// ============================================================================
// RASHI LORDS
// ============================================================================
const RASHI_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

// ============================================================================
// YONI MAPPING (27 Nakshatras → 14 animals)
// ============================================================================
const YONI_MAP = {
  Ashwini: 'Horse', Bharani: 'Elephant', Krittika: 'Sheep', Rohini: 'Serpent',
  Mrigashira: 'Serpent', Ardra: 'Dog', Punarvasu: 'Cat', Pushya: 'Sheep',
  Ashlesha: 'Cat', Magha: 'Rat', 'Purva Phalguni': 'Rat', 'Uttara Phalguni': 'Cow',
  Hasta: 'Buffalo', Chitra: 'Tiger', Swati: 'Buffalo', Vishakha: 'Tiger',
  Anuradha: 'Deer', Jyeshtha: 'Deer', Mula: 'Dog', 'Purva Ashadha': 'Monkey',
  'Uttara Ashadha': 'Mongoose', Shravana: 'Monkey', Dhanishta: 'Lion',
  Shatabhisha: 'Horse', 'Purva Bhadrapada': 'Lion', 'Uttara Bhadrapada': 'Cow',
  Revati: 'Elephant',
};

// Yoni enemy pairs (traditional)
const YONI_ENEMIES = [
  ['Cow', 'Tiger'], ['Elephant', 'Lion'], ['Horse', 'Buffalo'],
  ['Dog', 'Deer'], ['Cat', 'Rat'], ['Monkey', 'Sheep'],
  ['Mongoose', 'Serpent'], ['Serpent', 'Mongoose'],
];

function getYoniRelationship(y1, y2) {
  if (y1 === y2) return 'Same';
  for (const [a, b] of YONI_ENEMIES) {
    if ((y1 === a && y2 === b) || (y1 === b && y2 === a)) {
      return 'Enemy';
    }
  }
  return 'Friendly';
}

// ============================================================================
// GRAHA MAITRI — Natural friendship table
// ============================================================================
const PLANET_FRIENDSHIP = {
  Sun:     { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon:    { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars:    { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus:   { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn:  { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

function getPlanetFriendship(p1, p2) {
  if (p1 === p2) return 'Same';
  const rel = PLANET_FRIENDSHIP[p1];
  if (!rel) return 'Neutral';
  if (rel.friends.includes(p2)) return 'Friend';
  if (rel.enemies.includes(p2)) return 'Enemy';
  return 'Neutral';
}

// ============================================================================
// CORE KOOTA CALCULATORS (each returns { obtained, max, description })
// ============================================================================

function calcVarna(sign1, sign2) {
  const v1 = VARNA_MAP[sign1] || 1;
  const v2 = VARNA_MAP[sign2] || 1;
  // Both equal or groom higher → 1 point, else 0
  const score = v1 >= v2 ? 1 : 0;
  return {
    obtained: score,
    max: 1,
    description: 'Spiritual & Ego Compatibility',
    detail: `${sign1} (${v1}) vs ${sign2} (${v2})`,
  };
}

function calcVashya(sign1, sign2) {
  const v1 = VASHYA_MAP[sign1] || 'Manav';
  const v2 = VASHYA_MAP[sign2] || 'Manav';

  let score = 1;
  if (sign1 === sign2) score = 2;
  else if (v1 === v2) score = 2;
  else if (
    (v1 === 'Manav' && v2 === 'Chatushpada') ||
    (v1 === 'Chatushpada' && v2 === 'Manav') ||
    (v1 === 'Jalachar' && v2 === 'Chatushpada') ||
    (v1 === 'Chatushpada' && v2 === 'Jalachar')
  ) score = 1;
  else if (v1 === 'Vanchar' || v2 === 'Vanchar') score = 0.5;
  else score = 0.5;

  return {
    obtained: score,
    max: 2,
    description: 'Mutual Attraction & Influence',
    detail: `${v1} vs ${v2}`,
  };
}

function calcTara(sign1, sign2, nak1, nak2) {
  const n1 = NAKSHATRAS.indexOf(nak1);
  const n2 = NAKSHATRAS.indexOf(nak2);
  if (n1 < 0 || n2 < 0) {
    return { obtained: 1.5, max: 3, description: 'Birth Star & Well-being', detail: 'Unknown nakshatra' };
  }

  // Count from n1 to n2 and n2 to n1
  const t1 = ((n2 - n1 + 27) % 27) % 9 || 9;
  const t2 = ((n1 - n2 + 27) % 27) % 9 || 9;

  const badTaras = [3, 5, 7];   // Vipat, Pratyari, Vadha
  const goodTaras = [1, 2, 4, 6, 8, 9];

  let score = 0;
  if (!badTaras.includes(t1)) score += 1.5;
  if (!badTaras.includes(t2)) score += 1.5;

  return {
    obtained: score,
    max: 3,
    description: 'Birth Star & Health Compatibility',
    detail: `Tara ${t1} & ${t2}`,
  };
}

function calcYoni(nak1, nak2) {
  const y1 = YONI_MAP[nak1] || 'Serpent';
  const y2 = YONI_MAP[nak2] || 'Serpent';
  const rel = getYoniRelationship(y1, y2);

  let score = 2;
  if (rel === 'Same') score = 4;
  else if (rel === 'Friendly') score = 3;
  else if (rel === 'Enemy') score = 0;

  return {
    obtained: score,
    max: 4,
    description: 'Physical Intimacy & Biological Match',
    detail: `${y1} vs ${y2} (${rel})`,
  };
}

function calcGrahaMaitri(sign1, sign2) {
  const lord1 = RASHI_LORDS[sign1] || 'Sun';
  const lord2 = RASHI_LORDS[sign2] || 'Sun';

  let score = 0;
  const rel1 = getPlanetFriendship(lord1, lord2);
  const rel2 = getPlanetFriendship(lord2, lord1);

  if (lord1 === lord2) score = 5;
  else if (rel1 === 'Friend' && rel2 === 'Friend') score = 5;
  else if (rel1 === 'Friend' && rel2 === 'Neutral') score = 4;
  else if (rel1 === 'Neutral' && rel2 === 'Friend') score = 4;
  else if (rel1 === 'Neutral' && rel2 === 'Neutral') score = 3;
  else if (rel1 === 'Friend' && rel2 === 'Enemy') score = 1;
  else if (rel1 === 'Enemy' && rel2 === 'Friend') score = 1;
  else if (rel1 === 'Neutral' && rel2 === 'Enemy') score = 0.5;
  else if (rel1 === 'Enemy' && rel2 === 'Neutral') score = 0.5;
  else if (rel1 === 'Enemy' && rel2 === 'Enemy') score = 0;
  else score = 2.5;

  return {
    obtained: score,
    max: 5,
    description: 'Mental Harmony & Psychological Bond',
    detail: `${lord1} vs ${lord2} — (${rel1}/${rel2})`,
  };
}

function calcGana(nak1, nak2) {
  const g1 = GANA_MAP[nak1] || 'Deva';
  const g2 = GANA_MAP[nak2] || 'Deva';

  let score = 6;
  if (g1 === g2) score = 6;
  else if (
    (g1 === 'Deva' && g2 === 'Manushya') ||
    (g1 === 'Manushya' && g2 === 'Deva')
  ) score = 6;
  else if (
    (g1 === 'Deva' && g2 === 'Rakshasa') ||
    (g1 === 'Rakshasa' && g2 === 'Deva')
  ) score = 1;
  else if (
    (g1 === 'Manushya' && g2 === 'Rakshasa') ||
    (g1 === 'Rakshasa' && g2 === 'Manushya')
  ) score = 0;

  return {
    obtained: score,
    max: 6,
    description: 'Temperament & Behavioral Match',
    detail: `${g1} vs ${g2}`,
  };
}

function calcBhakoot(sign1, sign2) {
  const i1 = ZODIAC_SIGNS.indexOf(sign1);
  const i2 = ZODIAC_SIGNS.indexOf(sign2);
  if (i1 < 0 || i2 < 0) {
    return { obtained: 7, max: 7, description: 'Family Welfare & Growth', detail: 'Unknown signs' };
  }

  // Distance from sign1 to sign2 (1-based)
  const d1 = ((i2 - i1 + 12) % 12) + 1;
  const d2 = ((i1 - i2 + 12) % 12) + 1;

  // Bhakoot dosha pairs: 6-8, 5-9, 2-12
  const badPairs = [[6, 8], [5, 9], [2, 12]];
  let isDosha = false;
  for (const [a, b] of badPairs) {
    if ((d1 === a && d2 === b) || (d1 === b && d2 === a)) {
      isDosha = true;
      break;
    }
  }

  const score = isDosha ? 0 : 7;
  return {
    obtained: score,
    max: 7,
    description: 'Emotional Connection & Family Welfare',
    detail: isDosha ? `Bhakoot Dosha (${d1}-${d2})` : `Harmonious (${d1}-${d2})`,
  };
}

function calcNadi(nak1, nak2) {
  const n1 = NADI_MAP[nak1] || 'Adi';
  const n2 = NADI_MAP[nak2] || 'Adi';
  const score = n1 !== n2 ? 8 : 0;

  return {
    obtained: score,
    max: 8,
    description: 'Health, Genetics & Longevity',
    detail: `${n1} vs ${n2}${score === 0 ? ' — Nadi Dosha' : ''}`,
  };
}

// ============================================================================
// SCORING GUIDELINES
// ============================================================================
function getVerdict(score, max, formType) {
  const pct = (score / max) * 100;

  switch (formType) {
    case 'relationship':
      if (score >= 32) return 'Excellent Compatibility — Highly Recommended';
      if (score >= 24) return 'Very Good Compatibility';
      if (score >= 18) return 'Acceptable Compatibility';
      return 'Requires Astrological Remedies (Low Match)';

    case 'business':
      if (pct >= 75) return 'Excellent Business Partners';
      if (pct >= 50) return 'Good Business Partners';
      if (pct >= 33) return 'Average — Proceed with Clear Agreements';
      return 'Not Recommended — High Friction';

    case 'friends':
      if (pct >= 75) return 'Best Friends / Inner Circle';
      if (pct >= 50) return 'Good Friends';
      if (pct >= 33) return 'Casual Acquaintances';
      return 'Not Compatible as Close Friends';

    case 'family':
      if (pct >= 75) return 'Peaceful & Respectful';
      if (pct >= 50) return 'Harmonious with Minor Friction';
      if (pct >= 33) return 'Requires Understanding & Patience';
      return 'High Friction — Counselling Recommended';

    default:
      return 'Compatibility Analysis Complete';
  }
}

// ============================================================================
// FORM-SPECIFIC SCORING
// ============================================================================

/**
 * Relationship Form — Full 36-point Ashtakoota
 */
function scoreRelationship(kootas) {
  const breakdown = [
    { koota: 'Varna Koota', ...kootas.varna },
    { koota: 'Vashya Koota', ...kootas.vashya },
    { koota: 'Tara Koota', ...kootas.tara },
    { koota: 'Yoni Koota', ...kootas.yoni },
    { koota: 'Graha Maitri', ...kootas.grahaMaitri },
    { koota: 'Gana Koota', ...kootas.gana },
    { koota: 'Bhakoot Koota', ...kootas.bhakoot },
    { koota: 'Nadi Koota', ...kootas.nadi },
  ];
  const totalScore = breakdown.reduce((sum, k) => sum + k.obtained, 0);
  const maxScore = 36;
  return {
    formType: 'relationship',
    title: 'Marriage / Romantic Compatibility (Ashtakoota 36-Point)',
    breakdown,
    totalScore: parseFloat(totalScore.toFixed(1)),
    maxScore,
    percentage: Math.round((totalScore / maxScore) * 100),
    verdict: getVerdict(totalScore, maxScore, 'relationship'),
  };
}

/**
 * Business Partners Form — 12-point (Varna + Gana + Graha Maitri)
 */
function scoreBusiness(kootas) {
  const breakdown = [
    { koota: 'Varna Koota', ...kootas.varna },
    { koota: 'Graha Maitri', ...kootas.grahaMaitri },
    { koota: 'Gana Koota', ...kootas.gana },
  ];
  const totalScore = breakdown.reduce((sum, k) => sum + k.obtained, 0);
  const maxScore = 12;
  return {
    formType: 'business',
    title: 'Business Partnership Compatibility (12-Point)',
    breakdown,
    totalScore: parseFloat(totalScore.toFixed(1)),
    maxScore,
    percentage: Math.round((totalScore / maxScore) * 100),
    verdict: getVerdict(totalScore, maxScore, 'business'),
    focus: 'Trust, Ego Alignment, Financial Coordination',
  };
}

/**
 * Friends Form — 7-point (Vashya + Graha Maitri)
 */
function scoreFriends(kootas) {
  const breakdown = [
    { koota: 'Vashya Koota', ...kootas.vashya },
    { koota: 'Graha Maitri', ...kootas.grahaMaitri },
  ];
  const totalScore = breakdown.reduce((sum, k) => sum + k.obtained, 0);
  const maxScore = 7;
  return {
    formType: 'friends',
    title: 'Friendship Compatibility (7-Point)',
    breakdown,
    totalScore: parseFloat(totalScore.toFixed(1)),
    maxScore,
    percentage: Math.round((totalScore / maxScore) * 100),
    verdict: getVerdict(totalScore, maxScore, 'friends'),
    focus: 'Mental Wavelength & Social Comfort',
  };
}

/**
 * Family / Sibling Form — 16-point (Tara + Gana + Bhakoot)
 */
function scoreFamily(kootas) {
  const breakdown = [
    { koota: 'Tara Koota', ...kootas.tara },
    { koota: 'Gana Koota', ...kootas.gana },
    { koota: 'Bhakoot Koota', ...kootas.bhakoot },
  ];
  const totalScore = breakdown.reduce((sum, k) => sum + k.obtained, 0);
  const maxScore = 16;
  return {
    formType: 'family',
    title: 'Family / Sibling Compatibility (16-Point)',
    breakdown,
    totalScore: parseFloat(totalScore.toFixed(1)),
    maxScore,
    percentage: Math.round((totalScore / maxScore) * 100),
    verdict: getVerdict(totalScore, maxScore, 'family'),
    focus: 'Behavior, Peace & Longevity',
  };
}

// ============================================================================
// MASTER MATCHMAKER
// ============================================================================

/**
 * @param {Object} person1Data - { name, year, month, day, hour, minute, lat, lng }
 * @param {Object} person2Data - same
 * @param {String} formType - 'relationship' | 'business' | 'friends' | 'family'
 */
function calculateMatch(person1Data, person2Data, formType = 'relationship') {
  const p1Kundli = calculateKundli(person1Data);
  const p2Kundli = calculateKundli(person2Data);

  const nak1 = p1Kundli.nakshatra || 'Ashwini';
  const nak2 = p2Kundli.nakshatra || 'Ashwini';

  const sign1 = p1Kundli.moonSign || 'Aries';
  const sign2 = p2Kundli.moonSign || 'Aries';

  // Calculate all 8 kootas (some may not be used by the specific form)
  const kootas = {
    varna: calcVarna(sign1, sign2),
    vashya: calcVashya(sign1, sign2),
    tara: calcTara(sign1, sign2, nak1, nak2),
    yoni: calcYoni(nak1, nak2),
    grahaMaitri: calcGrahaMaitri(sign1, sign2),
    gana: calcGana(nak1, nak2),
    bhakoot: calcBhakoot(sign1, sign2),
    nadi: calcNadi(nak1, nak2),
  };

  // Pick appropriate scoring based on formType
  let result;
  switch (formType.toLowerCase()) {
    case 'business':
    case 'business_partner':
    case 'business-partner':
      result = scoreBusiness(kootas);
      break;
    case 'friends':
    case 'friend':
      result = scoreFriends(kootas);
      break;
    case 'family':
    case 'sibling':
    case 'siblings':
      result = scoreFamily(kootas);
      break;
    case 'relationship':
    case 'marriage':
    case 'romantic':
    default:
      result = scoreRelationship(kootas);
      break;
  }

  // Attach person info
  result.person1 = {
    name: person1Data.name || 'Person 1',
    moonSign: sign1,
    nakshatra: nak1,
    gana: GANA_MAP[nak1],
    nadi: NADI_MAP[nak1],
    yoni: YONI_MAP[nak1],
    varna: VARNA_MAP[sign1],
    vashya: VASHYA_MAP[sign1],
    rashiLord: RASHI_LORDS[sign1],
    isManglik: p1Kundli.isManglik,
  };

  result.person2 = {
    name: person2Data.name || 'Person 2',
    moonSign: sign2,
    nakshatra: nak2,
    gana: GANA_MAP[nak2],
    nadi: NADI_MAP[nak2],
    yoni: YONI_MAP[nak2],
    varna: VARNA_MAP[sign2],
    vashya: VASHYA_MAP[sign2],
    rashiLord: RASHI_LORDS[sign2],
    isManglik: p2Kundli.isManglik,
  };

  // Manglik check (only for relationship)
  if (formType === 'relationship' || formType === 'marriage') {
    result.manglikCheck = {
      isCompatible: !(p1Kundli.isManglik ^ p2Kundli.isManglik),
      person1Manglik: p1Kundli.isManglik,
      person2Manglik: p2Kundli.isManglik,
      note: p1Kundli.isManglik && p2Kundli.isManglik
        ? 'Both partners are Manglik. Dosha gets cancelled naturally.'
        : p1Kundli.isManglik || p2Kundli.isManglik
        ? 'One partner is Manglik. Kumbh Vivah / Puja remedy recommended.'
        : 'Neither partner is Manglik. Perfect planetary balance.',
    };
  }

  return result;
}

// ============================================================================
// BACKWARD-COMPATIBILITY WRAPPER (existing code calls calculateGunMilan)
// ============================================================================
function calculateGunMilan(person1Data, person2Data) {
  const result = calculateMatch(person1Data, person2Data, 'relationship');
  // Return in a shape compatible with old matchmaker.controller.js
  return {
    person1: result.person1,
    person2: result.person2,
    matchSummary: {
      totalScore: result.totalScore,
      maxScore: result.maxScore,
      compatibilityPercentage: `${result.percentage}%`,
      verdict: result.verdict,
    },
    ashtaKootaBreakdown: result.breakdown,
    manglikCheck: result.manglikCheck,
  };
}

module.exports = {
  calculateGunMilan,
  calculateMatch,
};