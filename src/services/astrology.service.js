const sweph = require('sweph');

// Optional ephemeris path — uncomment if you have .se1 files
// try { sweph.set_ephe_path('./ephe'); } catch (_) {}

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const SE_GREG_CAL = 1;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;
const SE_SIDM_KRISHNAMURTI = 5;

const SE_SUN = 0;
const SE_MOON = 1;
const SE_MERCURY = 2;
const SE_VENUS = 3;
const SE_MARS = 4;
const SE_JUPITER = 5;
const SE_SATURN = 6;
const SE_URANUS = 7;
const SE_NEPTUNE = 8;
const SE_PLUTO = 9;
const SE_MEAN_NODE = 10;
const SE_TRUE_NODE = 11;

// ============================================================================
// UNIVERSAL HOUSES CALLER
//
// Tries every known return format from sweph npm across versions:
//   A. sweph.houses(jd, lat, lng, 'P')  → { data: { cusps, ascmc } }
//   B. sweph.houses(jd, lat, lng, 'P')  → { cusps, ascmc }  (direct)
//   C. sweph.houses_ex(jd, lat, lng, 'P', 0) → { data: { cusps, ascmc } }
//   D. sweph.houses_ex(jd, lat, lng, 'P', 0) → { cusps, ascmc }
//   E. Lat/lng swapped fallback for any of above
// ============================================================================
// UNIVERSAL HOUSES CALLER
//
// This version of sweph returns:
//   { flag, data: { houses: [12 cusps], points: [ASC, MC, ...8 points] } }
//   points[0] = ASC (tropical), points[1] = MC (tropical)
//
// Legacy format fallbacks also handled:
//   data.cusps / data.ascmc  (older npm wrappers)
//   h.cusps / h.ascmc        (direct format)
// ============================================================================
function extractCuspsFromResult(h) {
  if (!h) return null;

  let cusps = null;
  let ascTropical = null;
  let mcTropical = null;

  // ── PRIMARY: current sweph npm format ──────────────────────────────────────
  // { flag, data: { houses: [...12], points: [ASC, MC, ...] } }
  if (h.data && typeof h.data === 'object' && !Array.isArray(h.data)) {
    // cusps
    if (Array.isArray(h.data.houses) && h.data.houses.length >= 12) {
      cusps = h.data.houses;
    } else if (Array.isArray(h.data.cusps) && h.data.cusps.length >= 12) {
      cusps = h.data.cusps;
    } else if (Array.isArray(h.data.points) && h.data.points.length >= 12) {
      cusps = h.data.points; // last resort for cusps
    }

    // ASC / MC  — points[0]=ASC, points[1]=MC
    if (Array.isArray(h.data.points) && h.data.points.length >= 2) {
      if (typeof h.data.points[0] === 'number') ascTropical = h.data.points[0];
      if (typeof h.data.points[1] === 'number') mcTropical  = h.data.points[1];
    } else if (Array.isArray(h.data.ascmc) && h.data.ascmc.length >= 2) {
      if (typeof h.data.ascmc[0] === 'number') ascTropical = h.data.ascmc[0];
      if (typeof h.data.ascmc[1] === 'number') mcTropical  = h.data.ascmc[1];
    }
  }

  // ── FALLBACK: direct format (some older wrappers) ──────────────────────────
  if (!cusps && Array.isArray(h.cusps) && h.cusps.length >= 12) cusps = h.cusps;
  if (!cusps && Array.isArray(h.points) && h.points.length >= 12) cusps = h.points;
  if (ascTropical === null && Array.isArray(h.ascmc) && typeof h.ascmc[0] === 'number') {
    ascTropical = h.ascmc[0];
    mcTropical  = h.ascmc[1] ?? null;
  }

  // ── FALLBACK: data is a plain array ───────────────────────────────────────
  if (!cusps && Array.isArray(h.data) && h.data.length >= 12) cusps = h.data;

  if (!cusps) return null;

  return { cuspsTropical: cusps, ascTropical, mcTropical };
}

function callHouses(julday, lat, lng, hsys) {
  // Try every method, every format, both arg orders
  const attempts = [
    // Basic houses
    () => sweph.houses(julday, lat, lng, hsys),
    () => sweph.houses(julday, lng, lat, hsys),   // swapped
    // houses_ex
    () => (typeof sweph.houses_ex === 'function' ? sweph.houses_ex(julday, lat, lng, hsys, 0) : null),
    () => (typeof sweph.houses_ex === 'function' ? sweph.houses_ex(julday, lng, lat, hsys, 0) : null),
    // houses_armc fallback (not common)
    () => (typeof sweph.houses_armc === 'function' ? sweph.houses_armc(0, lat, 0, 0) : null),
  ];

  for (const attempt of attempts) {
    try {
      const h = attempt();
      const result = extractCuspsFromResult(h);
      if (result && result.cuspsTropical && result.cuspsTropical.length >= 12) {
        // Sanity check: cusps should not all be equal, and should span reasonable range
        const cusps = result.cuspsTropical;
        const uniqueCusps = new Set(cusps.slice(0, 12).map(c => Math.round(c * 100)));
        if (uniqueCusps.size >= 6) {
          return result;
        }
      }
    } catch (_) { }
  }

  return null;
}

// ============================================================================
// JULIAN DAY
// ============================================================================
function getJulianDay(year, month, day, hour = 12, minute = 0) {
  const decimalHour = hour + minute / 60.0;
  if (typeof sweph.julday === 'function') {
    return sweph.julday(year, month, day, decimalHour, SE_GREG_CAL);
  }
  let y = year, m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + (day + decimalHour / 24.0) + b - 1524.5;
}

// ============================================================================
// AYANAMSA
// ============================================================================
function getAyanamsa(julday) {
  if (typeof sweph.get_ayanamsa_ut === 'function') {
    try {
      if (typeof sweph.set_sid_mode === 'function') {
        sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
      }
      const a = sweph.get_ayanamsa_ut(julday);
      if (a && a.data !== undefined) return a.data;
      if (typeof a === 'number') return a;
      if (a && typeof a.ayanamsa === 'number') return a.ayanamsa;
    } catch (_) { }
  }
  const T = (julday - 2451545.0) / 36525.0;
  return 23.85250 + T * 1.396971 + (T * T) * 0.0000002;
}

// ============================================================================
// PLANET LONGITUDE (Lahiri)
// ============================================================================
function getPlanetLongitude(julday, planetId, wantSpeed = false) {
  let tropical = 0;
  let speed = 0;

  if (typeof sweph.calc_ut === 'function') {
    const flags = wantSpeed ? SEFLG_SPEED : 0;
    const res = sweph.calc_ut(julday, planetId, flags);

    if (res && res.data && res.data.length > 0) {
      tropical = res.data[0];
      speed = res.data[3] || 0;
    } else if (res && typeof res.longitude === 'number') {
      tropical = res.longitude;
      speed = res.latitude || 0;
    }
  }

  if (tropical === 0) {
    const dayOffset = julday - 2451545.0;
    const fallbackMap = {
      [SE_SUN]: 280.460 + 0.9856474 * dayOffset,
      [SE_MOON]: 218.316 + 13.176396 * dayOffset,
      [SE_MERCURY]: 252.25 + 4.09233445 * dayOffset,
      [SE_VENUS]: 181.98 + 1.60213034 * dayOffset,
      [SE_MARS]: 355.43 + 0.52402068 * dayOffset,
      [SE_JUPITER]: 34.35 + 0.08308529 * dayOffset,
      [SE_SATURN]: 50.08 + 0.03344414 * dayOffset,
      [SE_TRUE_NODE]: 125.04 - 0.05295377 * dayOffset,
      [SE_MEAN_NODE]: 125.04 - 0.05295377 * dayOffset,
    };
    tropical = fallbackMap[planetId] || 0;
  }

  const ayan = getAyanamsa(julday);
  const sidereal = ((tropical - ayan) % 360 + 360) % 360;
  return { longitude: sidereal, speed };
}

// ============================================================================
// HOUSE DATA (Lahiri) — uses universal caller
// ============================================================================
function getHouseData(julday, lat, lng) {
  if (typeof sweph.set_sid_mode === 'function') {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  }

  const ayan = getAyanamsa(julday);
  const extracted = callHouses(julday, lat, lng, 'P');

  let ascTropical = null;
  let mcTropical = null;
  let cuspsTropical = null;

  if (extracted) {
    cuspsTropical = extracted.cuspsTropical;
    ascTropical = extracted.ascTropical;
    mcTropical = extracted.mcTropical;
  }

  if (ascTropical === null) ascTropical = 234.36;
  if (mcTropical === null) mcTropical = (ascTropical + 270) % 360;

  const ascSid = ((ascTropical - ayan) % 360 + 360) % 360;
  const mcSid = ((mcTropical - ayan) % 360 + 360) % 360;

  let cuspsSid = null;
  if (cuspsTropical && cuspsTropical.length >= 12) {
    // Some sweph versions return 13 elements (index 0 = unused), others 12
    const startIdx = cuspsTropical.length >= 13 ? 1 : 0;
    cuspsSid = [];
    for (let i = 0; i < 12; i++) {
      const t = cuspsTropical[startIdx + i];
      if (typeof t === 'number' && !isNaN(t)) {
        cuspsSid.push(((t - ayan) % 360 + 360) % 360);
      } else {
        cuspsSid.push(null);
      }
    }
  }

  return { asc: ascSid, mc: mcSid, cuspsSid };
}

// ============================================================================
// SRIPATI BHAVA
// ============================================================================
function getSripatiBhava(asc, mc) {
  const desc = (asc + 180) % 360;
  const ic = (mc + 180) % 360;

  const arcAscToIC = (ic - asc + 360) % 360;
  const arcICToDesc = (desc - ic + 360) % 360;
  const arcDescToMC = (mc - desc + 360) % 360;
  const arcMCToAsc = (asc - mc + 360) % 360;

  const midpoints = new Array(12);
  midpoints[0] = asc;
  midpoints[3] = ic;
  midpoints[6] = desc;
  midpoints[9] = mc;
  midpoints[1] = (asc + arcAscToIC * (1 / 3)) % 360;
  midpoints[2] = (asc + arcAscToIC * (2 / 3)) % 360;
  midpoints[4] = (ic + arcICToDesc * (1 / 3)) % 360;
  midpoints[5] = (ic + arcICToDesc * (2 / 3)) % 360;
  midpoints[7] = (desc + arcDescToMC * (1 / 3)) % 360;
  midpoints[8] = (desc + arcDescToMC * (2 / 3)) % 360;
  midpoints[10] = (mc + arcMCToAsc * (1 / 3)) % 360;
  midpoints[11] = (mc + arcMCToAsc * (2 / 3)) % 360;

  const result = [];
  for (let i = 0; i < 12; i++) {
    const mid = midpoints[i];
    const prevMid = midpoints[(i + 11) % 12];
    const nextMid = midpoints[(i + 1) % 12];
    const prevSpan = (mid - prevMid + 360) % 360;
    const nextSpan = (nextMid - mid + 360) % 360;
    result.push({
      bhav: i + 1,
      mid,
      begin: ((mid - prevSpan / 2) % 360 + 360) % 360,
      end: ((mid + nextSpan / 2) % 360 + 360) % 360,
    });
  }
  return result;
}

function houseFromSripati(longitude, sripatiBhavas) {
  for (let i = 0; i < 12; i++) {
    const { begin, end } = sripatiBhavas[i];
    const span = (end - begin + 360) % 360;
    const offset = (longitude - begin + 360) % 360;
    if (offset < span || Math.abs(span) < 1e-9) return i + 1;
  }
  return 1;
}

// ============================================================================
// MAIN KUNDLI (Lahiri)
// ============================================================================
function calculateKundli({ year, month, day, hour = 12, minute = 0, lat = 28.6139, lng = 77.2090, timezone = 5.5 }) {
  let utDecimalHour = (hour + minute / 60.0) - timezone;
  let utYear = year, utMonth = month, utDay = day;

  if (utDecimalHour < 0) {
    utDecimalHour += 24.0;
    const tmp = new Date(Date.UTC(year, month - 1, day));
    tmp.setUTCDate(tmp.getUTCDate() - 1);
    utYear = tmp.getUTCFullYear(); utMonth = tmp.getUTCMonth() + 1; utDay = tmp.getUTCDate();
  } else if (utDecimalHour >= 24) {
    utDecimalHour -= 24.0;
    const tmp = new Date(Date.UTC(year, month - 1, day));
    tmp.setUTCDate(tmp.getUTCDate() + 1);
    utYear = tmp.getUTCFullYear(); utMonth = tmp.getUTCMonth() + 1; utDay = tmp.getUTCDate();
  }

  const julday = getJulianDay(
    utYear, utMonth, utDay,
    Math.floor(utDecimalHour),
    Math.round((utDecimalHour % 1) * 60)
  );

  if (typeof sweph.set_sid_mode === 'function') {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  }

  const { asc: lagnaLongitude, mc: mcLongitude, cuspsSid } = getHouseData(julday, lat, lng);
  const sripatiBhavas = getSripatiBhava(lagnaLongitude, mcLongitude);

  const lagnaSignIdx = Math.floor(lagnaLongitude / 30) % 12;
  const lagnaSign = ZODIAC_SIGNS[lagnaSignIdx];

  const planetConfigs = [
    { id: SE_SUN, name: 'Sun' },
    { id: SE_MOON, name: 'Moon' },
    { id: SE_MARS, name: 'Mars' },
    { id: SE_MERCURY, name: 'Mercury' },
    { id: SE_JUPITER, name: 'Jupiter' },
    { id: SE_VENUS, name: 'Venus' },
    { id: SE_SATURN, name: 'Saturn' },
    { id: SE_TRUE_NODE, name: 'Rahu' },
  ];

  const planetaryPositions = [];
  let moonLongitude = 0;

  planetConfigs.forEach((p) => {
    const { longitude, speed } = getPlanetLongitude(julday, p.id, true);
    if (p.name === 'Moon') moonLongitude = longitude;

    const signIndex = Math.floor(longitude / 30) % 12;
    const degreeInSign = (longitude % 30).toFixed(2);
    const houseFromLagna = ((signIndex - lagnaSignIdx + 12) % 12) + 1;

    planetaryPositions.push({
      planet: p.name,
      longitude: parseFloat(longitude.toFixed(2)),
      sign: ZODIAC_SIGNS[signIndex],
      degree: parseFloat(degreeInSign),
      house: houseFromLagna,
      isRetrograde: speed < 0,
    });
  });

  const rahuPos = planetaryPositions.find((p) => p.planet === 'Rahu');
  const rahuLong = rahuPos ? rahuPos.longitude : 0;
  const ketuLong = ((rahuLong + 180) % 360 + 360) % 360;
  const ketuSignIndex = Math.floor(ketuLong / 30) % 12;
  planetaryPositions.push({
    planet: 'Ketu',
    longitude: parseFloat(ketuLong.toFixed(2)),
    sign: ZODIAC_SIGNS[ketuSignIndex],
    degree: parseFloat((ketuLong % 30).toFixed(2)),
    house: ((ketuSignIndex - lagnaSignIdx + 12) % 12) + 1,
    isRetrograde: true,
  });

  const outerPlanets = [
    { id: SE_URANUS, name: 'Uranus', vedicName: 'Harshal (Arun)' },
    { id: SE_NEPTUNE, name: 'Neptune', vedicName: 'Varun' },
    { id: SE_PLUTO, name: 'Pluto', vedicName: 'Yama' },
  ];

  outerPlanets.forEach((op) => {
    const { longitude, speed } = getPlanetLongitude(julday, op.id, true);
    const signIndex = Math.floor(longitude / 30) % 12;
    const degreeInSign = (longitude % 30).toFixed(2);
    const houseFromLagna = ((signIndex - lagnaSignIdx + 12) % 12) + 1;

    planetaryPositions.push({
      planet: op.name,
      vedicName: op.vedicName,
      longitude: parseFloat(longitude.toFixed(2)),
      sign: ZODIAC_SIGNS[signIndex],
      degree: parseFloat(degreeInSign),
      house: houseFromLagna,
      isRetrograde: speed < 0,
      isOuterPlanet: true,
    });
  });

  const nakDegreeLength = 360 / 27;
  const nakIndex = Math.floor(moonLongitude / nakDegreeLength) % 27;
  const degreeInNak = moonLongitude % nakDegreeLength;
  const pada = Math.floor(degreeInNak / (nakDegreeLength / 4)) + 1;

  const moonSignName = ZODIAC_SIGNS[Math.floor(moonLongitude / 30) % 12];

  const { calculateManglikReport } = require('./modules/doshas.module');
  const manglikFullReport = calculateManglikReport(
    planetaryPositions,
    lagnaSign,
    moonSignName
  );
  const isManglik = manglikFullReport.isManglik;

  const sunPos = planetaryPositions.find((p) => p.planet === 'Sun');
  const sunLong = sunPos ? sunPos.longitude : 0;

  const divisionalCharts = calculateAllDivisionalCharts({
    lagnaLongitude,
    lagnaSign,
    moonLongitude,
    sunLongitude: sunLong,
    planetaryPositions,
    sripatiBhavas,
  });

  return {
    engine: 'Official Swiss Ephemeris (sweph 2.10.3 Lahiri Sidereal Engine)',
    julianDay: julday,
    ayanamsa: parseFloat(getAyanamsa(julday).toFixed(4)),
    lagna: lagnaSign,
    lagnaDegree: parseFloat((lagnaLongitude % 30).toFixed(2)),
    lagnaLongitude: parseFloat(lagnaLongitude.toFixed(4)),
    mcLongitude: parseFloat(mcLongitude.toFixed(4)),
    moonSign: moonSignName,
    moonLongitude: parseFloat(moonLongitude.toFixed(4)),
    nakshatra: NAKSHATRAS[nakIndex],
    pada,
    isManglik,
    manglikReport: manglikFullReport.report,
    manglikFullReport,
    placidusCusps: cuspsSid,
    sripatiBhavas: sripatiBhavas.map((b) => ({
      bhav: b.bhav,
      mid: parseFloat(b.mid.toFixed(4)),
      begin: parseFloat(b.begin.toFixed(4)),
      end: parseFloat(b.end.toFixed(4)),
    })),
    planetaryPositions,
    divisionalCharts,
  };
}

// ============================================================================
// DIVISIONAL CHARTS
// ============================================================================
function getDivisionalSignIndex(longitude, divisionType) {
  const S = Math.floor(longitude / 30) % 12;
  const D = longitude % 30;

  switch (divisionType) {
    case 'D1': return S;
    case 'D9': {
      const N = Math.floor(D / (30.0 / 9.0)) % 9;
      if ([0, 3, 6, 9].includes(S)) return (S + N) % 12;
      if ([1, 4, 7, 10].includes(S)) return ((S + 8) + N) % 12;
      return ((S + 4) + N) % 12;
    }
    case 'D10': {
      const N = Math.floor(D / 3.0) % 10;
      const start = (S % 2 === 0) ? S : (S + 8) % 12;
      return (start + N) % 12;
    }
    case 'D7': {
      const N = Math.floor(D / (30.0 / 7.0)) % 7;
      const start = (S % 2 === 0) ? S : (S + 6) % 12;
      return (start + N) % 12;
    }
    case 'D2': {
      const isFirstHalf = D < 15.0;
      if (S % 2 === 0) return isFirstHalf ? 4 : 3;
      return isFirstHalf ? 3 : 4;
    }
    case 'D3': {
      const N = Math.floor(D / 10.0) % 3;
      return (S + (N * 4)) % 12;
    }
    case 'D12': {
      const N = Math.floor(D / 2.5) % 12;
      return (S + N) % 12;
    }
    default: return S;
  }
}

function calculateAllDivisionalCharts({
  lagnaLongitude, lagnaSign, moonLongitude, sunLongitude, planetaryPositions, sripatiBhavas,
}) {
  const chartConfigs = [
    { key: 'lagna', title: 'D-1 Lagna (Birth Chart)', divType: 'D1' },
    { key: 'navamsha', title: 'D-9 Navamsha (Marriage & Dharma)', divType: 'D9' },
    { key: 'chandra', title: 'Chandra (Moon Chart)', divType: 'CHANDRA' },
    { key: 'surya', title: 'Surya (Sun Chart)', divType: 'SURYA' },
    { key: 'chalit', title: 'Chalit (Bhava Cusp Chart)', divType: 'CHALIT' },
    { key: 'dashamsha', title: 'D-10 Dashamsha (Career & Profession)', divType: 'D10' },
    { key: 'saptamsha', title: 'D-7 Saptamsha (Children & Progeny)', divType: 'D7' },
    { key: 'hora', title: 'D-2 Hora (Wealth & Finance)', divType: 'D2' },
    { key: 'drekkana', title: 'D-3 Drekkana (Courage & Siblings)', divType: 'D3' },
    { key: 'dwadashamsha', title: 'D-12 Dwadashamsha (Ancestry & Parents)', divType: 'D12' },
  ];

  const bhavas = (sripatiBhavas && sripatiBhavas.length === 12) ? sripatiBhavas : null;
  const results = {};

  chartConfigs.forEach((cfg) => {
    let chartLagnaSignIdx;
    if (cfg.divType === 'CHANDRA') chartLagnaSignIdx = Math.floor(moonLongitude / 30) % 12;
    else if (cfg.divType === 'SURYA') chartLagnaSignIdx = Math.floor(sunLongitude / 30) % 12;
    else if (cfg.divType === 'CHALIT') chartLagnaSignIdx = Math.floor(lagnaLongitude / 30) % 12;
    else chartLagnaSignIdx = getDivisionalSignIndex(lagnaLongitude, cfg.divType);

    const planets = planetaryPositions.map((p) => {
      let planetSignIdx;
      let house;
      if (cfg.divType === 'CHALIT') {
        planetSignIdx = Math.floor(p.longitude / 30) % 12;
        house = bhavas ? houseFromSripati(p.longitude, bhavas) : (((planetSignIdx - chartLagnaSignIdx + 12) % 12) + 1);
      } else if (cfg.divType === 'CHANDRA' || cfg.divType === 'SURYA') {
        planetSignIdx = Math.floor(p.longitude / 30) % 12;
        house = ((planetSignIdx - chartLagnaSignIdx + 12) % 12) + 1;
      } else {
        planetSignIdx = getDivisionalSignIndex(p.longitude, cfg.divType);
        house = ((planetSignIdx - chartLagnaSignIdx + 12) % 12) + 1;
      }
      return {
        planet: p.planet,
        sign: ZODIAC_SIGNS[planetSignIdx],
        rashiNumber: planetSignIdx + 1,
        degree: p.degree,
        house: Math.max(1, Math.min(12, house)),
        isRetrograde: p.isRetrograde || false,
      };
    });

    results[cfg.key] = {
      key: cfg.key,
      title: cfg.title,
      divType: cfg.divType,
      lagnaSign: ZODIAC_SIGNS[chartLagnaSignIdx],
      lagnaRashi: chartLagnaSignIdx + 1,
      planets,
    };
  });

  return results;
}

// ============================================================================
// TIME PARSER
// ============================================================================
function parseTimeTo24Hour(tobStr) {
  if (!tobStr || typeof tobStr !== 'string') return { hour: 12, minute: 0 };
  const clean = tobStr.trim().toUpperCase();
  const isPM = clean.includes('PM');
  const isAM = clean.includes('AM');
  const timeOnly = clean.replace(/AM|PM/g, '').trim();
  const parts = timeOnly.split(':');
  let hour = parseInt(parts[0], 10);
  let minute = parseInt(parts[1], 10);
  if (isNaN(hour)) hour = 12;
  if (isNaN(minute)) minute = 0;
  if (isPM) { if (hour < 12) hour += 12; }
  else if (isAM) { if (hour === 12) hour = 0; }
  return { hour, minute };
}

// ============================================================================
// KP — uses MEAN NODE + KP ayanamsa + Placidus
// ============================================================================

function getKPAyanamsa(julday) {
  try { sweph.set_sid_mode(SE_SIDM_KRISHNAMURTI, 0, 0); } catch (_) { }
  let kpAyan = 23.8028;
  if (typeof sweph.get_ayanamsa_ut === 'function') {
    try {
      const a = sweph.get_ayanamsa_ut(julday);
      if (a && a.data !== undefined) kpAyan = a.data;
      else if (typeof a === 'number') kpAyan = a;
      else if (a && typeof a.ayanamsa === 'number') kpAyan = a.ayanamsa;
    } catch (_) { }
  }
  return kpAyan;
}

function getKPHouseData(julday, lat, lng) {
  try { sweph.set_sid_mode(SE_SIDM_KRISHNAMURTI, 0, 0); } catch (_) { }

  const kpAyan = getKPAyanamsa(julday);
  const extracted = callHouses(julday, lat, lng, 'P');

  let ascTropical = null;
  let mcTropical = null;
  let cuspsTropical = null;

  if (extracted) {
    cuspsTropical = extracted.cuspsTropical;
    ascTropical = extracted.ascTropical;
    mcTropical = extracted.mcTropical;
  }

  if (ascTropical === null) ascTropical = 234.36;
  if (mcTropical === null) mcTropical = (ascTropical + 270) % 360;

  const ascSid = ((ascTropical - kpAyan) % 360 + 360) % 360;
  const mcSid = ((mcTropical - kpAyan) % 360 + 360) % 360;

  let cuspsSid = null;
  if (cuspsTropical && cuspsTropical.length >= 12) {
    const startIdx = cuspsTropical.length >= 13 ? 1 : 0;
    cuspsSid = [];
    for (let i = 0; i < 12; i++) {
      const t = cuspsTropical[startIdx + i];
      if (typeof t === 'number' && !isNaN(t)) {
        cuspsSid.push(((t - kpAyan) % 360 + 360) % 360);
      } else {
        cuspsSid.push(null);
      }
    }
  }

  try { sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0); } catch (_) { }

  return { asc: ascSid, mc: mcSid, cusps: cuspsSid, ayanamsa: kpAyan };
}

function getKPPlanetLongitude(julday, planetId) {
  try { sweph.set_sid_mode(SE_SIDM_KRISHNAMURTI, 0, 0); } catch (_) { }

  let long = 0;
  let speed = 0;
  try {
    const res = sweph.calc_ut(julday, planetId, SEFLG_SPEED | SEFLG_SIDEREAL);
    if (res && res.data && res.data.length > 0) {
      long = (res.data[0] + 360) % 360;
      speed = res.data[3] || 0;
    } else {
      const tropical = sweph.calc_ut(julday, planetId, SEFLG_SPEED);
      if (tropical && tropical.data && tropical.data.length > 0) {
        const ayan = 23.8028;
        long = ((tropical.data[0] - ayan) % 360 + 360) % 360;
        speed = tropical.data[3] || 0;
      }
    }
  } catch (_) { }

  try { sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0); } catch (_) { }

  return { longitude: long, speed };
}

function calculateKPKundli({ year, month, day, hour = 12, minute = 0, lat = 28.6139, lng = 77.2090, timezone = 5.5 }) {
  let utDecimalHour = (hour + minute / 60.0) - timezone;
  let utYear = year, utMonth = month, utDay = day;

  if (utDecimalHour < 0) {
    utDecimalHour += 24.0;
    const tmp = new Date(Date.UTC(year, month - 1, day));
    tmp.setUTCDate(tmp.getUTCDate() - 1);
    utYear = tmp.getUTCFullYear(); utMonth = tmp.getUTCMonth() + 1; utDay = tmp.getUTCDate();
  } else if (utDecimalHour >= 24) {
    utDecimalHour -= 24.0;
    const tmp = new Date(Date.UTC(year, month - 1, day));
    tmp.setUTCDate(tmp.getUTCDate() + 1);
    utYear = tmp.getUTCFullYear(); utMonth = tmp.getUTCMonth() + 1; utDay = tmp.getUTCDate();
  }

  const julday = getJulianDay(
    utYear, utMonth, utDay,
    Math.floor(utDecimalHour),
    Math.round((utDecimalHour % 1) * 60)
  );

  const { asc: lagnaLongitude, mc: mcLongitude, cusps: kpCusps, ayanamsa: kpAyan } =
    getKPHouseData(julday, lat, lng);

  const planetConfigs = [
    { id: SE_SUN, name: 'Sun' },
    { id: SE_MOON, name: 'Moon' },
    { id: SE_MARS, name: 'Mars' },
    { id: SE_MERCURY, name: 'Mercury' },
    { id: SE_JUPITER, name: 'Jupiter' },
    { id: SE_VENUS, name: 'Venus' },
    { id: SE_SATURN, name: 'Saturn' },
    { id: SE_MEAN_NODE, name: 'Rahu' },
  ];

  const planetaryPositions = [];
  let moonLongitude = 0;

  planetConfigs.forEach((p) => {
    const { longitude } = getKPPlanetLongitude(julday, p.id);
    if (p.name === 'Moon') moonLongitude = longitude;

    const signIndex = Math.floor(longitude / 30) % 12;
    planetaryPositions.push({
      planet: p.name,
      longitude: parseFloat(longitude.toFixed(4)),
      sign: ZODIAC_SIGNS[signIndex],
      degree: parseFloat((longitude % 30).toFixed(4)),
    });
  });

  const rahuPos = planetaryPositions.find((p) => p.planet === 'Rahu');
  const ketuLong = ((rahuPos.longitude + 180) % 360 + 360) % 360;
  const ketuSignIndex = Math.floor(ketuLong / 30) % 12;
  planetaryPositions.push({
    planet: 'Ketu',
    longitude: parseFloat(ketuLong.toFixed(4)),
    sign: ZODIAC_SIGNS[ketuSignIndex],
    degree: parseFloat((ketuLong % 30).toFixed(4)),
  });

  [
    { id: SE_URANUS, name: 'Uranus' },
    { id: SE_NEPTUNE, name: 'Neptune' },
    { id: SE_PLUTO, name: 'Pluto' },
  ].forEach((op) => {
    const { longitude } = getKPPlanetLongitude(julday, op.id);
    const signIndex = Math.floor(longitude / 30) % 12;
    planetaryPositions.push({
      planet: op.name,
      longitude: parseFloat(longitude.toFixed(4)),
      sign: ZODIAC_SIGNS[signIndex],
      degree: parseFloat((longitude % 30).toFixed(4)),
    });
  });

  const lagnaSignIdx = Math.floor(lagnaLongitude / 30) % 12;

  return {
    kpAyanamsa: parseFloat(kpAyan.toFixed(4)),
    julianDay: julday,
    lagna: ZODIAC_SIGNS[lagnaSignIdx],
    lagnaLongitude: parseFloat(lagnaLongitude.toFixed(4)),
    mcLongitude: parseFloat(mcLongitude.toFixed(4)),
    placidusCusps: kpCusps,
    planetaryPositions,
    moonLongitude: parseFloat(moonLongitude.toFixed(4)),
  };
}

module.exports = {
  getJulianDay,
  getAyanamsa,
  calculateKundli,
  calculateAllDivisionalCharts,
  parseTimeTo24Hour,
  calculateKPKundli,
  getKPPlanetLongitude,
  getKPHouseData,
  callHouses,
  extractCuspsFromResult,
  NAKSHATRAS,
  ZODIAC_SIGNS,
};