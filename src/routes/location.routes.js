const express = require('express');
const { searchLocation } = require('../controllers/location.controller');

const router = express.Router();

// Public place search — used by signup, login, and profile editors.
// No authentication required because it just proxies OpenStreetMap Nominatim
// (public geographic data, no user data leaked).
router.get('/search', searchLocation);

module.exports = router;