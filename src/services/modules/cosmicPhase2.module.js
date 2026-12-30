'use strict';

const sweph = require('sweph');
const { calculateKundli } = require('../astrology.service');
const { getSunriseSunset } = require('../panchang.service');
const { detectRegionProfile } = require('./cosmicPhase1.module');

const SE_GREG_CAL = 1;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;

const SE_SUN = 0;
const SE_MOON = 1;
const SE_MERCURY = 2;
const SE_VENUS = 3;
const SE_MARS = 4;
const SE_JUPITER = 5;
const SE_SATURN = 6;

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];
const SIGNS_HI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन',
];
const SIGN_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];
const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];
const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami',
  'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami',
  'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const _cache = new Map();
function getCache(key) {
  const e = _cache.get(key);
  if (!e) return null;
  if (Date.now() > e.exp) { _cache.delete(key); return null; }
  return e.val;
}
function setCache(key, val, ttlMs) {
  if (_cache.size > 120) _cache.delete(_cache.keys().next().value);
  _cache.set(key, { val, exp: Date.now() + ttlMs });
}

function norm360(d) { return ((d % 360) + 360) % 360; }
function dateToJd(dt) {
  return sweph.julday(
    dt.getUTCFullYear(),
    dt.getUTCMonth() + 1,
    dt.getUTCDate(),
    dt.getUTCHours() + dt.getUTCMinutes() / 60 + dt.getUTCSeconds() / 3600,
    SE_GREG_CAL
  );
}
function jdToUtcMs(jd) { return (jd - 2440587.5) * 86400000; }
function formatISTDate(jd) {
  const ist = new Date(jdToUtcMs(jd) + 5.5 * 3600000);
  return `${String(ist.getUTCDate()).padStart(2, '0')} ${MONTH_NAMES[ist.getUTCMonth()]} ${ist.getUTCFullYear()}`;
}
function formatISTIsoDate(jd) {
  const ist = new Date(jdToUtcMs(jd) + 5.5 * 3600000);
  return `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, '0')}-${String(ist.getUTCDate()).padStart(2, '0')}`;
}
function formatTime12h(hourFloat) {
  const norm = ((hourFloat % 24) + 24) % 24;
  let h = Math.floor(norm);
  const m = Math.round((norm - h) * 60);
  const mm = m === 60 ? 0 : m;
  if (m === 60) h = (h + 1) % 24;
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${ap}`;
}
function calcSid(jd, body) {
  sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  const r = sweph.calc_ut(jd, body, SEFLG_SIDEREAL | SEFLG_SPEED);
  const d = (r && r.data) ? r.data : [0, 0, 0, 0];
  return { lon: norm360(d[0] || 0), speed: d[3] || 0 };
}
function parseDob(str) {
  if (!str) return null;
  const m = String(str).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return null;
  return { year: parseInt(m[1], 10), month: parseInt(m[2], 10), day: parseInt(m[3], 10) };
}
function getNavamshaSignIdx(sidLon) {
  const signIdx = Math.floor(sidLon / 30);
  const degInSign = sidLon % 30;
  const pada = Math.min(8, Math.floor(degInSign / (30 / 9)));
  // Fire starts Aries(0), Earth Capricorn(9), Air Libra(6), Water Cancer(3)
  const starts = [0, 9, 6, 3];
  const base = starts[signIdx % 4];
  return (base + pada) % 12;
}

function getSafeUserKundli(params = {}) {
  const dob = parseDob(params.dateOfBirth);
  const lat = parseFloat(params.latitude || params.lat) || 28.6139;
  const lng = parseFloat(params.longitude || params.lng) || 77.2090;
  if (!dob) {
    // Fallback to noon today only when birth details haven't been saved
    const now = new Date();
    return {
      hasBirthDetails: false,
      kundli: calculateKundli({ year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate(), hour: 12, minute: 0, lat, lng }),
    };
  }
  const tob = String(params.timeOfBirth || '12:00').split(':');
  return {
    hasBirthDetails: true,
    kundli: calculateKundli({
      year: dob.year,
      month: dob.month,
      day: dob.day,
      hour: parseInt(tob[0], 10) || 12,
      minute: parseInt(tob[1], 10) || 0,
      lat,
      lng,
    }),
  };
}

// ============================================================================
// 1. PRASHNA KUNDLI (HORARY ASTROLOGY — EXACT-MOMENT YES/NO CHART)
// ============================================================================
const PRASHNA_CATEGORY_HOUSE = {
  career: { house: 10, label: 'Career & Job', hi: 'करियर एवं नौकरी' },
  business: { house: 7, label: 'Business & Partnerships', hi: 'व्यापार एवं साझेदारी' },
  love: { house: 7, label: 'Love & Marriage', hi: 'प्रेम एवं विवाह' },
  wealth: { house: 11, label: 'Money & Gains', hi: 'धन एवं लाभ' },
  health: { house: 1, label: 'Health & Recovery', hi: 'स्वास्थ्य एवं ऊर्जा' },
  travel: { house: 9, label: 'Travel & Abroad', hi: 'यात्रा एवं विदेश' },
  education: { house: 5, label: 'Study & Exams', hi: 'शिक्षा एवं परीक्षा' },
  general: { house: 9, label: 'General Question', hi: 'सामान्य प्रश्न' },
};

const NATURAL_BENEFICS = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
const NATURAL_MALEFICS = ['Saturn', 'Mars', 'Sun', 'Rahu', 'Ketu'];

function getPrashnaKundliData(params = {}) {
  const question = String(params.question || '').trim() || 'Will my current wish succeed?';
  const category = String(params.category || 'general').toLowerCase();
  const catInfo = PRASHNA_CATEGORY_HOUSE[category] || PRASHNA_CATEGORY_HOUSE.general;
  const lat = parseFloat(params.latitude || params.lat) || 28.6139;
  const lng = parseFloat(params.longitude || params.lng) || 77.2090;
  const placeName = params.placeName || '';

  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 3600000);
  const k = calculateKundli({
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1,
    day: ist.getUTCDate(),
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
    lat,
    lng,
    timezone: 5.5,
  });

  const lagnaIdx = SIGNS.indexOf(k.lagna);
  const moonIdx = SIGNS.indexOf(k.moonSign);
  const moonHouse = ((moonIdx - lagnaIdx + 12) % 12) + 1;

  const lagnaLord = SIGN_LORDS[lagnaIdx] || 'Mars';
  const karyeshSignIdx = (lagnaIdx + catInfo.house - 1) % 12;
  const karyeshLord = SIGN_LORDS[karyeshSignIdx] || 'Jupiter';

  const planets = Array.isArray(k.planetaryPositions) ? k.planetaryPositions : [];
  const findPlanet = (name) => planets.find((p) => String(p.name || p.planet).toLowerCase() === name.toLowerCase());

  const pLagnaLord = findPlanet(lagnaLord);
  const pKaryesh = findPlanet(karyeshLord);

  const lHouse = pLagnaLord?.house || 1;
  const kHouse = pKaryesh?.house || catInfo.house;

  // Compute classical Tajika / Prashna strength score (0-100)
  let score = 50;
  const reasons = [];

  if ([1, 4, 7, 10, 5, 9, 11].includes(lHouse)) {
    score += 12;
    reasons.push(`Lagna lord ${lagnaLord} is strongly placed in House ${lHouse}.`);
  } else if ([6, 8, 12].includes(lHouse)) {
    score -= 12;
    reasons.push(`Lagna lord ${lagnaLord} sits in dusthana House ${lHouse}, signaling delays.`);
  }

  if ([1, 4, 7, 10, 5, 9, 11, 2].includes(kHouse)) {
    score += 14;
    reasons.push(`Significator (${catInfo.house}th lord ${karyeshLord}) is well placed in House ${kHouse}.`);
  } else if ([6, 8, 12].includes(kHouse)) {
    score -= 14;
    reasons.push(`${catInfo.house}th lord ${karyeshLord} is in House ${kHouse} — patience required.`);
  }

  if ([1, 4, 5, 7, 9, 10, 11].includes(moonHouse)) {
    score += 10;
    reasons.push(`Prashna Moon in House ${moonHouse} supports positive momentum.`);
  } else if ([6, 8, 12].includes(moonHouse)) {
    score -= 10;
    reasons.push(`Moon in House ${moonHouse} asks for emotional clarity & verification.`);
  }

  // Benefics in Kendra/Trikona/11th vs Malefics in target house
  const beneficsInTarget = planets.filter((p) => p.house === catInfo.house && NATURAL_BENEFICS.includes(p.name || p.planet));
  const maleficsInTarget = planets.filter((p) => p.house === catInfo.house && NATURAL_MALEFICS.includes(p.name || p.planet));
  if (beneficsInTarget.length > 0) {
    score += 10;
    reasons.push(`Benefic ${beneficsInTarget.map((p) => p.name || p.planet).join(', ')} blesses House ${catInfo.house}.`);
  }
  if (maleficsInTarget.length > 0) {
    score -= 6;
    reasons.push(`${maleficsInTarget.map((p) => p.name || p.planet).join(', ')} in House ${catInfo.house} adds friction.`);
  }

  // Ithasala-like angular proximity between Lagna Lord and Karyesh
  if (pLagnaLord && pKaryesh) {
    const lonA = Number(pLagnaLord.longitude || 0);
    const lonB = Number(pKaryesh.longitude || 0);
    const diff = Math.abs(((lonA - lonB + 540) % 360) - 180);
    const houseGap = Math.abs(lHouse - kHouse);
    if (houseGap === 0 || houseGap === 6 || diff <= 12) {
      score += 8;
      reasons.push(`Strong mutual connection (Yoga) between ${lagnaLord} & ${karyeshLord}.`);
    }
  }

  score = Math.max(18, Math.min(95, score));

  let verdict = 'YES — Favourable';
  let verdictHi = 'हाँ — समय अनुकूल है';
  let timing = 'Within 1–4 weeks';
  if (score >= 72) {
    verdict = 'YES — Strong Possibility';
    verdictHi = 'हाँ — प्रबल सफलता योग';
    timing = 'Quick progress (days to 3 weeks)';
  } else if (score >= 58) {
    verdict = 'LIKELY — With Effort';
    verdictHi = 'सम्भव — प्रयास से सिद्धि';
    timing = '3–8 weeks with steady focus';
  } else if (score >= 44) {
    verdict = 'WAIT — Mixed Signals';
    verdictHi = 'प्रतीक्षा करें — मध्यम योग';
    timing = 'Re-evaluate after 1 lunar month';
  } else {
    verdict = 'NO / DELAYED — Caution';
    verdictHi = 'अभी कठिन — विलंब सम्भव';
    timing = 'Postpone major commitment right now';
  }

  return {
    question,
    category,
    categoryLabel: catInfo.label,
    categoryHindi: catInfo.hi,
    castTimeIST: `${String(ist.getUTCDate()).padStart(2, '0')} ${MONTH_NAMES[ist.getUTCMonth()]} ${ist.getUTCFullYear()}, ${formatTime12h(ist.getUTCHours() + ist.getUTCMinutes() / 60)}`,
    prashnaLagna: `${k.lagna} (${SIGNS_HI[lagnaIdx] || ''})`,
    moonSign: `${k.moonSign} (${SIGNS_HI[moonIdx] || ''})`,
    nakshatra: k.nakshatra,
    lagnaLord,
    targetHouse: catInfo.house,
    karyeshLord,
    confidenceScore: score,
    verdict,
    verdictHindi: verdictHi,
    timing,
    reasons,
    planets: planets.slice(0, 9).map((p) => ({
      name: p.name || p.planet,
      sign: p.sign,
      house: p.house,
      degree: Number(Number(p.degree || 0).toFixed(1)),
    })),
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

// ============================================================================
// 2. RATNA (GEMSTONE) & RUDRAKSHA RECOMMENDER + WEARING MUHURAT
// ============================================================================
const PLANET_GEM_DATA = {
  Sun: {
    gem: 'Ruby (Manik)', hindi: 'माणिक्य', upratna: 'Red Garnet / Sunela',
    metal: 'Gold or Copper', finger: 'Ring Finger (Right Hand)',
    day: 'Sunday', hora: 'Morning Sun Hora (within 1 hr of sunrise)',
    mantra: 'Om Hraam Hreem Hraum Sah Suryaya Namah (108x)',
    rudraksha: '1 Mukhi or 12 Mukhi Rudraksha',
  },
  Moon: {
    gem: 'Pearl (Moti)', hindi: 'मोती', upratna: 'Moonstone (Chandrakant)',
    metal: 'Silver', finger: 'Little Finger (Right Hand)',
    day: 'Monday', hora: 'Morning Moon Hora (Shukla Paksha)',
    mantra: 'Om Shraam Shreem Shraum Sah Chandraya Namah (108x)',
    rudraksha: '2 Mukhi Rudraksha',
  },
  Mars: {
    gem: 'Red Coral (Moonga)', hindi: 'मूंगा', upratna: 'Carnelian',
    metal: 'Gold or Copper', finger: 'Ring Finger (Right Hand)',
    day: 'Tuesday', hora: 'Morning Mars Hora',
    mantra: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah (108x)',
    rudraksha: '3 Mukhi Rudraksha',
  },
  Mercury: {
    gem: 'Emerald (Panna)', hindi: 'पन्ना', upratna: 'Peridot / Green Onyx',
    metal: 'Gold or Silver', finger: 'Little Finger (Right Hand)',
    day: 'Wednesday', hora: 'Morning Mercury Hora',
    mantra: 'Om Braam Breem Braum Sah Budhaya Namah (108x)',
    rudraksha: '4 Mukhi Rudraksha',
  },
  Jupiter: {
    gem: 'Yellow Sapphire (Pukhraj)', hindi: 'पुखराज', upratna: 'Citrine (Sunela)',
    metal: 'Gold or Panchdhatu', finger: 'Index Finger (Right Hand)',
    day: 'Thursday', hora: 'Morning Jupiter Hora',
    mantra: 'Om Graam Greem Graum Sah Gurave Namah (108x)',
    rudraksha: '5 Mukhi Rudraksha',
  },
  Venus: {
    gem: 'Diamond / White Sapphire', hindi: 'हीरा / सफेद पुखराज', upratna: 'Opal / Zircon',
    metal: 'Silver or Platinum', finger: 'Middle or Ring Finger',
    day: 'Friday', hora: 'Morning Venus Hora',
    mantra: 'Om Draam Dreem Draum Sah Shukraya Namah (108x)',
    rudraksha: '6 Mukhi Rudraksha',
  },
  Saturn: {
    gem: 'Blue Sapphire (Neelam)', hindi: 'नीलम (परीक्षण बाद)', upratna: 'Amethyst (Jamunia)',
    metal: 'Silver or Panchdhatu', finger: 'Middle Finger (Right Hand)',
    day: 'Saturday', hora: 'Evening Saturn Hora',
    mantra: 'Om Praam Preem Praum Sah Shanicharaya Namah (108x)',
    rudraksha: '7 Mukhi Rudraksha',
  },
};

function getGemstoneAndRudrakshaData(params = {}) {
  const { hasBirthDetails, kundli } = getSafeUserKundli(params);
  const lagnaIdx = Math.max(0, SIGNS.indexOf(kundli.lagna));
  const lordOf = (houseNum) => SIGN_LORDS[(lagnaIdx + houseNum - 1) % 12];

  const lagnaLord = lordOf(1);
  const fifthLord = lordOf(5);
  const ninthLord = lordOf(9);

  // Dusthana lords (6, 8, 12) unless they also own Lagna/5/9
  const safeSet = new Set([lagnaLord, fifthLord, ninthLord]);
  const avoidLords = Array.from(new Set([lordOf(6), lordOf(8), lordOf(12)])).filter((p) => !safeSet.has(p));

  const recs = [
    { role: 'Life Stone (Lagna Lord)', roleHi: 'जीवन रत्न (लग्नेश)', planet: lagnaLord, houseOwned: 1, ...PLANET_GEM_DATA[lagnaLord] },
    ...(fifthLord !== lagnaLord ? [{ role: 'Vidya / Wealth Stone (5th Lord)', roleHi: 'विद्या व समृद्धि रत्न', planet: fifthLord, houseOwned: 5, ...PLANET_GEM_DATA[fifthLord] }] : []),
    ...(ninthLord !== lagnaLord && ninthLord !== fifthLord ? [{ role: 'Bhagya Stone (9th Lord)', roleHi: 'भाग्य रत्न (नवमेश)', planet: ninthLord, houseOwned: 9, ...PLANET_GEM_DATA[ninthLord] }] : []),
  ];

  const avoidGems = avoidLords.map((p) => ({
    planet: p,
    gem: PLANET_GEM_DATA[p]?.gem || p,
    reason: `Rules a Dusthana house (6th/8th/12th) for ${kundli.lagna} Lagna — wear only under expert astrologer review.`,
  }));

  return {
    hasBirthDetails,
    lagna: `${kundli.lagna} (${SIGNS_HI[lagnaIdx]})`,
    moonSign: kundli.moonSign,
    nakshatra: kundli.nakshatra,
    recommendations: recs,
    avoidGemstones: avoidGems,
    primaryRudraksha: PLANET_GEM_DATA[lagnaLord]?.rudraksha || '5 Mukhi Rudraksha',
    wearingNote: 'Always energize in raw milk & Ganga jal, chant the Beej Mantra 108 times, and wear Blue Sapphire (Neelam) / Cat’s Eye only after a 3-day trial.',
    regionProfile: detectRegionProfile(params.placeName, parseFloat(params.latitude || 28.6139), parseFloat(params.longitude || 77.2090)),
  };
}

// ============================================================================
// 3. VRAT & UPVAS COMPANION (EKADASHI PARANA, PRADOSH, SANKASHTI, ROHINI)
// ============================================================================
function estimateMoonriseHour(sunriseHour, elongationDeg) {
  // Moon rises ~50 min later per 12° of elongation from Sun
  const hoursAfterSunrise = (elongationDeg / 360) * 24;
  return ((sunriseHour + hoursAfterSunrise) % 24 + 24) % 24;
}

const VRAT_INFO = {
  Ekadashi: {
    hindi: 'एकादशी व्रत',
    katha: 'Dedicated to Lord Vishnu — clears past karma and brings inner peace, clarity & spiritual elevation.',
    guide: 'Fasting (Phalahar/Nirjala), Vishnu Sahasranama or Om Namo Bhagavate Vasudevaya. Break fast strictly in Dwadashi Parana window.',
  },
  Pradosh: {
    hindi: 'प्रदोष व्रत',
    katha: 'Sacred to Lord Shiva & Mata Parvati during twilight (Pradosh Kaal) for strength, harmony & obstacle removal.',
    guide: 'Light a diya at sunset, offer water & Bilva leaves to Shivling, chant Om Namah Shivaya.',
  },
  Sankashti: {
    hindi: 'संकष्टी चतुर्थी',
    katha: 'Lord Ganesha fast on Krishna Paksha Chaturthi — removes hurdles and brings wisdom & prosperity.',
    guide: 'Fast through the day and break only after sighting & offering Arghya to the rising Moon.',
  },
  Purnima: {
    hindi: 'पूर्णिमा व्रत',
    katha: 'Full Moon day ideal for Satyanarayan Puja, charity, gratitude & calm meditation.',
    guide: 'Donate white items (rice/milk/cloth) and offer Arghya to Chandra Dev at dusk.',
  },
  Amavasya: {
    hindi: 'अमावस्या',
    katha: 'New Moon day for ancestor remembrance (Pitru Tarpan), grounding & starting fresh intentions.',
    guide: 'Offer water & sesame for ancestors, light a diya facing South in the evening.',
  },
  'Rohini Vrat': {
    hindi: 'रोहिणी व्रत (जैन)',
    katha: 'Highly auspicious Jain fast observed when Moon transits Rohini Nakshatra for peace, forgiveness & family harmony.',
    guide: 'Recite Navkar Mantra, practice ahimsa & avoid eating after sunset (Chauvihar).',
  },
  'Jain Ashtami': {
    hindi: 'जैन अष्टमी / चौदस पर्व',
    katha: 'Sacred Jain Parva tithi for Swadhyay, Samayik, Pratikraman and simple sattvic food.',
    guide: 'Observe Ayambil/Ekasana or avoid green leafy vegetables (Hari) on Ashtami & Chaturdashi.',
  },
};

function getVratAndUpvasData(params = {}) {
  const lat = parseFloat(params.latitude || params.lat) || 28.6139;
  const lng = parseFloat(params.longitude || params.lng) || 77.2090;
  const placeName = params.placeName || '';
  const region = detectRegionProfile(placeName, lat, lng);
  const calendarType = params.calendarType || region.calendarKey;

  const now = new Date();
  const jdBase = dateToJd(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 1, 30, 0))); // ~7 AM IST
  const cacheKey = `vrat_${formatISTIsoDate(jdBase)}_${Math.round(lat * 10)}_${Math.round(lng * 10)}_${calendarType}`;
  const cached = getCache(cacheKey);
  if (cached) return cached;

  const events = [];
  for (let d = 0; d < 60; d++) {
    const jd = jdBase + d;
    const istDate = new Date(jdToUtcMs(jd) + 5.5 * 3600000);
    const y = istDate.getUTCFullYear();
    const mo = istDate.getUTCMonth() + 1;
    const day = istDate.getUTCDate();
    const dateIso = formatISTIsoDate(jd);
    const dateDisp = formatISTDate(jd);

    const sunT = getSunriseSunset(y, mo, day, lat, lng, 5.5);
    const srJd = sunT.sunriseJd;
    const ssJd = sunT.sunsetJd;

    const diffSr = norm360(calcSid(srJd, SE_MOON).lon - calcSid(srJd, SE_SUN).lon);
    const tithiSr = Math.floor(diffSr / 12) % 30;
    const tithiName = TITHI_NAMES[tithiSr];
    const isShukla = tithiSr < 15;

    const diffSs = norm360(calcSid(ssJd, SE_MOON).lon - calcSid(ssJd, SE_SUN).lon);
    const tithiSs = Math.floor(diffSs / 12) % 30;

    const nakIdx = Math.floor(calcSid(srJd, SE_MOON).lon / (360 / 27)) % 27;

    // Ekadashi
    if (tithiSr === 10 || tithiSr === 25) {
      const nextDate = new Date(Date.UTC(y, mo - 1, day + 1));
      const nextSr = getSunriseSunset(nextDate.getUTCFullYear(), nextDate.getUTCMonth() + 1, nextDate.getUTCDate(), lat, lng, 5.5);
      const paranaEnd = nextSr.sunriseHour + 2.25;
      events.push({
        type: 'Ekadashi',
        title: `${isShukla ? 'Shukla' : 'Krishna'} Ekadashi`,
        hindi: VRAT_INFO.Ekadashi.hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Parana (next day): ${formatTime12h(nextSr.sunriseHour + 0.15)} - ${formatTime12h(paranaEnd)}`,
        priority: 1,
        ...VRAT_INFO.Ekadashi,
      });
    }

    // Pradosh (Trayodashi at Sunset)
    if (tithiSs === 12 || tithiSs === 27) {
      events.push({
        type: 'Pradosh',
        title: `${tithiSs < 15 ? 'Shukla' : 'Krishna'} Pradosh Vrat`,
        hindi: VRAT_INFO.Pradosh.hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Pradosh Puja: ${formatTime12h(sunT.sunsetHour - 0.5)} - ${formatTime12h(sunT.sunsetHour + 1.5)}`,
        priority: region.key === 'south' ? 1 : 2,
        ...VRAT_INFO.Pradosh,
      });
    }

    // Sankashti Chaturthi (Krishna Chaturthi)
    if (tithiSr === 18 || tithiSs === 18) {
      const moonriseHr = estimateMoonriseHour(sunT.sunriseHour, diffSs);
      events.push({
        type: 'Sankashti',
        title: 'Sankashti Chaturthi',
        hindi: VRAT_INFO.Sankashti.hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Est. Moonrise: ~${formatTime12h(moonriseHr)}`,
        priority: region.key === 'west' ? 1 : 2,
        ...VRAT_INFO.Sankashti,
      });
    }

    // Purnima / Amavasya
    if (tithiSr === 14) {
      events.push({
        type: 'Purnima',
        title: 'Purnima Vrat',
        hindi: VRAT_INFO.Purnima.hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Sunrise: ${formatTime12h(sunT.sunriseHour)} • Sunset: ${formatTime12h(sunT.sunsetHour)}`,
        priority: region.key === 'east' ? 1 : 3,
        ...VRAT_INFO.Purnima,
      });
    } else if (tithiSr === 29) {
      events.push({
        type: 'Amavasya',
        title: 'Amavasya',
        hindi: VRAT_INFO.Amavasya.hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Tarpan Time: ${formatTime12h(sunT.sunriseHour)} - 12:30 PM`,
        priority: region.key === 'east' ? 1 : 3,
        ...VRAT_INFO.Amavasya,
      });
    }

    // Jain Rohini Vrat (Moon in Rohini Nakshatra index 3)
    if (nakIdx === 3) {
      events.push({
        type: 'Rohini Vrat',
        title: 'Rohini Vrat (Jain)',
        hindi: VRAT_INFO['Rohini Vrat'].hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Sunset (Chauvihar): ${formatTime12h(sunT.sunsetHour)}`,
        priority: calendarType === 'jainViraNirvana' ? 1 : 4,
        ...VRAT_INFO['Rohini Vrat'],
      });
    }

    // Jain Ashtami / Chaturdashi when Jain mode selected
    if (calendarType === 'jainViraNirvana' && (tithiName === 'Ashtami' || tithiName === 'Chaturdashi')) {
      events.push({
        type: 'Jain Parva',
        title: `${isShukla ? 'Shukla' : 'Krishna'} ${tithiName} (Jain)`,
        hindi: VRAT_INFO['Jain Ashtami'].hindi,
        date: dateIso,
        displayDate: dateDisp,
        daysAway: d,
        timingLabel: `Chauvihar by ${formatTime12h(sunT.sunsetHour)}`,
        priority: 1,
        ...VRAT_INFO['Jain Ashtami'],
      });
    }
  }

  // Deduplicate by date+type
  const seen = new Set();
  const unique = events.filter((e) => {
    const k = `${e.date}_${e.type}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  unique.sort((a, b) => a.daysAway - b.daysAway || a.priority - b.priority);

  const result = {
    calendarType,
    regionProfile: region,
    totalUpcoming: unique.length,
    vrats: unique.slice(0, 24),
  };
  setCache(cacheKey, result, 6 * 3600000);
  return result;
}

// ============================================================================
// 4. ISHTA DEVTA (ATMAKARAKA D-1 / D-9 KARAKAMSA)
// ============================================================================
const ISHTA_DEITY_MAP = {
  Sun: { deity: 'Lord Rama / Surya Narayan', hindi: 'भगवान श्री राम / सूर्य नारायण', mantra: 'Om Sri Ramaya Namah', day: 'Sunday', offering: 'Water with kumkum & red flowers at sunrise' },
  Moon: { deity: 'Lord Shiva / Maa Gauri', hindi: 'भगवान शिव / माँ गौरी', mantra: 'Om Namah Shivaya', day: 'Monday', offering: 'Milk, white flowers & Bilva patra' },
  Mars: { deity: 'Lord Hanuman / Kartikeya', hindi: 'श्री हनुमान जी / कार्तिकेय', mantra: 'Om Ham Hanumate Namah', day: 'Tuesday', offering: 'Sindoor, jaggery & Hanuman Chalisa' },
  Mercury: { deity: 'Lord Vishnu / Sri Krishna', hindi: 'भगवान विष्णु / श्री कृष्ण', mantra: 'Om Namo Bhagavate Vasudevaya', day: 'Wednesday', offering: 'Tulsi leaves & yellow sweets' },
  Jupiter: { deity: 'Lord Brihaspati / Dakshinamurti / Guru', hindi: 'भगवान बृहस्पति / गुरुदेव', mantra: 'Om Brim Brihaspataye Namah', day: 'Thursday', offering: 'Chana dal, turmeric & yellow flowers' },
  Venus: { deity: 'Maa Lakshmi / Maa Durga', hindi: 'माँ लक्ष्मी / माँ दुर्गा', mantra: 'Om Shreem Mahalakshmyai Namah', day: 'Friday', offering: 'Lotus/white flowers, kheer & diya' },
  Saturn: { deity: 'Lord Shani / Lord Shiva (Mahakal)', hindi: 'श्री शनिदेव / महाकाल शिव', mantra: 'Om Sham Shanicharaya Namah', day: 'Saturday', offering: 'Sesame oil diya & service to the needy' },
};

function getIshtaDevtaData(params = {}) {
  const { hasBirthDetails, kundli } = getSafeUserKundli(params);
  const planets = (Array.isArray(kundli.planetaryPositions) ? kundli.planetaryPositions : []).filter((p) =>
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.name || p.planet)
  );

  let ak = { name: 'Sun', longitude: 0, degreeInSign: 0 };
  for (const p of planets) {
    const lon = Number(p.longitude || 0);
    const degInSign = lon % 30;
    if (degInSign >= ak.degreeInSign) {
      ak = { name: p.name || p.planet, longitude: lon, degreeInSign: degInSign };
    }
  }

  const akNavamshaIdx = getNavamshaSignIdx(ak.longitude);
  const ishtaHouseSignIdx = (akNavamshaIdx + 11) % 12; // 12th from Karakamsa
  const ishtaPlanet = SIGN_LORDS[ishtaHouseSignIdx] || 'Jupiter';
  const palanaHouseSignIdx = (akNavamshaIdx + 5) % 12; // 6th from Karakamsa
  const palanaPlanet = SIGN_LORDS[palanaHouseSignIdx] || 'Venus';

  return {
    hasBirthDetails,
    atmakaraka: {
      planet: ak.name,
      degreeInSign: Number(ak.degreeInSign.toFixed(2)),
      soulLesson: `Your highest-degree planet is ${ak.name}, guiding your soul’s core karmic evolution.`,
    },
    karakamsaSign: `${SIGNS[akNavamshaIdx]} (${SIGNS_HI[akNavamshaIdx]})`,
    ishtaPlanet,
    ishtaDevta: ISHTA_DEITY_MAP[ishtaPlanet] || ISHTA_DEITY_MAP.Jupiter,
    palanaPlanet,
    palanaDevta: ISHTA_DEITY_MAP[palanaPlanet] || ISHTA_DEITY_MAP.Venus,
    practiceNote: 'Spend 5 quiet minutes daily chanting your Ishta Devta mantra and mark your Sadhana Streak below.',
  };
}

// ============================================================================
// 5. 12-MONTH CAREER & WEALTH TIMING HEATMAP
// ============================================================================
const VIMSHOTTARI_ORDER = [
  { planet: 'Ketu', years: 7 }, { planet: 'Venus', years: 20 }, { planet: 'Sun', years: 6 },
  { planet: 'Moon', years: 10 }, { planet: 'Mars', years: 7 }, { planet: 'Rahu', years: 18 },
  { planet: 'Jupiter', years: 16 }, { planet: 'Saturn', years: 19 }, { planet: 'Mercury', years: 17 },
];

function getApproxCurrentMahadasha(moonLon, dobStr) {
  const dob = parseDob(dobStr);
  if (!dob) return { lord: 'Jupiter', tip: 'Wisdom & growth focus' };
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan) % 27;
  const startIdx = nakIdx % 9;
  const fracUsed = (moonLon % nakSpan) / nakSpan;
  const birthDate = new Date(Date.UTC(dob.year, dob.month - 1, dob.day));
  let ageYears = (Date.now() - birthDate.getTime()) / (365.2425 * 86400000);
  if (ageYears < 0) ageYears = 0;

  let rem = VIMSHOTTARI_ORDER[startIdx].years * (1 - fracUsed);
  if (ageYears < rem) return { lord: VIMSHOTTARI_ORDER[startIdx].planet };
  ageYears -= rem;

  let idx = (startIdx + 1) % 9;
  for (let i = 0; i < 12; i++) {
    const yrs = VIMSHOTTARI_ORDER[idx].years;
    if (ageYears < yrs) return { lord: VIMSHOTTARI_ORDER[idx].planet };
    ageYears -= yrs;
    idx = (idx + 1) % 9;
  }
  return { lord: 'Jupiter' };
}

function getTimingHeatmapData(params = {}) {
  const { hasBirthDetails, kundli } = getSafeUserKundli(params);
  const moonSignIdx = Math.max(0, SIGNS.indexOf(kundli.moonSign));
  const lagnaIdx = Math.max(0, SIGNS.indexOf(kundli.lagna));
  const dasha = getApproxCurrentMahadasha(Number(kundli.moonLongitude || 0), params.dateOfBirth);

  const now = new Date();
  const months = [];

  for (let m = 0; m < 12; m++) {
    const targetDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + m, 15, 6, 0, 0));
    const jd = dateToJd(targetDate);
    const jupSign = Math.floor(calcSid(jd, SE_JUPITER).lon / 30);
    const satSign = Math.floor(calcSid(jd, SE_SATURN).lon / 30);
    const sunSign = Math.floor(calcSid(jd, SE_SUN).lon / 30);
    const marsSign = Math.floor(calcSid(jd, SE_MARS).lon / 30);

    const jupH = ((jupSign - moonSignIdx + 12) % 12) + 1;
    const satH = ((satSign - moonSignIdx + 12) % 12) + 1;
    const sunH = ((sunSign - moonSignIdx + 12) % 12) + 1;
    const marsH = ((marsSign - moonSignIdx + 12) % 12) + 1;
    const jupFromLagna = ((jupSign - lagnaIdx + 12) % 12) + 1;

    let career = 56;
    if ([3, 6, 10, 11].includes(sunH)) career += 16;
    if ([3, 6, 11].includes(satH)) career += 14;
    if ([2, 5, 7, 9, 11].includes(jupH)) career += 12;
    if ([1, 5, 9, 10, 11].includes(jupFromLagna)) career += 8;
    if ([1, 4, 8, 12].includes(satH)) career -= 10;
    if ([8, 12].includes(sunH)) career -= 8;

    let wealth = 55;
    if ([2, 5, 9, 11].includes(jupH)) wealth += 20;
    if ([3, 6, 11].includes(marsH)) wealth += 12;
    if ([3, 6, 11].includes(satH)) wealth += 10;
    if ([6, 8, 12].includes(jupH)) wealth -= 12;
    if ([1, 2, 8].includes(satH)) wealth -= 6;

    career = Math.max(32, Math.min(96, Math.round(career)));
    wealth = Math.max(32, Math.min(96, Math.round(wealth)));
    const overall = Math.round((career + wealth) / 2);

    const status = overall >= 75 ? 'Peak' : overall >= 58 ? 'Steady' : 'Caution';
    const highlight =
      overall >= 75
        ? `Strong push: Jupiter H${jupH} & Sun H${sunH} align — great for launches, growth & investments.`
        : overall >= 58
          ? `Balanced month: Jupiter in ${SIGNS[jupSign]} (H${jupH}) supports steady discipline.`
          : `Consolidation month: Saturn H${satH} advises avoiding risky switches or impulsive spends.`;

    months.push({
      monthLabel: `${MONTH_NAMES[targetDate.getUTCMonth()]} ${targetDate.getUTCFullYear()}`,
      year: targetDate.getUTCFullYear(),
      month: targetDate.getUTCMonth() + 1,
      overallScore: overall,
      careerScore: career,
      wealthScore: wealth,
      status,
      jupiterSign: SIGNS[jupSign],
      saturnSign: SIGNS[satSign],
      highlight,
    });
  }

  return {
    hasBirthDetails,
    moonSign: kundli.moonSign,
    lagna: kundli.lagna,
    currentMahadasha: dasha.lord,
    months,
    regionProfile: detectRegionProfile(params.placeName, parseFloat(params.latitude || 28.6139), parseFloat(params.longitude || 77.2090)),
  };
}

module.exports = {
  getPrashnaKundliData,
  getGemstoneAndRudrakshaData,
  getVratAndUpvasData,
  getIshtaDevtaData,
  getTimingHeatmapData,
};
