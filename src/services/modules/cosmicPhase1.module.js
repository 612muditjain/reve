'use strict';

const sweph = require('sweph');
const { getTodayPanchang } = require('../panchang.service');
const { calculateKundli } = require('../astrology.service');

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
const SE_TRUE_NODE = 11;

const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const SIGNS_HI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// In-memory TTL cache to keep heavy ephemeris scans ultra fast under load
const _cache = new Map();
function getCache(key) {
  const entry = _cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.exp) {
    _cache.delete(key);
    return null;
  }
  return entry.val;
}
function setCache(key, val, ttlMs) {
  if (_cache.size > 120) {
    const firstKey = _cache.keys().next().value;
    _cache.delete(firstKey);
  }
  _cache.set(key, { val, exp: Date.now() + ttlMs });
}

function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function dateToJd(dateObj) {
  const y = dateObj.getUTCFullYear();
  const m = dateObj.getUTCMonth() + 1;
  const d = dateObj.getUTCDate();
  const hr =
    dateObj.getUTCHours() +
    dateObj.getUTCMinutes() / 60 +
    dateObj.getUTCSeconds() / 3600;
  return sweph.julday(y, m, d, hr, SE_GREG_CAL);
}

function jdToUtcMs(jd) {
  return (jd - 2440587.5) * 86400000;
}

function formatISTDate(jd) {
  const ist = new Date(jdToUtcMs(jd) + 5.5 * 3600000);
  const d = String(ist.getUTCDate()).padStart(2, '0');
  const mo = MONTH_NAMES[ist.getUTCMonth()];
  const y = ist.getUTCFullYear();
  return `${d} ${mo} ${y}`;
}

function formatISTDateTime(jd) {
  const ist = new Date(jdToUtcMs(jd) + 5.5 * 3600000);
  const d = String(ist.getUTCDate()).padStart(2, '0');
  const mo = MONTH_NAMES[ist.getUTCMonth()];
  const y = ist.getUTCFullYear();
  let h = ist.getUTCHours();
  const min = String(ist.getUTCMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${d} ${mo} ${y}, ${String(h).padStart(2, '0')}:${min} ${ap}`;
}

function calcSidereal(jd, body) {
  sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  const r = sweph.calc_ut(jd, body, SEFLG_SIDEREAL | SEFLG_SPEED);
  const data = r && r.data ? r.data : [0, 0, 0, 0];
  return {
    lon: norm360(data[0] || 0),
    lat: data[1] || 0,
    speed: data[3] || 0,
  };
}

function calcTropical(jd, body) {
  const r = sweph.calc_ut(jd, body, SEFLG_SPEED);
  const data = r && r.data ? r.data : [0, 0, 0, 0];
  return {
    lon: norm360(data[0] || 0),
    lat: data[1] || 0,
    speed: data[3] || 0,
  };
}

function parseDobString(str) {
  if (!str) return null;
  const m = String(str).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return null;
  return {
    year: parseInt(m[1], 10),
    month: parseInt(m[2], 10),
    day: parseInt(m[3], 10),
  };
}

// Region-based priority helper (reuses India regional geography conventions)
function detectRegionProfile(placeName = '', lat = 28.6139, lng = 77.2090) {
  const p = String(placeName || '').toLowerCase();
  if (
    /bengal|kolkata|calcutta|howrah|siliguri|assam|guwahati|tripura|odisha|bhubaneswar/.test(p) ||
    (lat >= 21.5 && lat <= 27.5 && lng >= 85.8 && lng <= 92.8)
  ) {
    return {
      key: 'east',
      label: 'East India (Bangabda)',
      calendarKey: 'bengaliBangabda',
      highlights: ['Grahan & Sutak', 'Panchak & Bhadra', 'Gochar', 'Disha Shool'],
    };
  }
  if (
    /gujarat|ahmedabad|surat|vadodara|rajkot|maharashtra|mumbai|pune|nagpur|goa|nashik/.test(p) ||
    (lat >= 15.6 && lat <= 24.7 && lng >= 68.1 && lng <= 76.5)
  ) {
    return {
      key: 'west',
      label: 'West India (Amanta)',
      calendarKey: 'shakaAmanta',
      highlights: ['Gochar & Sade Sati', 'Bhadra & Panchak', 'Disha Shool', 'Retrograde'],
    };
  }
  if (
    /tamil|chennai|karnataka|bengaluru|bangalore|kerala|kochi|hyderabad|telangana|andhra/.test(p) ||
    lat < 17.5
  ) {
    return {
      key: 'south',
      label: 'South India (Amanta / Solar)',
      calendarKey: 'shakaAmanta',
      highlights: ['Tara & Chandra Bala', 'Retrograde & Grahan', 'Disha Shool', 'Panchak'],
    };
  }
  return {
    key: 'north',
    label: 'North India (Vikram Samvat)',
    calendarKey: 'vikramPurnimanta',
    highlights: ['Gochar & Sade Sati', 'Panchak & Bhadra', 'Disha Shool', 'Grahan & Sutak'],
  };
}

// ============================================================================
// 1. DAILY GOCHAR (TRANSITS) + TARA/CHANDRA BALA + SHANI SADE SATI / DHAIYA
// ============================================================================
const GOCHAR_BENEFIC_HOUSES = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

const PLANET_HI = {
  Sun: 'सूर्य',
  Moon: 'चन्द्र',
  Mars: 'मंगल',
  Mercury: 'बुध',
  Jupiter: 'गुरु',
  Venus: 'शुक्र',
  Saturn: 'शनि',
  Rahu: 'राहु',
  Ketu: 'केतु',
};

const TARA_NAMES = [
  { name: 'Janma', hi: 'जन्म तारा', good: false, effect: 'Mixed energy — avoid big risks today.' },
  { name: 'Sampat', hi: 'सम्पत तारा', good: true, effect: 'Prosperity, gains & smooth progress.' },
  { name: 'Vipat', hi: 'विपत तारा', good: false, effect: 'Caution advised — double check decisions.' },
  { name: 'Kshema', hi: 'क्षेम तारा', good: true, effect: 'Safety, wellbeing & peace of mind.' },
  { name: 'Pratyak', hi: 'प्रत्यक तारा', good: false, effect: 'Minor delays possible — stay patient.' },
  { name: 'Sadhana', hi: 'साधना तारा', good: true, effect: 'Best for hard work, mantra & achievements.' },
  { name: 'Naidhana', hi: 'नैधन तारा', good: false, effect: 'Low luck — stick to routine tasks.' },
  { name: 'Mitra', hi: 'मित्रा तारा', good: true, effect: 'Helpful people, teamwork & harmony.' },
  { name: 'Parama Mitra', hi: 'परम मित्र तारा', good: true, effect: 'Supreme support, blessing & success.' },
];

function findSaturnExitDate(startJd, currentSignIdx) {
  let jd = startJd;
  // Scan forward up to 3.2 years in 15-day steps
  for (let i = 0; i < 80; i++) {
    jd += 15;
    const s = Math.floor(calcSidereal(jd, SE_SATURN).lon / 30);
    if (s !== currentSignIdx) {
      let lo = jd - 15;
      let hi = jd;
      for (let b = 0; b < 8; b++) {
        const mid = (lo + hi) / 2;
        if (Math.floor(calcSidereal(mid, SE_SATURN).lon / 30) === currentSignIdx) lo = mid;
        else hi = mid;
      }
      return formatISTDate(hi);
    }
  }
  return null;
}

function getGocharData(params = {}) {
  const { dateOfBirth, timeOfBirth = '12:00', lat = 28.6139, lng = 77.2090, placeName = '' } = params;
  const now = new Date();
  const jdNow = dateToJd(now);

  let natalMoonSignIdx = 0;
  let natalMoonNakIdx = 0;
  let hasBirthDetails = false;

  const parsedDob = parseDobString(dateOfBirth);
  if (parsedDob) {
    try {
      const tob = String(timeOfBirth || '12:00').split(':');
      const k = calculateKundli({
        year: parsedDob.year,
        month: parsedDob.month,
        day: parsedDob.day,
        hour: parseInt(tob[0], 10) || 12,
        minute: parseInt(tob[1], 10) || 0,
        lat,
        lng,
      });
      const mIdx = SIGNS.indexOf(k.moonSign);
      const nIdx = NAKSHATRAS.indexOf(k.nakshatra);
      if (mIdx >= 0) {
        natalMoonSignIdx = mIdx;
        hasBirthDetails = true;
      }
      if (nIdx >= 0) natalMoonNakIdx = nIdx;
    } catch (_) {}
  }

  const bodies = [
    { name: 'Sun', id: SE_SUN },
    { name: 'Moon', id: SE_MOON },
    { name: 'Mars', id: SE_MARS },
    { name: 'Mercury', id: SE_MERCURY },
    { name: 'Jupiter', id: SE_JUPITER },
    { name: 'Venus', id: SE_VENUS },
    { name: 'Saturn', id: SE_SATURN },
    { name: 'Rahu', id: SE_TRUE_NODE },
  ];

  const transits = [];
  let beneficCount = 0;
  let moonTransitSignIdx = 0;
  let moonTransitNakIdx = 0;
  let saturnTransitLon = 0;

  for (const b of bodies) {
    const pos = calcSidereal(jdNow, b.id);
    const signIdx = Math.floor(pos.lon / 30);
    const degInSign = pos.lon % 30;
    const nakIdx = Math.floor(pos.lon / (360 / 27)) % 27;
    const houseFromMoon = ((signIdx - natalMoonSignIdx + 12) % 12) + 1;
    const isFavourable = (GOCHAR_BENEFIC_HOUSES[b.name] || []).includes(houseFromMoon);
    if (isFavourable) beneficCount++;

    if (b.name === 'Moon') {
      moonTransitSignIdx = signIdx;
      moonTransitNakIdx = nakIdx;
    }
    if (b.name === 'Saturn') {
      saturnTransitLon = pos.lon;
    }

    transits.push({
      planet: b.name,
      hindi: PLANET_HI[b.name],
      sign: SIGNS[signIdx],
      signHindi: SIGNS_HI[signIdx],
      degree: Number(degInSign.toFixed(2)),
      nakshatra: NAKSHATRAS[nakIdx],
      houseFromMoon,
      isRetrograde: b.name === 'Rahu' ? true : pos.speed < 0,
      speed: Number(pos.speed.toFixed(3)),
      isFavourable,
      statusLabel: isFavourable ? 'Favourable' : 'Caution',
    });

    if (b.name === 'Rahu') {
      const kLon = norm360(pos.lon + 180);
      const kSignIdx = Math.floor(kLon / 30);
      const kNakIdx = Math.floor(kLon / (360 / 27)) % 27;
      const kHouse = ((kSignIdx - natalMoonSignIdx + 12) % 12) + 1;
      const kFav = GOCHAR_BENEFIC_HOUSES.Ketu.includes(kHouse);
      if (kFav) beneficCount++;
      transits.push({
        planet: 'Ketu',
        hindi: PLANET_HI.Ketu,
        sign: SIGNS[kSignIdx],
        signHindi: SIGNS_HI[kSignIdx],
        degree: Number((kLon % 30).toFixed(2)),
        nakshatra: NAKSHATRAS[kNakIdx],
        houseFromMoon: kHouse,
        isRetrograde: true,
        speed: Number((-Math.abs(pos.speed)).toFixed(3)),
        isFavourable: kFav,
        statusLabel: kFav ? 'Favourable' : 'Caution',
      });
    }
  }

  // Chandrabala
  const chandraHouse = ((moonTransitSignIdx - natalMoonSignIdx + 12) % 12) + 1;
  const chandraStrong = GOCHAR_BENEFIC_HOUSES.Moon.includes(chandraHouse);
  const chandraScore = chandraHouse === 8 ? 35 : chandraHouse === 12 || chandraHouse === 4 ? 52 : chandraStrong ? 90 : 68;

  // Tarabala
  const taraIdx = ((moonTransitNakIdx - natalMoonNakIdx + 27) % 27) % 9;
  const taraInfo = TARA_NAMES[taraIdx];
  const taraScore = taraInfo.good ? (taraIdx === 1 || taraIdx === 8 ? 95 : 85) : 48;

  // Overall daily transit score
  const overallScore = Math.round(chandraScore * 0.35 + taraScore * 0.35 + (beneficCount / 9) * 100 * 0.3);

  // Shani Sade Sati / Dhaiya
  const saturnSignIdx = Math.floor(saturnTransitLon / 30);
  const saturnHouseFromMoon = ((saturnSignIdx - natalMoonSignIdx + 12) % 12) + 1;
  const saturnProgress = Math.round(((saturnTransitLon % 30) / 30) * 100);
  const cacheKey = `saturn_exit_${saturnSignIdx}_${formatISTDate(jdNow)}`;
  let phaseEndDate = getCache(cacheKey);
  if (!phaseEndDate) {
    phaseEndDate = findSaturnExitDate(jdNow, saturnSignIdx);
    setCache(cacheKey, phaseEndDate, 24 * 3600000);
  }

  let sadeSati = {
    isActive: false,
    type: 'None',
    phase: 'Clear (मुक्त)',
    progressPercent: saturnProgress,
    saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
    currentHouseFromMoon: saturnHouseFromMoon,
    phaseEndsApprox: phaseEndDate,
    guidance: 'Saturn is currently free from Sade Sati & Dhaiya for your Moon sign. Focus on steady karma and long-term goals.',
    remedy: 'Light a sesame oil diya on Saturdays & chant "Om Sham Shanicharaya Namah".',
  };

  if (saturnHouseFromMoon === 12) {
    sadeSati = {
      isActive: true,
      type: 'Sade Sati',
      phase: '1st Phase — Rising (उदय चरण)',
      progressPercent: saturnProgress,
      saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
      currentHouseFromMoon: 12,
      phaseEndsApprox: phaseEndDate,
      guidance: 'First phase brings expenses, relocation or mental alertness. Avoid impulsive investments and stay disciplined.',
      remedy: 'Chant Hanuman Chalisa on Saturdays and offer help to elders or needy workers.',
    };
  } else if (saturnHouseFromMoon === 1) {
    sadeSati = {
      isActive: true,
      type: 'Sade Sati',
      phase: '2nd Phase — Peak (शिखर / मध्य चरण)',
      progressPercent: saturnProgress,
      saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
      currentHouseFromMoon: 1,
      phaseEndsApprox: phaseEndDate,
      guidance: 'Peak phase shapes your character, resilience & real destiny. Patience and honest effort bring lasting growth.',
      remedy: 'Feed crows/dogs, donate black sesame on Saturdays, chant Shani mantra 108 times.',
    };
  } else if (saturnHouseFromMoon === 2) {
    sadeSati = {
      isActive: true,
      type: 'Sade Sati',
      phase: '3rd Phase — Setting (अस्त चरण)',
      progressPercent: saturnProgress,
      saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
      currentHouseFromMoon: 2,
      phaseEndsApprox: phaseEndDate,
      guidance: 'Final phase eases pressure and rewards past discipline. Mind speech and family finances carefully.',
      remedy: 'Offer water to Peepal tree on Saturday mornings (avoid touching on Sundays).',
    };
  } else if (saturnHouseFromMoon === 4) {
    sadeSati = {
      isActive: true,
      type: 'Dhaiya (Kantaka Shani)',
      phase: '4th House Shani Dhaiya (ढैय्या)',
      progressPercent: saturnProgress,
      saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
      currentHouseFromMoon: 4,
      phaseEndsApprox: phaseEndDate,
      guidance: 'Short 2.5-year phase affecting home peace & mother’s health. Keep work-life balance calm.',
      remedy: 'Recite Dasharatha Shani Stotram or Hanuman Chalisa every Saturday.',
    };
  } else if (saturnHouseFromMoon === 8) {
    sadeSati = {
      isActive: true,
      type: 'Dhaiya (Ashtama Shani)',
      phase: '8th House Shani Dhaiya (अष्टम ढैय्या)',
      progressPercent: saturnProgress,
      saturnSign: `${SIGNS[saturnSignIdx]} (${SIGNS_HI[saturnSignIdx]})`,
      currentHouseFromMoon: 8,
      phaseEndsApprox: phaseEndDate,
      guidance: 'Transformational phase — drive carefully, take care of health, and avoid shortcuts.',
      remedy: 'Light mustard oil lamp under Peepal tree on Saturday evenings & practice patience.',
    };
  }

  return {
    asOf: formatISTDateTime(jdNow),
    hasBirthDetails,
    natalMoonSign: SIGNS[natalMoonSignIdx],
    natalMoonSignHindi: SIGNS_HI[natalMoonSignIdx],
    natalNakshatra: NAKSHATRAS[natalMoonNakIdx],
    overallScore,
    beneficCount,
    chandrabala: {
      house: chandraHouse,
      isStrong: chandraStrong,
      score: chandraScore,
      verdict: chandraHouse === 8
        ? 'Ashtama Chandra — stay calm & avoid major launches.'
        : chandraStrong
          ? 'Strong Chandrabala — favourable mental energy.'
          : 'Moderate Chandrabala — keep plans balanced.',
    },
    tarabala: {
      taraNumber: taraIdx + 1,
      name: taraInfo.name,
      hindi: taraInfo.hi,
      isStrong: taraInfo.good,
      score: taraScore,
      effect: taraInfo.effect,
    },
    sadeSati,
    transits,
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

// ============================================================================
// 2. RETROGRADE (VAKRI) & GRAHAN (ECLIPSE + SUTAK) TRACKER
// ============================================================================
function refineSignFlip(loJd, hiJd, body) {
  let lo = loJd;
  let hi = hiJd;
  const startNeg = calcSidereal(lo, body).speed < 0;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    const midNeg = calcSidereal(mid, body).speed < 0;
    if (midNeg === startNeg) lo = mid;
    else hi = mid;
  }
  return hi;
}

function findNextEclipses(startJd, days = 420) {
  const eclipses = [];
  let prevDiff = norm360(calcTropical(startJd, SE_MOON).lon - calcTropical(startJd, SE_SUN).lon);

  for (let d = 1; d <= days; d++) {
    const jd = startJd + d;
    const diff = norm360(calcTropical(jd, SE_MOON).lon - calcTropical(jd, SE_SUN).lon);

    // Detect New Moon crossing (360 -> 0) for Solar Eclipse
    const crossedNew = prevDiff > 270 && diff < 90;
    // Detect Full Moon crossing (180) for Lunar Eclipse
    const crossedFull = prevDiff < 180 && diff >= 180;

    if (crossedNew || crossedFull) {
      let lo = jd - 1;
      let hi = jd;
      for (let b = 0; b < 14; b++) {
        const mid = (lo + hi) / 2;
        const mDiff = norm360(calcTropical(mid, SE_MOON).lon - calcTropical(mid, SE_SUN).lon);
        if (crossedNew) {
          if (mDiff > 180) lo = mid;
          else hi = mid;
        } else {
          if (mDiff < 180) lo = mid;
          else hi = mid;
        }
      }
      const peakJd = (lo + hi) / 2;
      const moonT = calcTropical(peakJd, SE_MOON);
      const moonSid = calcSidereal(peakJd, SE_MOON);
      const absLat = Math.abs(moonT.lat);
      const signIdx = Math.floor(moonSid.lon / 30);

      if (crossedNew && absLat < 1.56) {
        const subtype = absLat < 0.9 ? 'Total / Annular' : 'Partial';
        const sutakHours = 12;
        eclipses.push({
          type: 'Solar Eclipse (Surya Grahan)',
          hindi: 'सूर्य ग्रहण',
          subtype,
          peakDate: formatISTDate(peakJd),
          peakTime: formatISTDateTime(peakJd),
          sutakStarts: formatISTDateTime(peakJd - sutakHours / 24 - 1.5 / 24),
          sutakNote: 'Sutak starts 12 hours before Surya Grahan (applicable where visible).',
          sign: `${SIGNS[signIdx]} (${SIGNS_HI[signIdx]})`,
          nakshatra: NAKSHATRAS[Math.floor(moonSid.lon / (360 / 27)) % 27],
          daysAway: Math.max(0, Math.round(peakJd - startJd)),
          nodeDistanceDeg: Number(absLat.toFixed(2)),
        });
      } else if (crossedFull && absLat < 1.05) {
        const subtype = absLat < 0.45 ? 'Total' : 'Partial';
        const sutakHours = 9;
        eclipses.push({
          type: 'Lunar Eclipse (Chandra Grahan)',
          hindi: 'चन्द्र ग्रहण',
          subtype,
          peakDate: formatISTDate(peakJd),
          peakTime: formatISTDateTime(peakJd),
          sutakStarts: formatISTDateTime(peakJd - sutakHours / 24 - 1.5 / 24),
          sutakNote: 'Sutak starts 9 hours before Chandra Grahan (applicable where visible).',
          sign: `${SIGNS[signIdx]} (${SIGNS_HI[signIdx]})`,
          nakshatra: NAKSHATRAS[Math.floor(moonSid.lon / (360 / 27)) % 27],
          daysAway: Math.max(0, Math.round(peakJd - startJd)),
          nodeDistanceDeg: Number(absLat.toFixed(2)),
        });
      }
    }

    prevDiff = diff;
  }
  return eclipses.slice(0, 6);
}

function getRetrogradeAndEclipseData(params = {}) {
  const { lat = 28.6139, lng = 77.2090, placeName = '' } = params;
  const now = new Date();
  const jdNow = dateToJd(now);
  const dateKey = formatISTDate(jdNow);
  const cacheKey = `retro_eclipse_${dateKey}`;

  let core = getCache(cacheKey);
  if (!core) {
    const tracked = [
      { name: 'Mercury', id: SE_MERCURY, meaning: 'Communication, tech, contracts & travel' },
      { name: 'Venus', id: SE_VENUS, meaning: 'Love, finances, beauty & relationships' },
      { name: 'Mars', id: SE_MARS, meaning: 'Energy, action, property & courage' },
      { name: 'Jupiter', id: SE_JUPITER, meaning: 'Wisdom, growth, dharma & wealth' },
      { name: 'Saturn', id: SE_SATURN, meaning: 'Karma, discipline, career & patience' },
    ];

    const liveStatus = [];
    const upcomingRetrogrades = [];

    for (const p of tracked) {
      const cur = calcSidereal(jdNow, p.id);
      const curSign = Math.floor(cur.lon / 30);
      liveStatus.push({
        planet: p.name,
        hindi: PLANET_HI[p.name],
        sign: SIGNS[curSign],
        signHindi: SIGNS_HI[curSign],
        degree: Number((cur.lon % 30).toFixed(2)),
        isRetrograde: cur.speed < 0,
        status: cur.speed < 0 ? 'Vakri (Retrograde)' : 'Margi (Direct)',
        speed: Number(cur.speed.toFixed(3)),
        meaning: p.meaning,
      });

      // Scan 365 days for retrograde windows
      let prevNeg = cur.speed < 0;
      let activeStartJd = prevNeg ? jdNow : null;
      for (let d = 1; d <= 365; d++) {
        const jd = jdNow + d;
        const spd = calcSidereal(jd, p.id).speed;
        const neg = spd < 0;
        if (!prevNeg && neg) {
          activeStartJd = refineSignFlip(jd - 1, jd, p.id);
        } else if (prevNeg && !neg && activeStartJd !== null) {
          const endJd = refineSignFlip(jd - 1, jd, p.id);
          const sLon = calcSidereal(activeStartJd, p.id).lon;
          const sIdx = Math.floor(sLon / 30);
          upcomingRetrogrades.push({
            planet: p.name,
            hindi: PLANET_HI[p.name],
            sign: `${SIGNS[sIdx]} (${SIGNS_HI[sIdx]})`,
            startDate: formatISTDate(activeStartJd),
            endDate: formatISTDate(endJd),
            durationDays: Math.max(1, Math.round(endJd - activeStartJd)),
            isActiveNow: activeStartJd <= jdNow && endJd >= jdNow,
            daysAway: activeStartJd <= jdNow ? 0 : Math.round(activeStartJd - jdNow),
            meaning: p.meaning,
          });
          activeStartJd = null;
        }
        prevNeg = neg;
      }
      if (activeStartJd !== null) {
        const sLon = calcSidereal(activeStartJd, p.id).lon;
        const sIdx = Math.floor(sLon / 30);
        upcomingRetrogrades.push({
          planet: p.name,
          hindi: PLANET_HI[p.name],
          sign: `${SIGNS[sIdx]} (${SIGNS_HI[sIdx]})`,
          startDate: formatISTDate(activeStartJd),
          endDate: 'Beyond 1 yr',
          durationDays: null,
          isActiveNow: activeStartJd <= jdNow,
          daysAway: activeStartJd <= jdNow ? 0 : Math.round(activeStartJd - jdNow),
          meaning: p.meaning,
        });
      }
    }

    upcomingRetrogrades.sort((a, b) => a.daysAway - b.daysAway);
    const eclipses = findNextEclipses(jdNow, 420);

    core = {
      asOf: formatISTDateTime(jdNow),
      liveStatus,
      upcomingRetrogrades: upcomingRetrogrades.slice(0, 10),
      eclipses,
    };
    setCache(cacheKey, core, 6 * 3600000);
  }

  return {
    ...core,
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

// ============================================================================
// 3. DISHA SHOOL & YATRA PLANNER
// ============================================================================
const DISHA_SHOOL_MAP = {
  Sunday: {
    avoid: 'West',
    hindi: 'पश्चिम',
    heading: 270,
    remedy: 'Consume a pinch of ghee or betel leaf (paan) before leaving.',
    remedyHi: 'निकलने से पहले घी या पान का सेवन करें।',
  },
  Monday: {
    avoid: 'East',
    hindi: 'पूर्व',
    heading: 90,
    remedy: 'Look in a mirror or take a sip of milk before starting.',
    remedyHi: 'प्रस्थान से पहले दर्पण देखें या दूध पिएं।',
  },
  Tuesday: {
    avoid: 'North',
    hindi: 'उत्तर',
    heading: 0,
    remedy: 'Eat a small piece of jaggery (gud) before travelling.',
    remedyHi: 'यात्रा से पहले थोड़ा गुड़ खाकर निकलें।',
  },
  Wednesday: {
    avoid: 'North',
    hindi: 'उत्तर',
    heading: 0,
    remedy: 'Eat a few coriander (dhaniya) seeds or til before starting.',
    remedyHi: 'यात्रा से पहले धनिया के दाने या तिल खाएं।',
  },
  Thursday: {
    avoid: 'South',
    hindi: 'दक्षिण',
    heading: 180,
    remedy: 'Eat a spoon of curd (dahi) or cumin (jeera) before leaving.',
    remedyHi: 'निकलने से पहले दही या जीरा का सेवन करें।',
  },
  Friday: {
    avoid: 'West',
    hindi: 'पश्चिम',
    heading: 270,
    remedy: 'Have a spoon of curd (dahi) or barley (jau) before leaving.',
    remedyHi: 'यात्रा से पहले दही या जौ ग्रहण करें।',
  },
  Saturday: {
    avoid: 'East',
    hindi: 'पूर्व',
    heading: 90,
    remedy: 'Chew a tiny piece of ginger (adrak) or urad before leaving.',
    remedyHi: 'यात्रा से पहले अदरक या उड़द का सेवन करें।',
  },
};

const ALL_DIRS = [
  { name: 'North', hindi: 'उत्तर', heading: 0 },
  { name: 'East', hindi: 'पूर्व', heading: 90 },
  { name: 'South', hindi: 'दक्षिण', heading: 180 },
  { name: 'West', hindi: 'पश्चिम', heading: 270 },
];

function getDishaShoolData(params = {}) {
  const { lat = 28.6139, lng = 77.2090, placeName = '' } = params;
  const now = new Date();
  const jdNow = dateToJd(now);
  const panchang = getTodayPanchang({ date: now, lat, lng, includeChoghadiya: true, placeName });

  const dayName = panchang.dayOfWeek || DAYS[now.getDay()];
  const shool = DISHA_SHOOL_MAP[dayName] || DISHA_SHOOL_MAP.Monday;

  // Chandra Vaas (Direction of Moon by Rashi element)
  const moonLon = calcSidereal(jdNow, SE_MOON).lon;
  const moonSignIdx = Math.floor(moonLon / 30);
  const elementDirIdx = moonSignIdx % 4; // 0=Fire(East), 1=Earth(South), 2=Air(West), 3=Water(North)
  const chandraDirs = [
    { name: 'East', hindi: 'पूर्व', heading: 90 },
    { name: 'South', hindi: 'दक्षिण', heading: 180 },
    { name: 'West', hindi: 'पश्चिम', heading: 270 },
    { name: 'North', hindi: 'उत्तर', heading: 0 },
  ];
  const chandraVaas = chandraDirs[elementDirIdx];

  const safeDirections = ALL_DIRS.filter((d) => d.name !== shool.avoid).map((d) => ({
    ...d,
    isMoonFavourable: d.name === chandraVaas.name,
    status: d.name === chandraVaas.name ? 'Best (Chandra Sammukh)' : 'Safe',
  }));

  const travelSlots = (panchang.choghadiya?.day || [])
    .filter((s) => s.name === 'Char' || s.name === 'Amrit' || s.name === 'Shubh')
    .slice(0, 3)
    .map((s) => ({ name: s.name, time: s.time, quality: s.quality }));

  return {
    date: panchang.date,
    dayOfWeek: dayName,
    dayHindi: DAYS_HI[DAYS.indexOf(dayName)] || '',
    avoidDirection: shool.avoid,
    avoidDirectionHindi: shool.hindi,
    avoidHeading: shool.heading,
    parihar: shool.remedy,
    pariharHindi: shool.remedyHi,
    chandraVaas: {
      ...chandraVaas,
      moonSign: `${SIGNS[moonSignIdx]} (${SIGNS_HI[moonSignIdx]})`,
      note: 'Moon in front or right side during travel is auspicious; avoid keeping Moon behind you.',
    },
    safeDirections,
    bestTravelWindows: travelSlots,
    rahuKaal: panchang.rahuKaal,
    abhijitMuhurat: panchang.abhijitMuhurat,
    tithi: panchang.tithi,
    nakshatra: panchang.nakshatra,
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

// ============================================================================
// 4. PANCHAK & BHADRA (VISHTI KARANA) LIVE STATUS
// ============================================================================
const PANCHAK_TYPES = {
  0: { name: 'Rog Panchak', hindi: 'रोग पंचक', note: 'Starts Sunday — focus on health & avoid harsh beginnings.' },
  1: { name: 'Raj Panchak', hindi: 'राज पंचक', note: 'Starts Monday — favourable for govt & property matters.' },
  2: { name: 'Agni Panchak', hindi: 'अग्नि पंचक', note: 'Starts Tuesday — avoid fire/machinery/construction risk.' },
  3: { name: 'Normal Panchak', hindi: 'सामान्य पंचक', note: 'Moderate energy — perform routine duties calmly.' },
  4: { name: 'Normal Panchak', hindi: 'सामान्य पंचक', note: 'Moderate energy — good for spiritual practices.' },
  5: { name: 'Chor Panchak', hindi: 'चोर पंचक', note: 'Starts Friday — safeguard valuables & avoid risky deals.' },
  6: { name: 'Mrityu Panchak', hindi: 'मृत्यु पंचक', note: 'Starts Saturday — avoid risky journeys & major works.' },
};

function isBhadraAt(jd) {
  const diff = norm360(calcSidereal(jd, SE_MOON).lon - calcSidereal(jd, SE_SUN).lon);
  const kIdx = Math.floor(diff / 6); // 0..59 in lunar month
  // Classical Vishti (Bhadra) Karana indices in 60-karana synodic month
  return [7, 14, 21, 28, 35, 42, 49, 56].includes(kIdx);
}

function isPanchakAt(jd) {
  return calcSidereal(jd, SE_MOON).lon >= 300;
}

function binaryEdge(lo, hi, pred) {
  const loVal = pred(lo);
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (pred(mid) === loVal) lo = mid;
    else hi = mid;
  }
  return hi;
}

function getBhadraVaas(moonSignIdx) {
  // Swarg: Aries(0), Taurus(1), Gemini(2), Scorpio(7)
  // Patal: Virgo(5), Libra(6), Sagittarius(8), Capricorn(9)
  // Prithvi (Inauspicious): Cancer(3), Leo(4), Aquarius(10), Pisces(11)
  if ([0, 1, 2, 7].includes(moonSignIdx)) {
    return { realm: 'Swarg (Heaven)', hindi: 'स्वर्ग निवास', harmfulOnEarth: false, note: 'Auspicious / minimal impact on Earth.' };
  }
  if ([5, 6, 8, 9].includes(moonSignIdx)) {
    return { realm: 'Patal (Nether)', hindi: 'पाताल निवास', harmfulOnEarth: false, note: 'Generally neutral/supportive for financial work.' };
  }
  return { realm: 'Prithvi (Earth)', hindi: 'पृथ्वी निवास (अशुभ)', harmfulOnEarth: true, note: 'Avoid auspicious ceremonies like Vivah, Rakhi & Griha Pravesh.' };
}

function getPanchakAndBhadraData(params = {}) {
  const { lat = 28.6139, lng = 77.2090, placeName = '' } = params;
  const now = new Date();
  const jdNow = dateToJd(now);
  const cacheKey = `panchak_bhadra_${formatISTDate(jdNow)}`;

  let core = getCache(cacheKey);
  if (!core) {
    // --- PANCHAK SCAN (45 days, 6-hour step) ---
    const panchakWindows = [];
    let curP = isPanchakAt(jdNow);
    let pStart = null;
    if (curP) {
      // Trace backwards up to 6 days
      let back = jdNow;
      for (let h = 0; h < 28; h++) {
        back -= 0.25;
        if (!isPanchakAt(back)) {
          pStart = binaryEdge(back, back + 0.25, isPanchakAt);
          break;
        }
      }
      pStart = pStart ?? jdNow;
    }

    let prevP = curP;
    for (let step = 1; step <= 180; step++) {
      const jd = jdNow + step * 0.25;
      const nowP = isPanchakAt(jd);
      if (!prevP && nowP) {
        pStart = binaryEdge(jd - 0.25, jd, isPanchakAt);
      } else if (prevP && !nowP && pStart !== null) {
        const pEnd = binaryEdge(jd - 0.25, jd, isPanchakAt);
        const startIst = new Date(jdToUtcMs(pStart) + 5.5 * 3600000);
        const pInfo = PANCHAK_TYPES[startIst.getUTCDay()] || PANCHAK_TYPES[3];
        panchakWindows.push({
          ...pInfo,
          isActiveNow: pStart <= jdNow && pEnd >= jdNow,
          start: formatISTDateTime(pStart),
          end: formatISTDateTime(pEnd),
        });
        pStart = null;
        if (panchakWindows.length >= 3) break;
      }
      prevP = nowP;
    }

    // --- BHADRA SCAN (16 days, 2-hour step) ---
    const bhadraWindows = [];
    let curB = isBhadraAt(jdNow);
    let bStart = null;
    if (curB) {
      let back = jdNow;
      for (let h = 0; h < 20; h++) {
        back -= 2 / 24;
        if (!isBhadraAt(back)) {
          bStart = binaryEdge(back, back + 2 / 24, isBhadraAt);
          break;
        }
      }
      bStart = bStart ?? jdNow;
    }

    let prevB = curB;
    for (let step = 1; step <= 192; step++) {
      const jd = jdNow + step * (2 / 24);
      const nowB = isBhadraAt(jd);
      if (!prevB && nowB) {
        bStart = binaryEdge(jd - 2 / 24, jd, isBhadraAt);
      } else if (prevB && !nowB && bStart !== null) {
        const bEnd = binaryEdge(jd - 2 / 24, jd, isBhadraAt);
        const midJd = (bStart + bEnd) / 2;
        const mSignIdx = Math.floor(calcSidereal(midJd, SE_MOON).lon / 30);
        bhadraWindows.push({
          isActiveNow: bStart <= jdNow && bEnd >= jdNow,
          start: formatISTDateTime(bStart),
          end: formatISTDateTime(bEnd),
          moonSign: `${SIGNS[mSignIdx]} (${SIGNS_HI[mSignIdx]})`,
          vaas: getBhadraVaas(mSignIdx),
        });
        bStart = null;
        if (bhadraWindows.length >= 4) break;
      }
      prevB = nowB;
    }

    const moonNowLon = calcSidereal(jdNow, SE_MOON).lon;
    const moonNowSignIdx = Math.floor(moonNowLon / 30);

    core = {
      asOf: formatISTDateTime(jdNow),
      moonSign: `${SIGNS[moonNowSignIdx]} (${SIGNS_HI[moonNowSignIdx]})`,
      moonLongitude: Number(moonNowLon.toFixed(2)),
      panchak: {
        isActiveNow: curP,
        current: panchakWindows.find((w) => w.isActiveNow) || null,
        upcoming: panchakWindows.filter((w) => !w.isActiveNow),
        avoidList: [
          'Building roof/ceiling (छत डालना)',
          'Southward travel (दक्षिण दिशा यात्रा)',
          'Collecting wood/fuel or making beds',
          'Starting new construction',
        ],
      },
      bhadra: {
        isActiveNow: curB,
        current: bhadraWindows.find((w) => w.isActiveNow) || null,
        upcoming: bhadraWindows.filter((w) => !w.isActiveNow),
      },
    };
    setCache(cacheKey, core, 15 * 60000);
  }

  return {
    ...core,
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

module.exports = {
  getGocharData,
  getRetrogradeAndEclipseData,
  getDishaShoolData,
  getPanchakAndBhadraData,
  detectRegionProfile,
};
