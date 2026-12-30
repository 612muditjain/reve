const { calculateKundli, parseTimeTo24Hour, ZODIAC_SIGNS } = require('../services/astrology.service');
const { calculateCompleteAdvancedAstrology } = require('../services/advancedAstrology.service');

const {
  computeDailyLuckyNumbers,
  computeLuckyTime,
  getTithiCaveat,
  computeDailyRemedy,
  computeRatings,
  buildDailyPrediction,
  buildCareerAdvice,
  buildLoveAdvice,
  buildGuidance,
  computeLifePathNumber,
  MOOD_BY_MOON_HOUSE,
  PLANET_COLORS,
  RULING_PLANET_BY_SIGN,
  COMPATIBILITY_BY_SIGN,
} = require('../utils/horoscopeHelpers');

// In-Memory Fast Cache for Ephemeris Calculations
const kundliCalculationCache = new Map();
const MAX_CACHE_ENTRIES = 1000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours TTL

function getCacheKey({ dob, hour, minute, lat, lng, tab }) {
  return `${dob}_${hour}_${minute}_${Number(lat).toFixed(4)}_${Number(lng).toFixed(4)}_tab_${tab || 'all'}`;
}

function getFromCache(key) {
  const item = kundliCalculationCache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > CACHE_TTL_MS) {
    kundliCalculationCache.delete(key);
    return null;
  }
  return item.data;
}

function setInCache(key, data) {
  if (kundliCalculationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = kundliCalculationCache.keys().next().value;
    kundliCalculationCache.delete(oldestKey);
  }
  kundliCalculationCache.set(key, { timestamp: Date.now(), data });
}

/**
 * Filter & format Kundli payload specifically for the requested Tab
 * Tabs supported: general, charts, dasha, dosha, remedies, all
 */
function buildKundliTabData({ baseKundli, fullReport, tab, userProfile }) {
  const normTab = (tab || 'all').toLowerCase().trim();

  switch (normTab) {
    case 'general':
    case 'basic':
      return {
        tab: 'general',
        title: 'General Details (सामान्य विवरण)',
        userProfile,
        lagna: baseKundli.lagna,
        lagnaDegree: baseKundli.lagnaDegree,
        moonSign: baseKundli.moonSign,
        sunSign: baseKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || 'Scorpio',
        nakshatra: baseKundli.nakshatra,
        pada: baseKundli.pada,
        isManglik: baseKundli.isManglik,
        manglikReport: baseKundli.manglikReport,
        planetaryPositions: baseKundli.planetaryPositions,
        avakahadaChakra: fullReport?.['1_avakahadaChakra'] || null,
        favourablePoints: fullReport?.['2_favourablePoints'] || null,
        ghatakChakra: fullReport?.['3_ghatakChakra'] || null,
        nakshatraPhala: fullReport?.['9_nakshatraPhala'] || null,
      };

    case 'charts':
    case 'chart':
      return {
        tab: 'charts',
        title: 'Kundli & Divisional Charts (कुंडली चक्र)',
        userProfile,
        lagnaSign: baseKundli.lagna,
        divisionalCharts: baseKundli.divisionalCharts,
        lagnaChart: baseKundli.planetaryPositions,
        navamshaChart: fullReport?.['5_navamshaChart'] || null,
        chalitTable: fullReport?.['8_chalitTable'] || null,
        shodashvargaTable: fullReport?.['21_shodasvargaTable'] || null,
      };

    case 'dasha':
    case 'dashas':
      return {
        tab: 'dasha',
        title: 'Dasha Timelines (दशा चक्र)',
        userProfile,
        vimshottariDasha: fullReport?.['6_vimshottariDashaTimeline'] || null,
        yoginiDasha: fullReport?.['15_yoginiDasha'] || null,
        charDasha: fullReport?.['17_charDashaSystem'] || null,
      };

    case 'dosha':
    case 'doshas':
      return {
        tab: 'dosha',
        title: 'Dosha Analysis (दोष विचार)',
        userProfile,
        isManglik: baseKundli.isManglik,
        manglikReport: baseKundli.manglikReport,
        sadeSatiReport: fullReport?.['12_sadeSatiReport'] || null,
        kalsarpaDoshReport: fullReport?.['13_kalsarpaDoshReport'] || null,
      };

    case 'remedies':
    case 'upay':
    case 'predictions':
      return {
        tab: 'remedies',
        title: 'Remedies & Predictions (उपाय व फलित)',
        userProfile,
        favourablePoints: fullReport?.['2_favourablePoints'] || null,
        lalKitabReport: fullReport?.['19_lalKitabReport'] || null,
        lifePredictions: fullReport?.['10_lifePredictions'] || null,
        varshapal: fullReport?.['14_varshapalSolarReturn'] || null,
        shadbalaAndBhavbala: fullReport?.['24_shadbalaAndBhavbala'] || null,
        friendshipTable: fullReport?.['23_friendshipTablePanchadha'] || null,
      };

    case 'all':
    default:
      return {
        ...baseKundli,
        userProfile,
        userBirthDetails: {
          name: userProfile?.name || 'Vedic Seeker',
          dateOfBirth: userProfile?.dateOfBirth,
          timeOfBirth: userProfile?.timeOfBirth,
          placeOfBirth: userProfile?.placeOfBirth,
          latitude: userProfile?.latitude,
          longitude: userProfile?.longitude,
        },
        fullReport,
      };
  }
}

// @desc Generate Kundli by Tab (?tab=general|charts|dasha|dosha|remedies)
// @route GET /api/v1/astrology/kundli
// @route POST /api/v1/astrology/kundli
const getKundli = async (req, res, next) => {
  try {
    const params = { ...req.query, ...req.body };
    const tab = (params.tab || 'all').toLowerCase().trim();
    const dateOfBirth = params.dateOfBirth || params.dob || req.user?.dateOfBirth;
    const timeOfBirth = params.timeOfBirth || params.tob || req.user?.timeOfBirth;
    const latitude = params.latitude || params.lat || req.user?.latitude;
    const longitude = params.longitude || params.lng || params.lon || req.user?.longitude;
    const name = params.name || params.personName || req.user?.name || 'Vedic Seeker';
    const forceRefresh = params.refresh === 'true' || params.refresh === true || params.forceRefresh === 'true';

    if (!dateOfBirth || !timeOfBirth) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'dateOfBirth and timeOfBirth are required to calculate Kundli.',
      });
    }

    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime())) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid dateOfBirth format provided.',
      });
    }

    const { hour, minute } = parseTimeTo24Hour(timeOfBirth);
    const lat = latitude !== undefined ? parseFloat(latitude) : 25.3463;
    const lng = longitude !== undefined ? parseFloat(longitude) : 74.6364;

    const dobStr = dob.toISOString().split('T')[0];
    const cacheKey = getCacheKey({ dob: dobStr, hour, minute, lat, lng, tab });

    let cachedData = null;
    let fromCache = false;

    if (!forceRefresh) {
      cachedData = getFromCache(cacheKey);
      if (cachedData) {
        fromCache = true;
      }
    }

    if (!cachedData) {
      const year = dob.getFullYear();
      const month = dob.getMonth() + 1;
      const day = dob.getDate();

      const baseKundli = calculateKundli({
        year,
        month,
        day,
        hour,
        minute,
        lat,
        lng,
      });

      // Compute modular full report if tab requires extended sections
      let fullReport = null;
      if (['general', 'basic', 'charts', 'chart', 'dasha', 'dosha', 'remedies', 'all'].includes(tab)) {
        fullReport = calculateCompleteAdvancedAstrology({
          personName: name,
          gender: params.gender || 'male',
          dateOfBirth: dobStr,
          timeOfBirth,
          placeOfBirth: params.placeOfBirth || 'Bhilwara, India',
          latitude: lat,
          longitude: lng,
        });
      }

      const userProfile = {
        name,
        dateOfBirth: dobStr,
        timeOfBirth,
        latitude: lat,
        longitude: lng,
        astroId: req.user?.astroId,
      };

      cachedData = buildKundliTabData({
        baseKundli,
        fullReport,
        tab,
        userProfile,
      });

      setInCache(cacheKey, cachedData);
    }

    res.set('X-Cache', fromCache ? 'HIT' : 'MISS');
    res.set('Cache-Control', 'public, max-age=86400');

    res.json({
      success: true,
      fromCache,
      tab,
      data: cachedData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Birth Kundli by Tab (Stateless, Token-Free)
// @route GET /api/v1/astrology/my-kundli?tab=general|charts|dasha|dosha|remedies
const getMyKundli = async (req, res, next) => {
  try {
    const params = { ...req.query, ...req.body };
    const tab = (params.tab || 'all').toLowerCase().trim();
    const forceRefresh = params.refresh === 'true' || params.forceRefresh === 'true';

    const rawDob = params.dateOfBirth || params.dob;
    const timeOfBirthStr = params.timeOfBirth || params.tob;
    const userName = params.name || params.personName || 'Vedic Seeker';
    const placeOfBirth = params.placeOfBirth || params.pob || 'New Delhi, India';

    if (!rawDob || !timeOfBirthStr) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'dateOfBirth and timeOfBirth are required to generate your Kundli.',
      });
    }

    const dob = new Date(rawDob);
    if (isNaN(dob.getTime())) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid dateOfBirth format.',
      });
    }

    const { hour, minute } = parseTimeTo24Hour(timeOfBirthStr);

    const lat = params.latitude || params.lat || 28.6139;
    const lng = params.longitude || params.lng || 77.2090;

    const gender = (params.gender || 'male').toString().toLowerCase();
    const dobStr = dob.toISOString().split('T')[0];
    const cacheKey = `kundli_${dobStr}_${hour}_${minute}_${Number(lat).toFixed(4)}_${Number(lng).toFixed(4)}_${gender}_tab_${tab}`;

    let cachedData = null;
    let fromCache = false;

    if (!forceRefresh) {
      cachedData = getFromCache(cacheKey);
      if (cachedData) {
        fromCache = true;
      }
    }

    if (!cachedData) {
      const year = dob.getFullYear();
      const month = dob.getMonth() + 1;
      const day = dob.getDate();

      const baseKundli = calculateKundli({
        year,
        month,
        day,
        hour,
        minute,
        lat: Number(lat),
        lng: Number(lng),
      });

      let fullReport = null;
      if (['general', 'basic', 'charts', 'chart', 'dasha', 'dosha', 'remedies', 'all'].includes(tab)) {
        fullReport = calculateCompleteAdvancedAstrology({
          personName: userName,
          gender,
          dateOfBirth: dobStr,
          timeOfBirth: timeOfBirthStr,
          placeOfBirth,
          latitude: Number(lat),
          longitude: Number(lng),
        });
      }

      const userProfile = {
        name: userName,
        gender,
        dateOfBirth: dobStr,
        timeOfBirth: timeOfBirthStr,
        placeOfBirth,
        latitude: Number(lat),
        longitude: Number(lng),
      };

      cachedData = buildKundliTabData({
        baseKundli,
        fullReport,
        tab,
        userProfile,
      });

      setInCache(cacheKey, cachedData);
    }

    res.set('X-Cache', fromCache ? 'HIT' : 'MISS');
    res.set('Cache-Control', 'public, max-age=86400');

    res.json({
      success: true,
      fromCache,
      tab,
      data: cachedData,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// DAILY HOROSCOPE — sign-specific, fully dynamic with remedies + ratings
// ============================================================================
// @desc Get Daily Horoscope Prediction dynamically computed via Swiss Ephemeris Gochar
// @route GET /api/v1/astrology/horoscope/daily?zodiac=Sagittarius
const getDailyHoroscope = async (req, res, next) => {
  try {
    const zodiac = req.query.zodiac || req.query.sign || 'Sagittarius';
    const now = new Date();

    const lat = parseFloat(req.query.lat ?? req.query.latitude) || 28.6139;
    const lng = parseFloat(req.query.lng ?? req.query.longitude) || 77.2090;
    const tz = 5.5;

    // Calculate TODAY's live transit chart at current query moment
    const todayKundli = calculateKundli({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      lat,
      lng,
      timezone: tz,
    });

    const sun = todayKundli.planetaryPositions.find((p) => p.planet === 'Sun');
    const jup = todayKundli.planetaryPositions.find((p) => p.planet === 'Jupiter');
    const ven = todayKundli.planetaryPositions.find((p) => p.planet === 'Venus');
    const sat = todayKundli.planetaryPositions.find((p) => p.planet === 'Saturn');
    const mars = todayKundli.planetaryPositions.find((p) => p.planet === 'Mars');

    const ZODIAC_INDEXES = {
      Aries: 0, Taurus: 1, Gemini: 2, Cancer: 3, Leo: 4, Virgo: 5,
      Libra: 6, Scorpio: 7, Sagittarius: 8, Capricorn: 9, Aquarius: 10, Pisces: 11,
    };

    const targetSignIdx = ZODIAC_INDEXES[zodiac] !== undefined ? ZODIAC_INDEXES[zodiac] : 8;

    const sunSignIdx = ZODIAC_SIGNS.indexOf(sun?.sign || 'Virgo');
    const jupSignIdx = ZODIAC_SIGNS.indexOf(jup?.sign || 'Gemini');
    const venSignIdx = ZODIAC_SIGNS.indexOf(ven?.sign || 'Scorpio');
    const marsSignIdx = ZODIAC_SIGNS.indexOf(mars?.sign || 'Aquarius');

    const sunHouse = ((sunSignIdx - targetSignIdx + 12) % 12) + 1;
    const moonHouse = ((ZODIAC_SIGNS.indexOf(todayKundli.moonSign) - targetSignIdx + 12) % 12) + 1;
    const jupHouse = ((jupSignIdx - targetSignIdx + 12) % 12) + 1;
    const venHouse = ((venSignIdx - targetSignIdx + 12) % 12) + 1;
    const marsHouse = ((marsSignIdx - targetSignIdx + 12) % 12) + 1;

    // ---- SIGN-SPECIFIC + DAILY DYNAMIC ----
    const luckyInfo = computeDailyLuckyNumbers(todayKundli, targetSignIdx, now);
    const luckyTime = computeLuckyTime(now);
    const varaName = luckyInfo.varaName;
    const tithiInfo = getTithiCaveat(luckyInfo.tithi);

    // Remedy (sign × weekday lookup) + ratings (transit-based)
    const remedy = computeDailyRemedy(zodiac, varaName);
    const ratings = computeRatings(
      zodiac,
      sunHouse,
      moonHouse,
      jupHouse,
      venHouse,
      sat?.isRetrograde || false,
      marsHouse
    );

    let lifePathNumber = null;
    const dobParam = req.query.dob || req.query.dateOfBirth;
    if (dobParam) {
      lifePathNumber = computeLifePathNumber(dobParam);
    }

    const dominantPlanet = luckyInfo.rulingPlanet;

    const horoscopeData = {
      calculationEngine: 'Yumantra Swiss Ephemeris Engine (sweph 2.10.3, Lahiri Sidereal)',
      horoscope: {
        zodiacSign: zodiac,
        rulingPlanet: RULING_PLANET_BY_SIGN[zodiac] || 'Jupiter ♃',
        date: now.toISOString().split('T')[0],

        prediction: buildDailyPrediction(
          zodiac,
          sunHouse,
          moonHouse,
          todayKundli.nakshatra,
          todayKundli.pada,
          luckyInfo.tithi,
          varaName,
          tithiInfo
        ),

        careerAdvice: buildCareerAdvice(zodiac, sunHouse, jupHouse, sat?.isRetrograde || false),
        loveAdvice: buildLoveAdvice(zodiac, moonHouse, venHouse, now.getDay() === 5),

        mood: MOOD_BY_MOON_HOUSE[moonHouse] || 'Balanced & Steady',
        luckyTime: luckyTime,
        luckyColor: (PLANET_COLORS[luckyInfo.nakshatraLord] || ['Golden Yellow', 'Orange']).join(' and '),
        compatibility: COMPATIBILITY_BY_SIGN[zodiac] || 'Aries & Leo',

        // NEW FIELDS
        remedy: remedy,
        ratings: ratings,

        guidanceTitle: `Daily Cosmic Guidance for ${zodiac}`,
        guidanceDesc: buildGuidance(zodiac, dominantPlanet, luckyTime),

        planetaryAspect: `Sun in House ${sunHouse} (${sun?.sign} ${sun?.degree}°) | Moon in House ${moonHouse} (${todayKundli.moonSign} ${todayKundli.nakshatra} Pada ${todayKundli.pada})`,
      },

      luckyNumbers: luckyInfo.numbers,
      lifePathNumber: lifePathNumber,

      _meta: {
        computedAt: now.toISOString(),
        nakshatraLord: luckyInfo.nakshatraLord,
        nakshatra: luckyInfo.nakshatraName,
        tithi: luckyInfo.tithi,
        vara: luckyInfo.varaName,
        moonHouse: luckyInfo.moonHouse,
        dailyLuckyNumber: luckyInfo.dailyLucky,
      },
    };

    res.json({
      success: true,
      data: horoscopeData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Swiss Ephemeris Divisional Charts (All 10 Classical Charts, Stateless)
// @route GET /api/v1/astrology/divisional-charts
// @route POST /api/v1/astrology/divisional-charts
const getDivisionalCharts = async (req, res, next) => {
  try {
    const params = { ...req.query, ...req.body };
    const rawDob = params.dateOfBirth || params.dob;
    const rawTob = params.timeOfBirth || params.tob;

    if (!rawDob || !rawTob) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'dateOfBirth and timeOfBirth are required to calculate divisional charts.',
      });
    }

    const dob = new Date(rawDob);
    if (isNaN(dob.getTime())) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid dateOfBirth.',
      });
    }

    const { hour, minute } = parseTimeTo24Hour(rawTob);

    const myKundli = calculateKundli({
      year: dob.getFullYear(),
      month: dob.getMonth() + 1,
      day: dob.getDate(),
      hour,
      minute,
      lat: parseFloat(params.latitude ?? params.lat) || 28.6139,
      lng: parseFloat(params.longitude ?? params.lng) || 77.2090,
    });

    res.json({
      success: true,
      engine: myKundli.engine,
      lagna: myKundli.lagna,
      divisionalCharts: myKundli.divisionalCharts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getKundli,
  getMyKundli,
  getDailyHoroscope,
  getDivisionalCharts,
};