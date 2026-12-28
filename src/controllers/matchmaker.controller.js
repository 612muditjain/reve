const { calculateMatch } = require('../services/matchmaker.service');
const { parseTimeTo24Hour } = require('../services/astrology.service');
const https = require('https');

// Dynamic OpenStreetMap Nominatim Geocoding helper
async function fetchCoordinatesFromOSM(placeStr) {
  if (!placeStr) return { lat: 28.6139, lng: 77.2090 };

  return new Promise((resolve) => {
    const encodedQuery = encodeURIComponent(placeStr);
    const url = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1`;
    const options = {
      headers: { 'User-Agent': 'YumantraVedicAstrologyApp/1.0 (contact@yumantra.com)' },
    };

    https.get(url, options, (apiRes) => {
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
    }).on('error', () => resolve({ lat: 28.6139, lng: 77.2090 }));
  });
}

// Helper to parse person data from request body
async function parsePersonData(person) {
  if (!person) throw new Error('Person data missing');

  const tobRaw = person.tob || person.timeOfBirth;
  if (!tobRaw) throw new Error(`Missing required field: timeOfBirth (tob) for ${person.name || 'person'}`);

  const time = parseTimeTo24Hour(tobRaw);

  let lat = person.lat !== undefined && person.lat !== null ? parseFloat(person.lat)
          : person.latitude !== undefined ? parseFloat(person.latitude) : null;
  let lng = person.lng !== undefined && person.lng !== null ? parseFloat(person.lng)
          : person.longitude !== undefined ? parseFloat(person.longitude) : null;

  const pob = person.pob || person.placeOfBirth || '';
  if (lat === null || isNaN(lat) || lng === null || isNaN(lng)) {
    const coords = await fetchCoordinatesFromOSM(pob);
    lat = coords.lat;
    lng = coords.lng;
  }

  const dob = person.dob || person.dateOfBirth;
  if (!dob) throw new Error(`Missing required field: dateOfBirth (dob) for ${person.name || 'person'}`);
  const dobObj = new Date(dob);
  if (isNaN(dobObj.getTime())) throw new Error(`Invalid date of birth: ${dob}`);

  return {
    name: person.name || 'Person',
    year: dobObj.getFullYear(),
    month: dobObj.getMonth() + 1,
    day: dobObj.getDate(),
    hour: time.hour,
    minute: time.minute,
    lat,
    lng,
  };
}

// @desc Universal Matchmaking for 4 forms (relationship, business, friends, family)
// @route POST /api/v1/astrology/matchmaking
const matchMake = async (req, res, next) => {
  try {
    const { person1, person2, formType = 'relationship' } = req.body;

    if (!person1 || !person2) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Matchmaking Error: Missing person1 or person2 details.',
      });
    }

    const validForms = ['relationship', 'business', 'friends', 'family'];
    const normalizedForm = String(formType).toLowerCase().trim();
    if (!validForms.includes(normalizedForm)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: `Invalid formType '${formType}'. Valid: ${validForms.join(', ')}`,
      });
    }

    const p1Data = await parsePersonData(person1);
    const p2Data = await parsePersonData(person2);
    const result = calculateMatch(p1Data, p2Data, normalizedForm);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { matchMake };
