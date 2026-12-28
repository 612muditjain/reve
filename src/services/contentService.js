// Stateless Content Service (No MongoDB; uses built-in fallbacks)
function clearCache() {}

async function getRemedyForSign() {
  return 'Offer water to the Sun at sunrise and recite Gayatri Mantra 11 times for overall harmony.';
}

async function getSignTraits() { return null; }
async function getZodiacEncyclopedia() { return null; }
async function getAllTarotCards() { return []; }
async function getMissingNumberRemedy() { return null; }

module.exports = {
  getRemedyForSign,
  getSignTraits,
  getZodiacEncyclopedia,
  getAllTarotCards,
  getMissingNumberRemedy,
  clearCache,
};
