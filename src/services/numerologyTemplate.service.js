// Stateless Numerology Template Service (No MongoDB; uses built-in fallbacks in numerology.service.js)
async function getAllNumberPlanets() { return {}; }
async function getAllCompatibility() { return {}; }
async function getAllMissingNumberRemedies() { return {}; }
async function getAllLoShuPlanes() { return []; }
async function getAllRepetitionMeanings() { return {}; }
async function getAllAuspiciousDays() { return {}; }
function clearCache() {}

module.exports = {
  getAllNumberPlanets,
  getAllCompatibility,
  getAllMissingNumberRemedies,
  getAllLoShuPlanes,
  getAllRepetitionMeanings,
  getAllAuspiciousDays,
  clearCache,
};
