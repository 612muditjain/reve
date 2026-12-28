const { ZODIAC_SIGNS } = require('../astrology.service');

const PLANET_BENEFIC_RULES = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Lagna: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Lagna: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Lagna: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Lagna: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Lagna: [1, 3, 4, 6, 10, 11],
  },
};

const PLANET_KEYS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const CONTRIBUTORS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'As'];
const CONTRIBUTOR_FULL = {
  Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter',
  Ve: 'Venus', Sa: 'Saturn', As: 'Lagna',
};

function calculateAshtakvarga(planetaryPositions, lagnaSignIndex) {
  const posMap = {};

  if (typeof lagnaSignIndex === 'number' && lagnaSignIndex >= 0 && lagnaSignIndex < 12) {
    posMap.Lagna = lagnaSignIndex;
  } else {
    const lagnaPos = planetaryPositions[0];
    posMap.Lagna = ZODIAC_SIGNS.indexOf(lagnaPos ? lagnaPos.sign : 'Scorpio');
  }

  PLANET_KEYS.forEach((p) => {
    const pObj = planetaryPositions.find((item) => item.planet === p);
    posMap[p] = ZODIAC_SIGNS.indexOf(pObj ? pObj.sign : 'Aries');
  });

  const bavMatrix = {};
  const savTotals = new Array(12).fill(0);

  PLANET_KEYS.forEach((planet) => {
    const rules = PLANET_BENEFIC_RULES[planet];
    bavMatrix[planet] = new Array(12).fill(0);

    for (let signIdx = 0; signIdx < 12; signIdx++) {
      let bindus = 0;
      Object.keys(rules).forEach((fromFactor) => {
        const factorSignIdx = posMap[fromFactor] !== undefined ? posMap[fromFactor] : 0;
        const houseDist = ((signIdx - factorSignIdx + 12) % 12) + 1;
        if (rules[fromFactor].includes(houseDist)) {
          bindus += 1;
        }
      });
      bavMatrix[planet][signIdx] = bindus;
      savTotals[signIdx] += bindus;
    }
  });

  const prastharashtakvarga = {};
  PLANET_KEYS.forEach((planet) => {
    const rules = PLANET_BENEFIC_RULES[planet];
    const planetPrasthara = {};

    CONTRIBUTORS.forEach((cCode) => {
      const fullFactor = CONTRIBUTOR_FULL[cCode];
      const factorRules = rules[fullFactor] || [];
      const row = new Array(12).fill(0);

      const factorSignIdx = posMap[fullFactor] !== undefined ? posMap[fullFactor] : 0;

      for (let signIdx = 0; signIdx < 12; signIdx++) {
        const houseDist = ((signIdx - factorSignIdx + 12) % 12) + 1;
        if (factorRules.includes(houseDist)) {
          row[signIdx] = 1;
        }
      }

      planetPrasthara[cCode] = {
        row,
        total: row.reduce((a, b) => a + b, 0),
      };
    });

    prastharashtakvarga[planet] = {
      contributors: planetPrasthara,
      totals: bavMatrix[planet],
    };
  });

  const totalSarvashtakvargaPoints = savTotals.reduce((a, b) => a + b, 0);

  return {
    engine: 'Parasara Ashtakvarga & Prastharashtakvarga Engine (sweph dynamic)',
    bavMatrix,
    savTotals,
    prastharashtakvarga,
    totalSarvashtakvargaPoints,
  };
}

module.exports = {
  calculateAshtakvarga,
  PLANET_BENEFIC_RULES,
};