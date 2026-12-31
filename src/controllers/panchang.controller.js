'use strict';

const https = require('https');
const {
  getTodayPanchang,
  getPanchangByDate,
  getMonthlyPanchangCalendar,
  getSankrantis,
} = require('../services/panchang.service');
const { resolveTimezoneOffset } = require('../utils/timezone.util');
const { getAllIndiaHolidays } = require('../services/modules/shreeDynamic.module');

// ─── OpenStreetMap Nominatim Helpers (Pure Dynamic Geocoding) ───────────────
async function fetchCoordinatesFromOSM(placeStr) {
  if (!placeStr) return { lat: 28.6139, lng: 77.2090 };
  return new Promise((resolve) => {
    const encodedQuery = encodeURIComponent(placeStr);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1`;
    const options = {
      headers: { 'User-Agent': 'YumantraVedicAstrologyApp/1.0 (contact@yumantra.com)' },
    };
    https.get(nominatimUrl, options, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const results = JSON.parse(data);
          if (Array.isArray(results) && results.length > 0) {
            resolve({ lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) });
          } else {
            resolve({ lat: 28.6139, lng: 77.2090 });
          }
        } catch { resolve({ lat: 28.6139, lng: 77.2090 }); }
      });
    }).on('error', () => { resolve({ lat: 28.6139, lng: 77.2090 }); });
  });
}

async function fetchPlaceFromOSM(lat, lng) {
  return new Promise((resolve) => {
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
    const options = {
      headers: { 'User-Agent': 'YumantraVedicAstrologyApp/1.0 (contact@yumantra.com)' },
    };
    https.get(nominatimUrl, options, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const results = JSON.parse(data);
          const addr = results.address || {};
          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.suburb ||
            addr.county ||
            addr.state_district ||
            results.name;
          const state = addr.state || addr.country;
          const formatted = city && state ? `${city}, ${state}` : city || results.display_name?.split(',')[0] || `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;
          resolve(formatted);
        } catch {
          resolve(`${lat.toFixed(2)}°, ${lng.toFixed(2)}°`);
        }
      });
    }).on('error', () => {
      resolve(`${lat.toFixed(2)}°, ${lng.toFixed(2)}°`);
    });
  });
}

/**
 * Extracts and prioritizes location parameters:
 * 1. Current location parameters from frontend: `latitude` / `lat`, `longitude` / `lng`
 * 2. Birth place from authenticated user profile: `req.user.latitude`, `req.user.longitude`, `req.user.placeOfBirth`
 * 3. Default fallback: New Delhi (28.6139° N, 77.2090° E, IST +5.5)
 */
async function extractLocationOptions(req) {
  const rawLat = req.query?.latitude ?? req.query?.lat ?? req.body?.latitude ?? req.body?.lat;
  const rawLng = req.query?.longitude ?? req.query?.lng ?? req.body?.longitude ?? req.body?.lng;
  const rawTz = req.query?.tz ?? req.query?.timezone ?? req.body?.tz ?? req.body?.timezone;
  const rawPlace = req.query?.place ?? req.query?.city ?? req.query?.placeName ?? req.body?.place ?? req.body?.city ?? req.body?.placeName;

  const parsedLat = rawLat != null && rawLat !== '' ? parseFloat(rawLat) : null;
  const parsedLng = rawLng != null && rawLng !== '' ? parseFloat(rawLng) : null;
  let tzOffsetHours = resolveTimezoneOffset(rawTz);

  const hasParamCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
  const useBirthPlace =
    req.query?.useBirthPlace === 'true' ||
    req.query?.source === 'birthplace' ||
    req.body?.useBirthPlace === true ||
    req.body?.source === 'birthplace';

  const userBirthLat = Number.isFinite(req.user?.latitude) ? req.user.latitude : null;
  const userBirthLng = Number.isFinite(req.user?.longitude) ? req.user.longitude : null;
  const userBirthPlace = req.user?.placeOfBirth || null;
  const hasBirthCoords = userBirthLat != null && userBirthLng != null;

  let lat;
  let lng;
  let locationSource;
  let placeName;

  if (useBirthPlace && hasBirthCoords) {
    // Explicitly requested user's birth place
    lat = userBirthLat;
    lng = userBirthLng;
    locationSource = 'birth_place';
    placeName = userBirthPlace || 'Birth Place';
  } else if (hasParamCoords) {
    // Current location coordinates passed from frontend params
    lat = parsedLat;
    lng = parsedLng;
    locationSource = 'current_location';
    if (rawPlace && typeof rawPlace === 'string' && rawPlace.trim()) {
      placeName = rawPlace.trim();
    } else {
      placeName = await fetchPlaceFromOSM(lat, lng);
    }
  } else if (rawPlace && typeof rawPlace === 'string' && rawPlace.trim()) {
    // Place/city name string passed
    const coords = await fetchCoordinatesFromOSM(rawPlace.trim());
    lat = coords.lat;
    lng = coords.lng;
    locationSource = 'current_location';
    placeName = rawPlace.trim();
  } else if (hasBirthCoords) {
    // No frontend coordinates passed, default to user's saved birth place
    lat = userBirthLat;
    lng = userBirthLng;
    locationSource = 'birth_place';
    placeName = userBirthPlace || 'Birth Place';
  } else {
    // Standard default fallback
    lat = 28.6139;
    lng = 77.2090;
    locationSource = 'default';
    placeName = 'New Delhi, India';
  }

  // Timezone offset fallback
  if ((tzOffsetHours == null || isNaN(tzOffsetHours)) && req.user?.birthDetails?.timezoneOffsetHours != null) {
    tzOffsetHours = req.user.birthDetails.timezoneOffsetHours;
  }
  if (tzOffsetHours == null || isNaN(tzOffsetHours)) {
    tzOffsetHours = 5.5; // Default IST
  }

  return {
    lat,
    lng,
    tzOffsetHours,
    locationSource,
    placeName,
  };
}

// @desc Get Today's Live Vedic Panchang & Vikram Samvat Elements
// @route GET /api/v1/panchang/today
const getPanchang = async (req, res, next) => {
  try {
    const locationOptions = await extractLocationOptions(req);
    const dateInput = req.query?.date || req.body?.date ? new Date(req.query?.date || req.body?.date) : new Date();

    const panchangData = getTodayPanchang({
      date: dateInput,
      ...locationOptions,
      includeChoghadiya: true,
    });

    res.json({ success: true, data: panchangData });
  } catch (error) {
    next(error);
  }
};

// @desc Get Drik Panchang for Any Specific Date & Location
// @route GET /api/v1/panchang/day
const getDayPanchang = async (req, res, next) => {
  try {
    const locationOptions = await extractLocationOptions(req);
    const dateStr = req.query?.date || req.body?.date || new Date().toISOString().split('T')[0];
    const dateObj = new Date(dateStr);

    if (isNaN(dateObj.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date parameter. Use YYYY-MM-DD.' });
    }

    const panchangData = getPanchangByDate(dateObj, {
      ...locationOptions,
      includeChoghadiya: true,
    });

    res.json({ success: true, data: panchangData });
  } catch (error) {
    next(error);
  }
};

// @desc Get Monthly Vikram Samvat Hindu Calendar Grid
// @route GET /api/v1/panchang/calendar
const getMonthlyCalendarController = async (req, res, next) => {
  try {
    const locationOptions = await extractLocationOptions(req);
    const now = new Date();
    const year = req.query?.year || req.body?.year ? parseInt(req.query?.year || req.body?.year, 10) : now.getFullYear();
    const month = req.query?.month || req.body?.month ? parseInt(req.query?.month || req.body?.month, 10) : now.getMonth() + 1;

    if (isNaN(year) || year < 100 || year > 3000) {
      return res.status(400).json({ success: false, message: 'Invalid year.' });
    }
    if (isNaN(month) || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'Invalid month (1-12).' });
    }

    const calendarType = req.query?.calendarType || req.body?.calendarType;
    const calendarData = getMonthlyPanchangCalendar(year, month, {
      ...locationOptions,
      ...(calendarType ? { calendarType } : {}),
    });
    res.json({ success: true, data: calendarData });
  } catch (error) {
    next(error);
  }
};

// @desc Get Solar Sankrantis in a Year
// @route GET /api/v1/panchang/sankranti
const getSankrantisController = async (req, res, next) => {
  try {
    const { tzOffsetHours } = await extractLocationOptions(req);
    const year = req.query?.year || req.body?.year ? parseInt(req.query?.year || req.body?.year, 10) : new Date().getFullYear();
    const sankrantis = getSankrantis(year, tzOffsetHours);

    res.json({
      success: true,
      year,
      totalSankrantis: sankrantis.length,
      data: sankrantis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Major Festivals & Fasting Days in a Month
// @route GET /api/v1/panchang/festivals
const getFestivalsController = async (req, res, next) => {
  try {
    const locationOptions = await extractLocationOptions(req);
    const now = new Date();
    const year = req.query?.year || req.body?.year ? parseInt(req.query?.year || req.body?.year, 10) : now.getFullYear();
    const month = req.query?.month || req.body?.month ? parseInt(req.query?.month || req.body?.month, 10) : now.getMonth() + 1;

    const calendar = getMonthlyPanchangCalendar(year, month, locationOptions);
    const festivalDays = calendar.days
      .filter((d) => d.festivals && d.festivals.length > 0)
      .map((d) => ({
        date: d.date,
        day: d.day,
        tithi: d.tithi,
        lunarMonth: d.lunarMonth.amanta,
        purnimantaMonth: d.lunarMonth.purnimanta,
        paksha: d.lunarMonth.paksha,
        festivals: d.festivals,
      }));

    res.json({
      success: true,
      year,
      month,
      totalFestivalDays: festivalDays.length,
      data: festivalDays,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Dynamic Upcoming All-India Holidays & Major Festivals for ANY Year
// @route GET /api/v1/panchang/holidays
const getHolidaysController = async (req, res, next) => {
  try {
    const locationOptions = await extractLocationOptions(req);
    const year = req.query?.year ? parseInt(req.query.year, 10) : new Date().getFullYear();
    const includePast = req.query?.includePast === 'true';
    const data = getAllIndiaHolidays(year, { ...locationOptions, includePast });
    res.json({
      success: true,
      ...data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPanchang,
  getDayPanchang,
  getMonthlyCalendarController,
  getSankrantisController,
  getFestivalsController,
  getHolidaysController,
};