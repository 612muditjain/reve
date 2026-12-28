const http = require('http');
const https = require('https');

// @desc OpenStreetMap Nominatim Geocoding Location Search API
// @route GET /api/v1/location/search?q=Mahuwa
const searchLocation = async (req, res, next) => {
  try {
    const query = req.query.q || req.query.query || 'Bhilwara';
    const limit = req.query.limit || 20;

    const encodedQuery = encodeURIComponent(query);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=${limit}`;

    const options = {
      headers: {
        'User-Agent': 'YumantraVedicAstrologyApp/1.0 (contact@yumantra.com)',
      },
    };

    https.get(nominatimUrl, options, (apiRes) => {
      let data = '';

      apiRes.on('data', (chunk) => {
        data += chunk;
      });

      apiRes.on('end', () => {
        try {
          const results = JSON.parse(data);

          if (!Array.isArray(results)) {
            return res.json({ success: true, count: 0, data: [] });
          }

          const formattedLocations = results.map((place) => ({
            placeId: place.place_id,
            name: place.name || place.display_name.split(',')[0],
            displayName: place.display_name,
            latitude: parseFloat(place.lat),
            longitude: parseFloat(place.lon),
            lat: parseFloat(place.lat),
            lng: parseFloat(place.lon),
            type: place.type,
            class: place.class,
          }));

          res.json({
            success: true,
            count: formattedLocations.length,
            data: formattedLocations,
          });
        } catch (parseError) {
          res.status(500).json({ success: false, message: 'Failed to parse OpenStreetMap response' });
        }
      });
    }).on('error', (err) => {
      res.status(500).json({ success: false, message: 'OpenStreetMap service network error: ' + err.message });
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { searchLocation };
