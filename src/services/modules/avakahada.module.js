const sweph = require('sweph');
const { NAKSHATRAS, ZODIAC_SIGNS } = require('../astrology.service');

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
// Change SIDEREAL_MODE_LABEL via .env to reflect the ayanamsa in use.
const SIDEREAL_MODE_LABEL = process.env.SIDEREAL_MODE_LABEL || 'Lahiri';

// ---------------------------------------------------------------------------
// Sign lords
// ---------------------------------------------------------------------------
const SIGN_LORDS = {
  Aries: 'Mars',
  Taurus: 'Venus',
  Gemini: 'Mercury',
  Cancer: 'Moon',
  Leo: 'Sun',
  Virgo: 'Mercury',
  Libra: 'Venus',
  Scorpio: 'Mars',
  Sagittarius: 'Jupiter',
  Capricorn: 'Saturn',
  Aquarius: 'Saturn',
  Pisces: 'Jupiter',
};

const SIGN_LORDS_SHORT = {
  Aries: 'Mar', Taurus: 'Ven', Gemini: 'Mer', Cancer: 'Moo',
  Leo: 'Sun', Virgo: 'Mer', Libra: 'Ven', Scorpio: 'Mar',
  Sagittarius: 'Jup', Capricorn: 'Sat', Aquarius: 'Sat', Pisces: 'Jup',
};

// 27 Nakshatra lords (Vimshottari sequence from Ketu)
const NAKSHATRA_LORDS = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

const NAKSHATRA_LORDS_SHORT = {
  Ketu: 'Ket', Venus: 'Ven', Sun: 'Sun', Moon: 'Moo', Mars: 'Mar',
  Rahu: 'Rah', Jupiter: 'Jup', Saturn: 'Sat', Mercury: 'Mer',
};

function getSignLord(sign) {
  return SIGN_LORDS[sign] || 'Mars';
}

// ---------------------------------------------------------------------------
// Yoni — 27 nakshatras → animal symbol
// ---------------------------------------------------------------------------
const YONI_MAP = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer',
  'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];

// ---------------------------------------------------------------------------
// Gana — Deva / Manushya / Rakshasa
// ---------------------------------------------------------------------------
const GANA_MAP = [
  'Deva', 'Manushya', 'Rakshasa', 'Manushya', 'Deva', 'Manushya', 'Deva', 'Deva', 'Rakshasa',
  'Rakshasa', 'Manushya', 'Manushya', 'Deva', 'Rakshasa', 'Deva', 'Rakshasa', 'Deva', 'Rakshasa',
  'Rakshasa', 'Manushya', 'Manushya', 'Deva', 'Rakshasa', 'Rakshasa', 'Manushya', 'Manushya', 'Deva',
];

// ---------------------------------------------------------------------------
// Nadi — Adi / Madhya / Antya
// ---------------------------------------------------------------------------
const NADI_MAP = [
  'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya',
  'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi',
  'Adi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Adi', 'Adi', 'Madhya', 'Antya',
];

// ---------------------------------------------------------------------------
// Varna — from Moon sign
// ---------------------------------------------------------------------------
function getVarna(moonSign) {
  if (['Cancer', 'Scorpio', 'Pisces'].includes(moonSign)) return 'Brahmin';
  if (['Aries', 'Leo', 'Sagittarius'].includes(moonSign)) return 'Kshatriya';
  if (['Taurus', 'Virgo', 'Capricorn'].includes(moonSign)) return 'Vaishya';
  return 'Shudra';
}

// ---------------------------------------------------------------------------
// Vashya — from Moon sign
// ---------------------------------------------------------------------------
function getVashya(moonSign) {
  const chatushpada = ['Aries', 'Taurus', 'Leo', 'Sagittarius', 'Capricorn'];
  const manav = ['Gemini', 'Virgo', 'Libra', 'Aquarius'];
  const jalachar = ['Cancer', 'Pisces'];
  const vanchar = ['Scorpio'];
  if (chatushpada.includes(moonSign)) return 'Chatushpada';
  if (manav.includes(moonSign)) return 'Manav';
  if (jalachar.includes(moonSign)) return 'Jalachar';
  if (vanchar.includes(moonSign)) return 'Vanchar';
  return 'Keeta';
}

// ---------------------------------------------------------------------------
// Paya — from Nakshatra pada
// ---------------------------------------------------------------------------
function getPaya(pada) {
  const map = { 1: 'Gold', 2: 'Silver', 3: 'Copper', 4: 'Iron' };
  return map[pada] || 'Iron';
}

// ---------------------------------------------------------------------------
// Sun signs — sidereal (Indian) and tropical (Western)
// ---------------------------------------------------------------------------
function getSunSigns(sunSiderealLongitude, ayanamsa) {
  const siderealIdx = Math.floor(sunSiderealLongitude / 30) % 12;
  const tropicalLong = (sunSiderealLongitude + ayanamsa) % 360;
  const tropicalIdx = Math.floor(tropicalLong / 30) % 12;
  return {
    indian: ZODIAC_SIGNS[siderealIdx],
    western: ZODIAC_SIGNS[tropicalIdx],
  };
}

// ---------------------------------------------------------------------------
// Ayanamsa for a Julian Day — read from sweph
// ---------------------------------------------------------------------------
function getAyanamsaForJD(julianDay) {
  let ayan = 23.8928; // fallback
  if (typeof sweph.get_ayanamsa_ut === 'function') {
    const a = sweph.get_ayanamsa_ut(julianDay);
    if (a && a.data !== undefined) ayan = a.data;
    else if (typeof a === 'number') ayan = a;
    else if (a && typeof a.ayanamsa === 'number') ayan = a.ayanamsa;
  }
  return ayan;
}

function formatAyanamsa(ayanDeg) {
  const deg = Math.floor(ayanDeg);
  const minFloat = (ayanDeg - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  return `${String(deg).padStart(3, '0')}-${String(min).padStart(2, '0')}-${String(sec).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Obliquity of ecliptic — Laskar approximation
// ---------------------------------------------------------------------------
function getObliquity(julianDay) {
  const T = (julianDay - 2451545.0) / 36525.0;
  const eps =
    23.4392911111 -
    0.0130041667 * T -
    1.638889e-7 * T * T +
    5.036111e-7 * T * T * T;
  return eps;
}

function formatObliquity(epsDeg) {
  const deg = Math.floor(epsDeg);
  const minFloat = (epsDeg - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  return `${String(deg).padStart(3, '0')}-${String(min).padStart(2, '0')}-${String(sec).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Local Sidereal Time (hours, decimal)
// ---------------------------------------------------------------------------
function getSiderealTime(julianDay, longitude) {
  const T = (julianDay - 2451545.0) / 36525.0;
  let GMST =
    280.46061837 +
    360.98564736629 * (julianDay - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  GMST = ((GMST % 360) + 360) % 360;
  let LST = (GMST + longitude) % 360;
  if (LST < 0) LST += 360;
  return LST / 15.0;
}

function formatSiderealTime(lstHours) {
  const h = Math.floor(lstHours);
  const minFloat = (lstHours - h) * 60;
  const m = Math.floor(minFloat);
  const s = Math.round((minFloat - m) * 60);
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}.${String(s).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Dasa balance — "MAR 1 Y 4 M 27 D"
// ---------------------------------------------------------------------------
function formatDasaBalance(moonLongitude) {
  const PLANET_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  const DASHA_PERIODS = {
    Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7,
    Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
  };
  const ABBREV = {
    Ketu: 'KET', Venus: 'VEN', Sun: 'SUN', Moon: 'MON', Mars: 'MAR',
    Rahu: 'RAH', Jupiter: 'JUP', Saturn: 'SAT', Mercury: 'MER',
  };

  const nakIdx = Math.floor(moonLongitude / (360 / 27)) % 27;
  const lordIdx = nakIdx % 9;
  const birthLord = PLANET_LORDS[lordIdx];

  const nakDegreeLength = 360 / 27;
  const degreeInNak = moonLongitude % nakDegreeLength;
  const fractionElapsed = degreeInNak / nakDegreeLength;
  const fractionLeft = 1 - fractionElapsed;
  const totalYears = DASHA_PERIODS[birthLord];
  const remainingYears = totalYears * fractionLeft;

  const remY = Math.floor(remainingYears);
  const remM = Math.floor((remainingYears - remY) * 12);
  const remD = Math.floor((((remainingYears - remY) * 12) - remM) * 30);

  return `${ABBREV[birthLord]} ${remY} Y ${remM} M ${remD} D`;
}

// ---------------------------------------------------------------------------
// MAIN — full Avakahada Chakra payload
// ---------------------------------------------------------------------------
function getAvakahadaChakra(params = {}) {
  // Support BOTH signatures:
  //   - getAvakahadaChakra(moonSign, nakshatra, pada)          [legacy]
  //   - getAvakahadaChakra({ moonSign, nakshatra, pada, ... }) [new]
  let moonSign, nakshatra, pada, lagna, moonLongitude, sunLongitude, julianDay, longitude;

  if (typeof params === 'string') {
    moonSign = params;
    nakshatra = arguments[1] || 'Ashwini';
    pada = arguments[2] || 1;
    lagna = arguments[3] || moonSign;
    moonLongitude = 0;
    sunLongitude = 0;
    julianDay = 2451545.0;
    longitude = 0;
  } else {
    moonSign = params.moonSign || 'Aries';
    nakshatra = params.nakshatra || 'Ashwini';
    pada = params.pada || 1;
    lagna = params.lagna || moonSign;
    moonLongitude = params.moonLongitude || 0;
    sunLongitude = params.sunLongitude || 0;
    julianDay = params.julianDay || 2451545.0;
    longitude = params.longitude || 0;
  }

  const nakIdx = NAKSHATRAS.indexOf(nakshatra) !== -1 ? NAKSHATRAS.indexOf(nakshatra) : 0;

  const paya = getPaya(pada);
  const varna = getVarna(moonSign);
  const yoni = YONI_MAP[nakIdx] || 'Serpent';
  const gana = GANA_MAP[nakIdx] || 'Deva';
  const vashya = getVashya(moonSign);
  const nadi = NADI_MAP[nakIdx] || 'Madhya';
  const rashiLord = getSignLord(moonSign);
  const lagnaLord = getSignLord(lagna);
  const nakshatraLordFull = NAKSHATRA_LORDS[nakIdx] || 'Ketu';

  const dasaBalance = formatDasaBalance(moonLongitude);

  const ayanamsaDeg = getAyanamsaForJD(julianDay);
  const sunSigns = getSunSigns(sunLongitude, ayanamsaDeg);
  const ayanamsa = formatAyanamsa(ayanamsaDeg);

  const obliquityDeg = getObliquity(julianDay);
  const obliquity = formatObliquity(obliquityDeg);

  const lstHours = getSiderealTime(julianDay, longitude);
  const siderealTime = formatSiderealTime(lstHours);

  return {
    // Core fields
    paya,
    varna,
    yoni,
    gana,
    vashya,
    nadi,
    rashiLord,

    // Extended fields — matching AstroSage
    dasaBalance,
    lagna,
    lagnaLord: SIGN_LORDS_SHORT[lagna] || 'Mar',
    rasi: moonSign,
    rasiLord: SIGN_LORDS_SHORT[moonSign] || 'Mer',
    nakshatraPada: `${nakshatra} ${pada}`,
    nakshatraLord: NAKSHATRA_LORDS_SHORT[nakshatraLordFull] || 'Mar',
    julianDay: Math.round(julianDay),
    sunSignIndian: sunSigns.indian,
    sunSignWestern: sunSigns.western,
    ayanamsa,
    ayanamsaName: SIDEREAL_MODE_LABEL,
    obliquity,
    siderealTime,
  };
}

// ---------------------------------------------------------------------------
// Favourable Points (dynamic by moon sign)
// ---------------------------------------------------------------------------
function getFavourablePoints(moonSign) {
  const points = {
    Aries: { luckyNumbers: [1, 9], goodNumbers: [2, 4, 7], evilNumbers: [6, 8], goodYears: [10, 19, 28, 37], luckyDays: ['Tuesday', 'Sunday'], goodPlanets: ['Mars', 'Sun', 'Jupiter'], friendlySigns: ['Leo', 'Sagittarius'], goodLagna: ['Aries', 'Leo'], luckyMetal: 'Copper', luckyStone: 'Red Coral' },
    Taurus: { luckyNumbers: [2, 6], goodNumbers: [1, 4, 9], evilNumbers: [3, 5], goodYears: [11, 20, 29, 38], luckyDays: ['Friday', 'Wednesday'], goodPlanets: ['Venus', 'Mercury', 'Saturn'], friendlySigns: ['Virgo', 'Capricorn'], goodLagna: ['Taurus', 'Virgo'], luckyMetal: 'Silver', luckyStone: 'Diamond' },
    Gemini: { luckyNumbers: [2], goodNumbers: [1, 3, 7, 9], evilNumbers: [5, 8], goodYears: [11, 20, 29, 38, 47], luckyDays: ['Saturday', 'Friday', 'Sunday'], goodPlanets: ['Saturn', 'Venus', 'Sun'], friendlySigns: ['Virgo', 'Gemini', 'Taurus'], goodLagna: ['Leo', 'Scorpio', 'Capricorn', 'Pisces'], luckyMetal: 'Bronze', luckyStone: 'Emerald' },
    Cancer: { luckyNumbers: [2, 4], goodNumbers: [1, 3, 9], evilNumbers: [5, 6], goodYears: [12, 21, 30, 39], luckyDays: ['Monday', 'Tuesday'], goodPlanets: ['Moon', 'Mars', 'Jupiter'], friendlySigns: ['Scorpio', 'Pisces'], goodLagna: ['Cancer', 'Scorpio'], luckyMetal: 'Silver', luckyStone: 'Pearl' },
    Leo: { luckyNumbers: [1, 5], goodNumbers: [2, 3, 9], evilNumbers: [6, 7], goodYears: [10, 19, 28, 37], luckyDays: ['Sunday', 'Tuesday'], goodPlanets: ['Sun', 'Mars', 'Jupiter'], friendlySigns: ['Aries', 'Sagittarius'], goodLagna: ['Leo', 'Aries'], luckyMetal: 'Gold', luckyStone: 'Ruby' },
    Virgo: { luckyNumbers: [3, 5], goodNumbers: [2, 6, 7], evilNumbers: [4, 8], goodYears: [11, 20, 29, 38], luckyDays: ['Wednesday', 'Friday'], goodPlanets: ['Mercury', 'Venus', 'Saturn'], friendlySigns: ['Taurus', 'Capricorn'], goodLagna: ['Virgo', 'Taurus'], luckyMetal: 'Bronze', luckyStone: 'Emerald' },
    Libra: { luckyNumbers: [6, 7], goodNumbers: [1, 4, 8], evilNumbers: [3, 9], goodYears: [12, 21, 30, 39], luckyDays: ['Friday', 'Saturday'], goodPlanets: ['Venus', 'Saturn', 'Mercury'], friendlySigns: ['Gemini', 'Aquarius'], goodLagna: ['Libra', 'Gemini'], luckyMetal: 'Silver', luckyStone: 'Diamond' },
    Scorpio: { luckyNumbers: [9, 18], goodNumbers: [1, 2, 3], evilNumbers: [5, 7], goodYears: [10, 19, 28, 37], luckyDays: ['Tuesday', 'Sunday'], goodPlanets: ['Mars', 'Jupiter', 'Sun'], friendlySigns: ['Cancer', 'Pisces'], goodLagna: ['Scorpio', 'Cancer'], luckyMetal: 'Copper', luckyStone: 'Red Coral' },
    Sagittarius: { luckyNumbers: [3, 9], goodNumbers: [1, 5, 8], evilNumbers: [2, 6], goodYears: [12, 21, 30, 39], luckyDays: ['Thursday', 'Sunday'], goodPlanets: ['Jupiter', 'Sun', 'Mars'], friendlySigns: ['Aries', 'Leo'], goodLagna: ['Sagittarius', 'Leo'], luckyMetal: 'Gold', luckyStone: 'Yellow Sapphire' },
    Capricorn: { luckyNumbers: [8, 9], goodNumbers: [3, 5, 6], evilNumbers: [1, 2], goodYears: [11, 20, 29, 38], luckyDays: ['Saturday', 'Wednesday'], goodPlanets: ['Saturn', 'Venus', 'Mercury'], friendlySigns: ['Taurus', 'Virgo'], goodLagna: ['Capricorn', 'Taurus'], luckyMetal: 'Iron', luckyStone: 'Blue Sapphire' },
    Aquarius: { luckyNumbers: [4, 8], goodNumbers: [2, 3, 7], evilNumbers: [1, 5], goodYears: [12, 21, 30, 39], luckyDays: ['Saturday', 'Friday'], goodPlanets: ['Saturn', 'Venus', 'Mercury'], friendlySigns: ['Gemini', 'Libra'], goodLagna: ['Aquarius', 'Libra'], luckyMetal: 'Iron', luckyStone: 'Blue Sapphire' },
    Pisces: {
      luckyNumbers: [2],
      goodNumbers: [2, 7, 9],
      evilNumbers: [4, 8],
      goodYears: [11, 20, 29, 38, 47],
      luckyDays: ['Sunday', 'Tuesday'],
      goodPlanets: ['Moon', 'Sun', 'Mars'],
      friendlySigns: ['Can', 'Leo', 'Sag'],
      goodLagna: ['Can', 'Lib', 'Sag', 'Aqu'],
      luckyMetal: 'Gold',
      luckyStone: 'Yellow Sapphire',
    },
  };
  return points[moonSign] || points.Gemini;
}

// ---------------------------------------------------------------------------
// Ghatak Chakra (dynamic by moon sign)
// ---------------------------------------------------------------------------
function getGhatakChakra(moonSign) {
  const ghatakMap = {
    Aries: { badDay: 'Sunday', badKaran: 'Bava', badLagna: 'Aries', badMonth: 'Kartik', badNakshatra: 'Magha', badPrahar: 1, badRasi: 'Aries', badTithi: '1, 6, 11', badYoga: 'Vishkambha', badPlanets: 'Mars' },
    Taurus: { badDay: 'Saturday', badKaran: 'Taitila', badLagna: 'Taurus', badMonth: 'Margsirsha', badNakshatra: 'Rohini', badPrahar: 2, badRasi: 'Taurus', badTithi: '2, 7, 12', badYoga: 'Shula', badPlanets: 'Venus' },
    Gemini: { badDay: 'Monday', badKaran: 'Kaulava', badLagna: 'Cancer', badMonth: 'Ashad', badNakshatra: 'Swati', badPrahar: 3, badRasi: 'Kumbh', badTithi: '2, 7, 12', badYoga: 'Parigha', badPlanets: 'Moon' },
    Cancer: { badDay: 'Wednesday', badKaran: 'Gara', badLagna: 'Libra', badMonth: 'Magha', badNakshatra: 'Anuradha', badPrahar: 4, badRasi: 'Leo', badTithi: '3, 8, 13', badYoga: 'Vyashti', badPlanets: 'Mercury' },
    Leo: { badDay: 'Saturday', badKaran: 'Vanija', badLagna: 'Capricorn', badMonth: 'Phalguna', badNakshatra: 'Dhanishta', badPrahar: 1, badRasi: 'Cancer', badTithi: '4, 9, 14', badYoga: 'Vajra', badPlanets: 'Saturn' },
    Virgo: { badDay: 'Saturday', badKaran: 'Bhadra', badLagna: 'Gemini', badMonth: 'Chaitra', badNakshatra: 'Shravana', badPrahar: 2, badRasi: 'Pisces', badTithi: '5, 10, 15', badYoga: 'Siddhi', badPlanets: 'Saturn' },
    Libra: { badDay: 'Thursday', badKaran: 'Sakuni', badLagna: 'Sagittarius', badMonth: 'Vaisakha', badNakshatra: 'Shatabhisha', badPrahar: 3, badRasi: 'Virgo', badTithi: '1, 6, 11', badYoga: 'Vyatipata', badPlanets: 'Jupiter' },
    Scorpio: { badDay: 'Friday', badKaran: 'Chatushpada', badLagna: 'Taurus', badMonth: 'Jyeshtha', badNakshatra: 'Revati', badPrahar: 4, badRasi: 'Taurus', badTithi: '2, 7, 12', badYoga: 'Variyan', badPlanets: 'Venus' },
    Sagittarius: { badDay: 'Friday', badKaran: 'Naga', badLagna: 'Pisces', badMonth: 'Ashadha', badNakshatra: 'Ashwini', badPrahar: 1, badRasi: 'Gemini', badTithi: '3, 8, 13', badYoga: 'Parigha', badPlanets: 'Venus' },
    Capricorn: { badDay: 'Tuesday', badKaran: 'Kintughna', badLagna: 'Leo', badMonth: 'Shravana', badNakshatra: 'Bharani', badPrahar: 2, badRasi: 'Leo', badTithi: '4, 9, 14', badYoga: 'Shiva', badPlanets: 'Mars' },
    Aquarius: { badDay: 'Thursday', badKaran: 'Bava', badLagna: 'Scorpio', badMonth: 'Bhadrapada', badNakshatra: 'Krittika', badPrahar: 3, badRasi: 'Sagittarius', badTithi: '5, 10, 15', badYoga: 'Siddha', badPlanets: 'Jupiter' },
    Pisces: { badDay: 'Friday', badKaran: 'Chatuspad', badLagna: 'Singha', badMonth: 'Phalgun', badNakshatra: 'Ashlesha', badPrahar: 4, badRasi: 'Kumbh', badTithi: '5, 10, 15', badYoga: 'Vajra', badPlanets: 'Venus, Mercury' },
  };
  return ghatakMap[moonSign] || ghatakMap.Gemini;
}

module.exports = {
  getSignLord,
  getAvakahadaChakra,
  getAvakahadaChakraFull: getAvakahadaChakra,
  getFavourablePoints,
  getGhatakChakra,
};