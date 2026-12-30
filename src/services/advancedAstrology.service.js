const {
  calculateKundli,
  calculateKPKundli,
  parseTimeTo24Hour,
  ZODIAC_SIGNS,
} = require('./astrology.service');

const {
  getSignLord,
  getAvakahadaChakra,
  getFavourablePoints,
  getGhatakChakra,
} = require('./modules/avakahada.module');

const {
  calculateNavamshaChart,
  getShodashvargaTable,
} = require('./modules/divisional.module');

const {
  calculateVimshottariDashaTimeline,
  calculateYoginiDasha,
} = require('./modules/dasha.module');

const { calculateAshtakvarga } = require('./modules/ashtakvarga.module');

const {
  calculateSadeSati,
  calculateKaalSarpDosh,
} = require('./modules/doshas.module');

const { calculateJaiminiKarakas } = require('./modules/jaimini.module');

const {
  calculatePlanetaryConsiderations,
  calculatePanchadhaMaitri,
} = require('./modules/planetaryStrength.module');

const {
  calculateKPPositions,
  generateDynamicLifePredictions,
} = require('./modules/predictions.module');

const { calculateVarshaphal } = require('./modules/varshaphal.module');
const { calculateShadbala } = require('./modules/shadbala.module');
const { calculateLalKitabReport } = require('./modules/lalkitab.module');

// ============================================================================
// WEEKDAY LORD LOOKUP
// ============================================================================
const WEEKDAY_LORDS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
// JS Date.getDay(): Sunday=0, Monday=1, ..., Saturday=6

// ============================================================================
// Chalit table builder
// ============================================================================
function buildChalitTable(sripatiBhavas) {
  if (!sripatiBhavas || sripatiBhavas.length !== 12) return [];

  const fmt = (deg) =>
    `${Math.floor(deg % 30).toString().padStart(2, '0')}.` +
    `${Math.floor((deg % 1) * 60).toString().padStart(2, '0')}.00`;

  return sripatiBhavas.map((b) => ({
    bhav: b.bhav,
    beginSign: ZODIAC_SIGNS[Math.floor(b.begin / 30) % 12],
    bhavBegin: fmt(b.begin),
    midSign: ZODIAC_SIGNS[Math.floor(b.mid / 30) % 12],
    midBhav: fmt(b.mid),
  }));
}

// ============================================================================
// MASTER ORCHESTRATOR — 25-Module Vedic Report
// ============================================================================
function calculateCompleteAdvancedAstrology(bodyParams) {
  const {
    dateOfBirth,
    timeOfBirth,
    placeOfBirth,
    latitude,
    longitude,
    personName,
    name,
    gender,
    timezone,
  } = bodyParams;

  const effectiveName = personName || name || 'Vedic Seeker';
  const dob = dateOfBirth ? new Date(dateOfBirth) : new Date('2001-12-06');
  const { hour, minute } = parseTimeTo24Hour(timeOfBirth || '16:30');
  const lat = parseFloat(latitude || 25.3463);
  const lng = parseFloat(longitude || 74.6364);
  const tz = typeof timezone === 'number' ? timezone : 5.5;

  // =========================================================================
  // CORE KUNDLI (Lahiri)
  // =========================================================================
  const baseKundli = calculateKundli({
    year: dob.getFullYear(),
    month: dob.getMonth() + 1,
    day: dob.getDate(),
    hour,
    minute,
    lat,
    lng,
    timezone: tz,
  });

  const moonPos =
    baseKundli.planetaryPositions.find((p) => p.planet === 'Moon') || {
      longitude: 125.72,
      sign: 'Cancer',
      degree: 15,
      house: 1,
    };

  const sunPos =
    baseKundli.planetaryPositions.find((p) => p.planet === 'Sun') || {
      longitude: 175.20,
      sign: 'Virgo',
      degree: 25,
      house: 1,
    };

  const moonSign = baseKundli.moonSign;
  const lagnaLongitude = baseKundli.lagnaLongitude;
  const lagnaSignIdx = ZODIAC_SIGNS.indexOf(baseKundli.lagna);
  const sripatiBhavas = baseKundli.sripatiBhavas || null;

  // =========================================================================
  // 1. Avakahada Chakra
  // =========================================================================
  const avakahadaChakra = getAvakahadaChakra({
    moonSign,
    nakshatra: baseKundli.nakshatra,
    pada: baseKundli.pada,
    lagna: baseKundli.lagna,
    moonLongitude: moonPos.longitude,
    sunLongitude: sunPos.longitude,
    julianDay: baseKundli.julianDay,
    longitude: lng,
  });

  // =========================================================================
  // 2. Favourable Points
  // =========================================================================
  const favourablePoints = getFavourablePoints(moonSign);

  // =========================================================================
  // 3. Ghatak Chakra
  // =========================================================================
  const ghatakChakra = getGhatakChakra(moonSign);

  // =========================================================================
  // 5. Navamsha
  // =========================================================================
  const navamshaChart = calculateNavamshaChart(baseKundli.planetaryPositions);

  // =========================================================================
  // 6. Vimshottari Dasha
  // =========================================================================
  const vimshottariDasha = calculateVimshottariDashaTimeline(
    moonPos.longitude,
    dob
  );

  // =========================================================================
  // 7. Ashtakvarga
  // =========================================================================
  const ashtakvargaTable = calculateAshtakvarga(
    baseKundli.planetaryPositions,
    lagnaSignIdx
  );

  // =========================================================================
  // 12. Sade Sati
  // =========================================================================
  const sadeSatiReport = calculateSadeSati(moonSign, dob);

  // =========================================================================
  // 13. Kaal Sarp
  // =========================================================================
  const kaalSarpDosh = calculateKaalSarpDosh(baseKundli.planetaryPositions);

  // =========================================================================
  // 14. Varshaphal
  // =========================================================================
  const varshapal = calculateVarshaphal({
    natalSunLongitude: sunPos.longitude,
    natalLagna: baseKundli.lagna,
    natalMoonSign: moonSign,
    dob,
    birthHour: hour,
    birthMinute: minute,
    lat,
    lng,
    timezone: tz,
    gender: gender || 'male',
  });

  // =========================================================================
  // 15. Yogini Dasha
  // =========================================================================
  const yoginiDasha = calculateYoginiDasha(moonPos.longitude, dob);

  // =========================================================================
  // 16. Jaimini Karakas
  // =========================================================================
  const jaiminiSystem = calculateJaiminiKarakas(
    baseKundli.planetaryPositions,
    dob,
    baseKundli.lagna
  );

  // =========================================================================
  // 19. Lal Kitab
  // =========================================================================
  const lalKitabReport = calculateLalKitabReport(
    baseKundli.planetaryPositions,
    baseKundli.lagna,
    dob
  );

  // =========================================================================
  // 20. Planetary Considerations
  // =========================================================================
  const planetaryConsiderations = calculatePlanetaryConsiderations(
    baseKundli.planetaryPositions,
    baseKundli.lagna
  );

  // =========================================================================
  // 21. Shodashvarga
  // =========================================================================
  const shodashvargaTable = getShodashvargaTable(
    baseKundli.planetaryPositions,
    lagnaLongitude
  );

  // =========================================================================
  // 22. KP (Krishnamurti Padhdhati) — KP ayanamsa + Placidus cusps + Mean Node
  // =========================================================================
  const kpKundli = calculateKPKundli({
    year: dob.getFullYear(),
    month: dob.getMonth() + 1,
    day: dob.getDate(),
    hour,
    minute,
    lat,
    lng,
    timezone: tz,
  });

  const kpSystem = calculateKPPositions(
    kpKundli.planetaryPositions,
    kpKundli.lagnaLongitude,
    kpKundli.placidusCusps
  );

  // =========================================================================
  // 23. Panchadha Maitri (5-fold friendship)
  // =========================================================================
  const friendshipTable = calculatePanchadhaMaitri(
    baseKundli.planetaryPositions
  );

  // =========================================================================
  // 24. Shadbala & Bhavabala
  // =========================================================================
  const birthHourDecimal = hour + minute / 60;
  const weekdayLord = WEEKDAY_LORDS[dob.getDay()];

  // Simplified: use weekday lord as Hora ruler too
  // (Real hora ruler = weekday lord of the hora in which birth occurred)
  const horaRuler = weekdayLord;

  // Varsha/Masa lords — use Sun as fallback (real computation requires
  // ahargana calculations which are complex)
  const varshaLord = 'Sun';
  const masaLord = 'Sun';

  const shadbalaBhavbala = calculateShadbala(
    baseKundli.planetaryPositions,
    birthHourDecimal,
    {
      moonLong: moonPos.longitude,
      sunLong: sunPos.longitude,
      weekdayLord,
      horaRuler,
      varshaLord,
      masaLord,
      lagnaSign: baseKundli.lagna,
      placidusCusps: baseKundli.placidusCusps,
    }
  );

  // =========================================================================
  // 9-10. Nakshatra Phala + Life Predictions
  // =========================================================================
  const lifePredictions = generateDynamicLifePredictions(baseKundli);

  // =========================================================================
  // 8. Chalit Table
  // =========================================================================
  const chalitTable = buildChalitTable(sripatiBhavas);

  // =========================================================================
  // RETURN — 25-Module Report
  // =========================================================================
  return {
    calculationEngine:
      'Official Swiss Ephemeris (sweph 2.10.3 Modular Vedic Engine)',

    userBirthDetails: {
      name: effectiveName,
      dateOfBirth: dob.toISOString().split('T')[0],
      timeOfBirth: timeOfBirth || '16:30',
      placeOfBirth: placeOfBirth || 'Bhilwara, India',
      latitude: lat,
      longitude: lng,
    },

    divisionalCharts: baseKundli.divisionalCharts,

    '1_avakahadaChakra': avakahadaChakra,
    '2_favourablePoints': favourablePoints,
    '3_ghatakChakra': ghatakChakra,
    '4_lagnaChart': baseKundli.planetaryPositions,
    '5_navamshaChart': navamshaChart,
    '6_vimshottariDashaTimeline': vimshottariDasha,
    '7_ashtakvargaTable': ashtakvargaTable,
    '8_chalitTable': chalitTable,
    '9_nakshatraPhala': lifePredictions.nakshatraPhal,
    '10_lifePredictions': lifePredictions.lifePredictions,
    '11_manglikDoshReport': baseKundli.manglikFullReport || {
      isManglik: baseKundli.isManglik,
      report: baseKundli.manglikReport,
    },
    '12_sadeSatiReport': sadeSatiReport,
    '13_kalsarpaDoshReport': kaalSarpDosh,
    '14_varshapalSolarReturn': varshapal,
    '15_yoginiDasha': yoginiDasha,
    '16_jaminiSystemKarakas': jaiminiSystem,
    '17_charDashaSystem': {
      lagnaSign: baseKundli.lagna,
      charMahaDasha: jaiminiSystem.charMahaDasha,
    },
    '18_transitTodayGochar': (() => {
      const { calculateTransitToday } = require('./modules/transitToday.module');
      const report = calculateTransitToday(baseKundli.lagna);
      return {
        liveDate: report.liveDate,
        moonSign: baseKundli.moonSign,
        sunSign: sunPos.sign,
        natalLagna: baseKundli.lagna,
        transits: report.transits,
      };
    })(),
    '19_lalKitabReport': lalKitabReport,
    '20_planetConsiderations': planetaryConsiderations,
    '21_shodasvargaTable': shodashvargaTable,
    '22_nakshatraNadi': kpSystem,
    '23_friendshipTablePanchadha': friendshipTable,
    '24_shadbalaAndBhavbala': shadbalaBhavbala,
    '25_prastharashtakvargaTable': ashtakvargaTable.prastharashtakvarga,
  };
}

module.exports = {
  calculateCompleteAdvancedAstrology,
};