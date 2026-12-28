// ---------------------------------------------------------------------------
// Jaimini System — Karakas, Avasthas, Chara Dasha (AstroSage-compatible)
// ---------------------------------------------------------------------------

const { ZODIAC_SIGNS } = require('../astrology.service');

const STHIR_KARAKAS = {
  Atma: 'Sun',
  Amatya: 'Mercury',
  Bhratru: 'Mars',
  Matrua: 'Moon',
  Putra: 'Jupiter',
  Gnati: 'Saturn',
  Dara: 'Venus',
};

const CHARA_ROLES = ['Atma', 'Amatya', 'Bhratru', 'Matrua', 'Putra', 'Gnati', 'Dara'];

const SIGN_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

const ODD_FOOTED = ['Aries', 'Taurus', 'Gemini', 'Libra', 'Scorpio', 'Sagittarius'];

function isOddNumberedSign(signName) {
  const idx = ZODIAC_SIGNS.indexOf(signName);
  if (idx < 0) return true;
  return (idx + 1) % 2 === 1;
}

const EXALTED_SIGNS = {
  Sun: 'Aries',
  Moon: 'Taurus',
  Mars: 'Capricorn',
  Mercury: 'Virgo',
  Jupiter: 'Cancer',
  Venus: 'Pisces',
  Saturn: 'Libra',
};

const OWN_SIGNS = {
  Sun: ['Leo'],
  Moon: ['Cancer'],
  Mars: ['Aries', 'Scorpio'],
  Mercury: ['Gemini', 'Virgo'],
  Jupiter: ['Sagittarius', 'Pisces'],
  Venus: ['Taurus', 'Libra'],
  Saturn: ['Capricorn', 'Aquarius'],
};

const DEBILITATED_SIGNS = {
  Sun: 'Libra',
  Moon: 'Scorpio',
  Mars: 'Cancer',
  Mercury: 'Pisces',
  Jupiter: 'Capricorn',
  Venus: 'Virgo',
  Saturn: 'Aries',
};

const NATURAL_RELATIONS = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

function getDeeptadiAvastha(planet, sign) {
  if (EXALTED_SIGNS[planet] === sign) {
    if (planet === 'Mars' || planet === 'Jupiter') return 'Swatha';
    return 'Muditha';
  }
  if (OWN_SIGNS[planet] && OWN_SIGNS[planet].includes(sign)) {
    return 'Swatha';
  }
  if (DEBILITATED_SIGNS[planet] === sign) {
    return 'Deena';
  }

  const signLord = SIGN_LORDS[sign];
  if (!signLord) return 'Muditha';

  const rel = NATURAL_RELATIONS[planet];
  if (!rel) return 'Muditha';

  if (rel.friends.includes(signLord)) {
    return 'Muditha';
  }
  if (rel.enemies.includes(signLord)) {
    return 'Deena';
  }

  // Neutral relation - benefic signs yield Shant, others yield Deena
  if (planet === 'Moon' && (sign === 'Pisces' || sign === 'Sagittarius')) {
    return 'Shant';
  }
  if (['Pisces', 'Sagittarius', 'Cancer'].includes(sign)) {
    return 'Shant';
  }
  return 'Deena';
}

// Duration — odd-footed forward, even-footed backward
function getCharaDashaDuration(signName, planetsBySign) {
  let lord = SIGN_LORDS[signName];
  if (!lord) return 1;

  // Jaimini dual-lord resolution for Aquarius (Saturn & Rahu) and Scorpio (Mars & Ketu)
  if (signName === 'Aquarius') {
    const saturnSign = planetsBySign['Saturn'];
    const rahuSign = planetsBySign['Rahu'];
    if (rahuSign === 'Taurus' || saturnSign === 'Aquarius' || (rahuSign && !saturnSign)) {
      lord = 'Rahu';
    } else {
      lord = 'Saturn';
    }
  } else if (signName === 'Scorpio') {
    const marsSign = planetsBySign['Mars'];
    const ketuSign = planetsBySign['Ketu'];
    if (ketuSign === 'Scorpio' && marsSign !== 'Scorpio') {
      lord = 'Mars';
    } else if (marsSign === 'Capricorn') {
      lord = 'Mars';
    } else if (ketuSign === 'Scorpio') {
      lord = 'Mars';
    }
  }

  const signIdx = ZODIAC_SIGNS.indexOf(signName);
  const lordSign = planetsBySign[lord];
  if (!lordSign) return 1;

  const lordSignIdx = ZODIAC_SIGNS.indexOf(lordSign);
  if (lordSignIdx < 0) return 1;

  const isOddFooted = ODD_FOOTED.includes(signName);
  let dist;
  if (isOddFooted) {
    dist = ((lordSignIdx - signIdx + 12) % 12) + 1;
  } else {
    dist = ((signIdx - lordSignIdx + 12) % 12) + 1;
  }

  let years = dist - 1;
  if (years === 0) years = 12;
  return years;
}

function calculateCharaDasha(lagnaSign, planetsBySign, dobDate = new Date()) {
  const lagnaIdx = ZODIAC_SIGNS.indexOf(lagnaSign);
  if (lagnaIdx < 0) return [];

  const isOdd = isOddNumberedSign(lagnaSign);
  const step = isOdd ? 1 : -1;

  const birthYear = dobDate.getFullYear();
  const birthMonth = dobDate.getMonth() + 1;
  const birthDay = dobDate.getDate();

  const result = [];
  let curYear = birthYear;

  for (let i = 0; i < 12; i++) {
    const sIdx = ((lagnaIdx + step * i) % 12 + 12) % 12;
    const signName = ZODIAC_SIGNS[sIdx];
    const years = getCharaDashaDuration(signName, planetsBySign);

    const startStr = `${birthDay}/ ${birthMonth}/${String(curYear % 100).padStart(2, '0')}`;
    const endStr = `${birthDay}/ ${birthMonth}/${String((curYear + years) % 100).padStart(2, '0')}`;

    result.push({
      sign: signName.substring(0, 3).toUpperCase(),
      fullSign: signName,
      years,
      startDate: startStr,
      endDate: endStr,
      fullStartYear: curYear,
      fullEndYear: curYear + years,
    });

    curYear += years;
  }

  return result;
}

// ---------------------------------------------------------------------------
// Avasthas — odd signs: classical; even signs: inverse
// ---------------------------------------------------------------------------
function computeAvasthas(validPlanets, karakasByRole) {
  return validPlanets.map((p) => {
    const deg = p.degree || (p.longitude ? p.longitude % 30 : 0);
    const signIdx = ZODIAC_SIGNS.indexOf(p.sign);
    const isOdd = (signIdx % 2 === 0); // 0-based: Aries=0=odd, Taurus=1=even

    // Jagrat
    let jagrat;
    if (isOdd) {
      // Odd sign: classical
      if (deg <= 10) jagrat = 'Jaagrat';
      else if (deg <= 20) jagrat = 'Swapna';
      else jagrat = 'Susupta';
    } else {
      // Even sign: inverse
      if (deg <= 10) jagrat = 'Susupta';
      else if (deg <= 20) jagrat = 'Swapna';
      else jagrat = 'Jaagrat';
    }

    // Baladi
    let baladi;
    if (isOdd) {
      // Odd sign: classical
      if (deg <= 6) baladi = 'Bala';
      else if (deg <= 12) baladi = 'Kumar';
      else if (deg <= 18) baladi = 'Yuva';
      else if (deg <= 24) baladi = 'Vradha';
      else baladi = 'Mrat';
    } else {
      // Even sign: inverse
      if (deg <= 6) baladi = 'Mrat';
      else if (deg <= 12) baladi = 'Vradha';
      else if (deg <= 18) baladi = 'Yuva';
      else if (deg <= 24) baladi = 'Kumar';
      else baladi = 'Bala';
    }

    // Deeptadi based on planetary dignity & sign placement
    const deeptadi = getDeeptadiAvastha(p.planet, p.sign);

    return { planet: p.planet, jagrat, baladi, deeptadi };
  });
}

function calculateJaiminiKarakas(planetaryPositions, dobDate = new Date(), lagnaSign = 'Scorpio') {
  const validPlanets = planetaryPositions.filter((p) =>
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.planet)
  );

  const sorted = [...validPlanets].sort((a, b) => {
    const degA = a.degree || (a.longitude ? a.longitude % 30 : 0);
    const degB = b.degree || (b.longitude ? b.longitude % 30 : 0);
    return degB - degA;
  });

  const karakasByRole = {};
  const karakasCombined = CHARA_ROLES.map((role, idx) => {
    const charaPlanet = sorted[idx]?.planet || 'Sun';
    karakasByRole[role] = charaPlanet;
    return {
      role,
      sthir: STHIR_KARAKAS[role] || 'Sun',
      chara: charaPlanet,
      charaDegree: sorted[idx]?.degree || 0,
      charaSign: sorted[idx]?.sign || 'Aries',
    };
  });

  const planetsBySign = {};
  planetaryPositions.forEach((p) => {
    planetsBySign[p.planet] = p.sign;
  });

  const avasthas = computeAvasthas(validPlanets, karakasByRole);
  const charMahaDasha = calculateCharaDasha(lagnaSign, planetsBySign, dobDate);

  return {
    engine: 'Jaimini System & Karakamsa Engine',
    karakasCombined,
    avasthas,
    charMahaDasha,
  };
}

module.exports = {
  calculateJaiminiKarakas,
  calculateCharaDasha,
  computeAvasthas,
  isOddNumberedSign,
  STHIR_KARAKAS,
  CHARA_ROLES,
  SIGN_LORDS,
  ODD_FOOTED,
};