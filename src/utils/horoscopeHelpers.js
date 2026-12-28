/**
 * horoscopeHelpers.js — v3 (final)
 * Sign-specific, fully dynamic daily horoscope with remedies + ratings
 * All calculations derived from live sweph transits + classical Vedic rules
 */

const { ZODIAC_SIGNS } = require('../services/astrology.service');

// ============================================================
// CONSTANTS
// ============================================================
const NAKSHATRAS = [
  'Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha',
  'Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha',
  'Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'
];

const NAKSHATRA_LORDS = [
  'Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury',
  'Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury',
  'Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'
];

const PLANET_TO_NUMBER = {
  Sun: 1, Moon: 2, Jupiter: 3, Rahu: 4, Mercury: 5,
  Venus: 6, Ketu: 7, Saturn: 8, Mars: 9
};

const PLANET_LUCKY_MULTIPLES = {
  Sun:     [1, 10, 19, 28],
  Moon:    [2, 11, 20, 29],
  Jupiter: [3, 12, 21, 30],
  Rahu:    [4, 13, 22, 31],
  Mercury: [5, 14, 23, 32],
  Venus:   [6, 15, 24, 33],
  Ketu:    [7, 16, 25, 34],
  Saturn:  [8, 17, 26, 35],
  Mars:    [9, 18, 27, 36]
};

const PLANET_COLORS = {
  Sun:     ['Golden Yellow', 'Orange'],
  Moon:    ['Silver White', 'Cream'],
  Mars:    ['Crimson Red', 'Maroon'],
  Mercury: ['Emerald Green', 'Pastel Green'],
  Jupiter: ['Yellow', 'Saffron'],
  Venus:   ['Pastel Pink', 'White'],
  Saturn:  ['Deep Blue', 'Black'],
  Rahu:    ['Smoke Grey', 'Multi-color'],
  Ketu:    ['Brown', 'Grey']
};

const WEEKDAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const SIGN_TRAITS = {
  Aries:       { element: 'Fire', modality: 'Cardinal', nature: 'bold, pioneering, impulsive', ruler: 'Mars' },
  Taurus:      { element: 'Earth', modality: 'Fixed', nature: 'steady, sensual, patient', ruler: 'Venus' },
  Gemini:      { element: 'Air', modality: 'Dual', nature: 'curious, communicative, versatile', ruler: 'Mercury' },
  Cancer:      { element: 'Water', modality: 'Cardinal', nature: 'nurturing, intuitive, protective', ruler: 'Moon' },
  Leo:         { element: 'Fire', modality: 'Fixed', nature: 'regal, generous, expressive', ruler: 'Sun' },
  Virgo:       { element: 'Earth', modality: 'Dual', nature: 'analytical, precise, service-minded', ruler: 'Mercury' },
  Libra:       { element: 'Air', modality: 'Cardinal', nature: 'diplomatic, aesthetic, balancing', ruler: 'Venus' },
  Scorpio:     { element: 'Water', modality: 'Fixed', nature: 'intense, transformative, secretive', ruler: 'Mars' },
  Sagittarius: { element: 'Fire', modality: 'Dual', nature: 'philosophical, optimistic, freedom-loving', ruler: 'Jupiter' },
  Capricorn:   { element: 'Earth', modality: 'Cardinal', nature: 'disciplined, ambitious, pragmatic', ruler: 'Saturn' },
  Aquarius:    { element: 'Air', modality: 'Fixed', nature: 'humanitarian, original, detached', ruler: 'Saturn' },
  Pisces:      { element: 'Water', modality: 'Dual', nature: 'compassionate, imaginative, spiritual', ruler: 'Jupiter' }
};

const HOUSE_THEMES = {
  1:  'self, personality, physical body, new beginnings',
  2:  'wealth, family, speech, values',
  3:  'communication, siblings, short travel, courage',
  4:  'home, mother, emotional foundation, property',
  5:  'creativity, romance, children, intelligence',
  6:  'health, daily work, service, enemies',
  7:  'partnership, marriage, business, public dealings',
  8:  'transformation, inheritance, occult, shared resources',
  9:  'dharma, higher learning, father, long journeys',
  10: 'career, public image, authority, karma',
  11: 'gains, friendships, aspirations, income',
  12: 'losses, expenses, foreign lands, spirituality, moksha'
};

const MOOD_BY_MOON_HOUSE = {
  1:  'Energetic & Self-Focused',
  2:  'Family-Oriented & Practical',
  3:  'Courageous & Communicative',
  4:  'Emotional & Home-Focused',
  5:  'Creative & Romantic',
  6:  'Caution & Discipline Needed',
  7:  'Relational & Cooperative',
  8:  'Transformative & Intense',
  9:  'Optimistic & Philosophical',
  10: 'Ambitious & Career-Driven',
  11: 'Social & Gain-Oriented',
  12: 'Reflective & Withdrawn'
};

const RULING_PLANET_BY_SIGN = {
  Aries: 'Mars ♂', Taurus: 'Venus ♀', Gemini: 'Mercury ☿', Cancer: 'Moon ☽',
  Leo: 'Sun ☉', Virgo: 'Mercury ☿', Libra: 'Venus ♀', Scorpio: 'Mars ♂',
  Sagittarius: 'Jupiter ♃', Capricorn: 'Saturn ♄', Aquarius: 'Saturn ♄', Pisces: 'Jupiter ♃'
};

const COMPATIBILITY_BY_SIGN = {
  Aries: 'Leo & Sagittarius', Taurus: 'Virgo & Capricorn', Gemini: 'Libra & Aquarius',
  Cancer: 'Scorpio & Pisces', Leo: 'Aries & Sagittarius', Virgo: 'Taurus & Capricorn',
  Libra: 'Gemini & Aquarius', Scorpio: 'Cancer & Pisces', Sagittarius: 'Aries & Leo',
  Capricorn: 'Taurus & Virgo', Aquarius: 'Gemini & Libra', Pisces: 'Cancer & Scorpio'
};

// ============================================================
// REMEDIES — 12 signs × 7 weekdays = 84 unique remedies
// Weekday lord based — classical Vedic upay
// ============================================================
const REMEDIES_BY_SIGN_WEEKDAY = {
  Aries: {
    Sunday:    'Offer water to the Sun at sunrise and recite Aditya Hridayam for confidence.',
    Monday:    'Donate white rice and milk to a temple; wear silver to calm Mars-Moon friction.',
    Tuesday:   'Worship Lord Hanuman and offer red flowers to strengthen your ruling Mars.',
    Wednesday: 'Feed green gram to cows; recite Ganesha mantra to smooth obstacles.',
    Thursday:  'Apply saffron tilak; donate yellow lentils to honor Jupiter\'s blessings.',
    Friday:    'Offer white sweets to Goddess Lakshmi; wear something light to balance Mars.',
    Saturday:  'Light a mustard oil lamp under a Peepal tree; feed crows to soften Saturn\'s pressure.'
  },
  Taurus: {
    Sunday:    'Offer water to the Sun; give wheat and jaggery in charity for steady vitality.',
    Monday:    'Wear a pearl or silver ring; offer milk to Shivling to honor your Venus-Moon axis.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to steady your Mars-driven expenses.',
    Wednesday: 'Donate green moong dal and respect your siblings to strengthen Mercury.',
    Thursday:  'Apply turmeric tilak and donate bananas; call upon Jupiter\'s grace for wisdom.',
    Friday:    'Worship Goddess Lakshmi with pink flowers; use rose perfume to enhance Venus.',
    Saturday:  'Light sesame oil lamp; donate black sesame seeds to ease Saturn\'s lessons.'
  },
  Gemini: {
    Sunday:    'Offer water to the Sun at dawn; wear orange to invite positive solar energy.',
    Monday:    'Donate milk-rice to a needy person; keep a silver coin in your wallet.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to channel Mars\'s energy constructively.',
    Wednesday: 'Chant "Om Budhaya Namah" 108 times; donate green vegetables to honor Mercury.',
    Thursday:  'Apply saffron tilak; donate yellow chana dal on Thursdays for growth.',
    Friday:    'Worship Lakshmi with white flowers; wear pastel pink to attract Venus\'s grace.',
    Saturday:  'Feed crows and donate black sesame seeds; light a mustard oil lamp for Shani.'
  },
  Cancer: {
    Sunday:    'Offer water to the Sun; respect your father to strengthen solar influence.',
    Monday:    'Worship Shivling with milk; wear a pearl ring to honor your ruling Moon.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to calm Mars-triggered emotions.',
    Wednesday: 'Donate green vegetables; greet elders with folded hands to strengthen Mercury.',
    Thursday:  'Apply saffron tilak; donate bananas and yellow items for Guru\'s blessings.',
    Friday:    'Worship Lakshmi with white lotus; use jasmine perfume to enhance Venus.',
    Saturday:  'Light a mustard oil lamp under Peepal; donate black items to soften Saturn\'s pressure.'
  },
  Leo: {
    Sunday:    'Worship the rising Sun; offer red flowers and Arghya to honor your ruler.',
    Monday:    'Offer milk to Shivling; donate white rice to calm the Sun-Moon interplay.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils for courage and Mars\'s grace.',
    Wednesday: 'Chant Ganesha mantra; donate green moong dal for smooth Mercury transit.',
    Thursday:  'Apply saffron tilak and donate bananas; call upon Jupiter for wisdom.',
    Friday:    'Worship Lakshmi with pink lotus; offer white sweets to honor Venus.',
    Saturday:  'Light sesame oil lamp; feed crows and donate black sesame to honor Shani.'
  },
  Virgo: {
    Sunday:    'Offer water to the Sun; wear orange on Sundays for balanced solar energy.',
    Monday:    'Donate milk and rice; keep a silver item near your bed to steady the Moon.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to channelize Mars energy.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green moong dal to honor Mercury.',
    Thursday:  'Apply saffron tilak; donate bananas and yellow items for Guru\'s blessings.',
    Friday:    'Worship Lakshmi with white flowers; use sandalwood perfume to please Venus.',
    Saturday:  'Offer mustard oil to Shani; donate black sesame seeds for karmic balance.'
  },
  Libra: {
    Sunday:    'Offer Arghya to the Sun; wear orange or gold to invite solar warmth.',
    Monday:    'Donate milk and rice to a temple; wear a pearl ring to balance Venus-Moon.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils for Mars-driven balance.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to honor Mercury.',
    Thursday:  'Apply saffron tilak; donate yellow chana dal on Thursday.',
    Friday:    'Worship Lakshmi with pink lotus; light an incense stick to strengthen Venus.',
    Saturday:  'Light a mustard oil lamp; feed crows and donate black items for Shani.'
  },
  Scorpio: {
    Sunday:    'Offer water to the Sun; give wheat and jaggery on Sundays.',
    Monday:    'Worship Shivling with milk; wear a pearl in silver to steady the Moon.',
    Tuesday:   'Worship Lord Hanuman; recite Hanuman Chalisa to honor your ruling Mars.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green vegetables to honor Mercury.',
    Thursday:  'Apply saffron tilak and donate yellow lentils; honor Jupiter for expansion.',
    Friday:    'Worship Lakshmi with pink flowers; use jasmine perfume to enhance Venus.',
    Saturday:  'Light sesame oil lamp under Peepal; donate black items to appease Saturn.'
  },
  Sagittarius: {
    Sunday:    'Offer water to the Sun; wear orange on Sunday to attract solar blessings.',
    Monday:    'Donate milk to a needy person; wear silver to steady Jupiter-Moon energy.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to channel Mars constructively.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to strengthen Mercury.',
    Thursday:  'Apply saffron tilak; donate bananas and yellow items to honor your ruler Jupiter.',
    Friday:    'Worship Lakshmi with white flowers; use sandalwood perfume for Venus\'s grace.',
    Saturday:  'Light a mustard oil lamp; feed crows and donate black sesame for Shani.'
  },
  Capricorn: {
    Sunday:    'Offer water to the Sun; donate wheat and jaggery on Sundays.',
    Monday:    'Donate milk and rice; wear silver to balance Saturn-Moon axis.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to soften Mars friction.',
    Wednesday: 'Chant Ganesha mantra; donate green moong dal for Mercury\'s blessings.',
    Thursday:  'Apply saffron tilak; donate yellow chana dal on Thursdays for Guru\'s grace.',
    Friday:    'Worship Goddess Lakshmi with pink lotus; light incense to honor Venus.',
    Saturday:  'Light a mustard oil lamp under Peepal; donate black sesame to appease Saturn.'
  },
  Aquarius: {
    Sunday:    'Offer Arghya to the Sun; wear orange on Sunday for solar vitality.',
    Monday:    'Donate milk and rice; wear silver to steady Saturn-Moon friction.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to channelize Mars.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green vegetables to strengthen Mercury.',
    Thursday:  'Apply saffron tilak; donate yellow items on Thursday for Jupiter\'s grace.',
    Friday:    'Worship Lakshmi with white flowers; use sandalwood perfume to please Venus.',
    Saturday:  'Light sesame oil lamp; feed crows and donate black sesame to honor Shani.'
  },
  Pisces: {
    Sunday:    'Offer water to the Sun; wear orange on Sunday for steady vitality.',
    Monday:    'Donate milk and rice; wear a pearl ring to honor Moon\'s gentle influence.',
    Tuesday:   'Recite Hanuman Chalisa; donate red lentils to calm Mars-driven anxiety.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to strengthen Mercury.',
    Thursday:  'Apply saffron tilak; donate bananas and yellow items for your ruler Jupiter.',
    Friday:    'Worship Lakshmi with white flowers; use jasmine perfume to enhance Venus.',
    Saturday:  'Light a mustard oil lamp; donate black sesame seeds to soften Saturn\'s lessons.'
  }
};

// ============================================================
// HELPERS
// ============================================================
function reduceToSingleDigit(num) {
  let n = Math.abs(Number(num));
  if (!isFinite(n) || n === 0) return 9;
  while (n > 9) n = String(n).split('').reduce((a, d) => a + Number(d), 0);
  return n;
}

function getMoonHouse(todayKundli, targetSignIdx) {
  const moonSignIdx = ZODIAC_SIGNS.indexOf(todayKundli.moonSign);
  return ((moonSignIdx - targetSignIdx + 12) % 12) + 1;
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ============================================================
// 1. LUCKY NUMBERS + COLOR (sign-specific + daily)
// ============================================================
function computeDailyLuckyNumbers(todayKundli, targetSignIdx, dateObj) {
  const moonLong = todayKundli.moonLongitude || 0;
  const moonNakIdx = Math.floor(moonLong / (360 / 27)) % 27;
  const nakLord = NAKSHATRA_LORDS[moonNakIdx];

  const sunPos = todayKundli.planetaryPositions.find((p) => p.planet === 'Sun');
  const sunLong = sunPos ? sunPos.longitude : 0;

  const diffLong = (moonLong - sunLong + 360) % 360;
  const tithi = Math.floor(diffLong / 12) + 1;
  const vara = dateObj.getDay() + 1;

  const moonHouse = getMoonHouse(todayKundli, targetSignIdx);
  const signModifier = reduceToSingleDigit(moonHouse);

  const rawSum = PLANET_TO_NUMBER[nakLord] + tithi + vara + signModifier;
  const dailyLucky = reduceToSingleDigit(rawSum);

  const planetForNumber =
    Object.keys(PLANET_TO_NUMBER).find((p) => PLANET_TO_NUMBER[p] === dailyLucky) || 'Sun';

  return {
    dailyLucky,
    numbers: PLANET_LUCKY_MULTIPLES[planetForNumber] || PLANET_LUCKY_MULTIPLES.Sun,
    rulingPlanet: planetForNumber,
    nakshatraLord: nakLord,
    nakshatraName: NAKSHATRAS[moonNakIdx],
    moonHouse,
    tithi,
    vara,
    varaName: WEEKDAY_NAMES[dateObj.getDay()]
  };
}

// ============================================================
// 2. LUCKY TIME — Chaldean Planetary Hora
// ============================================================
const CHALDEAN = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];

const WEEKDAY_HORA_START = {
  0: 'Sun', 1: 'Moon', 2: 'Mars', 3: 'Mercury',
  4: 'Jupiter', 5: 'Venus', 6: 'Saturn'
};

function getHoraRuler(day, hourIndex) {
  const startIdx = CHALDEAN.indexOf(WEEKDAY_HORA_START[day]);
  return CHALDEAN[(startIdx + hourIndex) % 7];
}

function formatHour(h) {
  let hh = Math.floor(h);
  let mm = Math.round((h - hh) * 60);
  if (mm === 60) { mm = 0; hh += 1; }
  hh = ((hh % 24) + 24) % 24;
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

function computeLuckyTime(dateObj, sunriseHour = 6, sunsetHour = 18) {
  const day = dateObj.getDay();
  const dayHours = sunsetHour - sunriseHour;
  const dayHoraLen = dayHours / 12;
  const nightHoraLen = (24 - dayHours) / 12;

  const BENEFIC_HORA = ['Jupiter', 'Venus', 'Mercury'];
  const windows = [];

  for (let h = 0; h < 24; h++) {
    const ruler = getHoraRuler(day, h);
    if (!BENEFIC_HORA.includes(ruler)) continue;

    let startHour, endHour;
    if (h < 12) {
      startHour = sunriseHour + h * dayHoraLen;
      endHour = startHour + dayHoraLen;
    } else {
      const nh = h - 12;
      startHour = sunsetHour + nh * nightHoraLen;
      endHour = startHour + nightHoraLen;
    }
    windows.push({ ruler, startHour, endHour });
  }

  const pick = windows[0] || { startHour: 7, endHour: 9 };
  return `${formatHour(pick.startHour)} - ${formatHour(pick.endHour)}`;
}

// ============================================================
// 3. TITHI CAVEAT
// ============================================================
function getTithiCaveat(tithi) {
  const mod10 = tithi % 10;
  if (mod10 === 4 || mod10 === 9 || mod10 === 0) {
    return `You are in a Rikta tithi (${tithi}) — avoid starting major auspicious activities like weddings or new ventures today.`;
  }
  if (mod10 === 1 || mod10 === 6) {
    return `Today is a Nanda tithi (${tithi}) — good for celebrations, new beginnings, and joyful activities.`;
  }
  if (mod10 === 2 || mod10 === 7) {
    return `Today is a Bhadra tithi (${tithi}) — favorable for learning, meetings, and steady progress.`;
  }
  if (mod10 === 3 || mod10 === 8) {
    return `Today is a Jaya tithi (${tithi}) — auspicious for victory, competitions, and decisive action.`;
  }
  return `The tithi (${tithi}) supports balanced activity — keep your routine steady.`;
}

// ============================================================
// 4. NAKSHATRA THEMES
// ============================================================
const NAKSHATRA_THEMES = {
  Ashwini: 'swift action and healing energy',
  Bharani: 'transformation and artistic intensity',
  Krittika: 'purifying fire and sharp clarity',
  Rohini: 'creative abundance and sensual charm',
  Mrigashira: 'curiosity and gentle searching',
  Ardra: 'emotional intensity and breakthrough insight',
  Punarvasu: 'renewal and philosophical optimism',
  Pushya: 'nourishment and protective warmth',
  Ashlesha: 'subtle intuition and strategic patience',
  Magha: 'ancestral pride and regal authority',
  'Purva Phalguni': 'playful romance and creative luxury',
  'Uttara Phalguni': 'loyal generosity and steady partnership',
  Hasta: 'skilful action and healing touch',
  Chitra: 'artistic brilliance and magnetic presence',
  Swati: 'independent adaptation and diplomatic tact',
  Vishakha: 'triumphant determination and focused ambition',
  Anuradha: 'devoted friendship and organisational harmony',
  Jyeshtha: 'protective seniority and fearless courage',
  Mula: 'root-searching insight and spiritual depth',
  'Purva Ashadha': 'invincible optimism and philosophical debate',
  'Uttara Ashadha': 'enduring patience and quiet victory',
  Shravana: 'sacred listening and connective wisdom',
  Dhanishta: 'rhythmic wealth-building and musical talent',
  Shatabhisha: 'healing innovation and visionary detachment',
  'Purva Bhadrapada': 'transformative intensity and philosophical fire',
  'Uttara Bhadrapada': 'deep compassion and grounded wisdom',
  Revati: 'nurturing guidance and protective care'
};

function getNakshatraTheme(nakshatra) {
  return NAKSHATRA_THEMES[nakshatra] || 'unique emotional and mental energy';
}

// ============================================================
// 5. REMEDY
// ============================================================
function computeDailyRemedy(zodiac, weekdayName) {
  const signRemedies = REMEDIES_BY_SIGN_WEEKDAY[zodiac];
  if (!signRemedies) return 'Offer water to the Sun at sunrise and recite Gayatri Mantra 11 times for overall harmony.';
  return signRemedies[weekdayName] || signRemedies.Sunday;
}

// ============================================================
// 6. RATINGS — 6 categories (1-5 stars) derived from transits
// ============================================================
function computeRatings(zodiac, sunHouse, moonHouse, jupHouse, venHouse, satRetro, marsHouse) {
  // Base 3 stars per category, then adjust
  const adjust = (base, mod) => Math.max(1, Math.min(5, Math.round(base + mod)));

  // HEALTH: 6th house is health. Benefic transits to 6th house = good, malefics = bad.
  // Moon in 6th is stressful. Saturn/Mars in 6th is stressful.
  let healthMod = 0;
  if (moonHouse === 6 || moonHouse === 8 || moonHouse === 12) healthMod -= 1;
  if (moonHouse === 1 || moonHouse === 5) healthMod += 1;
  if (satRetro) healthMod -= 0.5;
  const health = adjust(3.5, healthMod);

  // WEALTH: 2nd house (accumulation), 11th house (gains). Jupiter in 2/11 = good.
  let wealthMod = 0;
  if (jupHouse === 2 || jupHouse === 11) wealthMod += 1.2;
  if (jupHouse === 5 || jupHouse === 9) wealthMod += 0.7;
  if (sunHouse === 2 || sunHouse === 11) wealthMod += 0.5;
  if (satRetro && (jupHouse === 2 || jupHouse === 11)) wealthMod -= 0.5;
  const wealth = adjust(3, wealthMod);

  // FAMILY: 4th house (home/mother), 2nd house (family).
  let familyMod = 0;
  if (moonHouse === 4 || moonHouse === 2) familyMod += 1;
  if (moonHouse === 6 || moonHouse === 8) familyMod -= 0.8;
  if (jupHouse === 4) familyMod += 0.7;
  const family = adjust(3.5, familyMod);

  // LOVE MATTERS: 5th (romance), 7th (partnership). Venus in 5/7 = excellent.
  let loveMod = 0;
  if (venHouse === 5 || venHouse === 7) loveMod += 1.5;
  if (venHouse === 6 || venHouse === 8) loveMod -= 1;
  if (moonHouse === 5 || moonHouse === 7) loveMod += 0.5;
  if (moonHouse === 6 || moonHouse === 8 || moonHouse === 12) loveMod -= 0.5;
  const love = adjust(3.5, loveMod);

  // OCCUPATION: 10th house (career), 6th house (job). Sun in 10 = excellent.
  let occMod = 0;
  if (sunHouse === 10 || sunHouse === 11) occMod += 1.3;
  if (sunHouse === 6) occMod += 0.7;
  if (sunHouse === 12 || sunHouse === 8) occMod -= 1;
  if (jupHouse === 10 || jupHouse === 11) occMod += 0.6;
  if (satRetro && (sunHouse === 10 || sunHouse === 11)) occMod -= 0.5;
  const occupation = adjust(3, occMod);

  // MARRIED LIFE: 7th house (spouse). Venus in 7 = good. Mars in 7 = friction.
  let marriedMod = 0;
  if (venHouse === 7) marriedMod += 1.5;
  if (venHouse === 1 || venHouse === 11) marriedMod += 0.7;
  if (marsHouse === 7 || marsHouse === 8) marriedMod -= 1;
  if (moonHouse === 7) marriedMod += 0.5;
  if (moonHouse === 6 || moonHouse === 8 || moonHouse === 12) marriedMod -= 0.5;
  const married = adjust(3.5, marriedMod);

  return {
    health: Math.max(1, Math.min(5, health)),
    wealth: Math.max(1, Math.min(5, wealth)),
    family: Math.max(1, Math.min(5, family)),
    loveMatters: Math.max(1, Math.min(5, love)),
    occupation: Math.max(1, Math.min(5, occupation)),
    marriedLife: Math.max(1, Math.min(5, married))
  };
}

// ============================================================
// 7. PREDICTION
// ============================================================
function buildDailyPrediction(zodiac, sunHouse, moonHouse, moonNak, moonPada, tithi, varaName, tithiInfo) {
  const traits = SIGN_TRAITS[zodiac] || SIGN_TRAITS.Aries;
  const sunTheme = HOUSE_THEMES[sunHouse] || 'daily affairs';
  const moonTheme = HOUSE_THEMES[moonHouse] || 'emotional focus';
  const nakTheme = getNakshatraTheme(moonNak);

  const parts = [];

  parts.push(
    `As a ${zodiac} native (${traits.element} sign, ruled by ${traits.ruler}, ${traits.nature}), today's sky speaks directly to your ${traits.element.toLowerCase()}-driven nature.`
  );

  parts.push(
    `The Moon's transit through your ${ordinal(moonHouse)} house activates your ${moonTheme} — expect heightened focus on these matters.`
  );

  parts.push(
    `Meanwhile, the Sun in your ${ordinal(sunHouse)} house brings energy, direction, and leadership opportunities into your ${sunTheme}.`
  );

  parts.push(
    `In ${moonNak} (Pada ${moonPada}), the energy carries ${nakTheme} — tap into this by staying mindful of your ${traits.element.toLowerCase()}-element instincts.`
  );

  parts.push(varaNameTip(varaName));
  if (tithiInfo) parts.push(tithiInfo);

  return parts.join(' ');
}

function varaNameTip(varaName) {
  const tips = {
    Sunday:    'Being Ravi-var, leadership and visibility are favored — take initiative.',
    Monday:    'Somvar favors emotional connection, family, and intuitive decisions.',
    Tuesday:   'Mangal-var rewards bold action and competition — channel your energy.',
    Wednesday: 'Budh-var supports communication, learning, and business transactions.',
    Thursday:  'Guru-var is highly auspicious — begin new ventures and seek wisdom.',
    Friday:    'Shukra-var enhances relationships, creativity, and material comforts.',
    Saturday:  'Shani-var calls for discipline, patience, and honoring your responsibilities.'
  };
  return tips[varaName] || 'Stay grounded in your routine.';
}

// ============================================================
// 8. CAREER ADVICE
// ============================================================
function buildCareerAdvice(zodiac, sunHouse, jupHouse, saturnRetrograde) {
  const traits = SIGN_TRAITS[zodiac] || SIGN_TRAITS.Aries;

  const sunHouseAdvice = {
    1:  'Your visibility is high — step into leadership roles and let your competence show.',
    2:  'Focus on monetization strategies, salary negotiations, and financial planning.',
    3:  'Communication shines — write proposals, run meetings, and pitch your ideas.',
    4:  'Work-life balance matters today; from-home work or domestic matters may interweave.',
    5:  'Creativity and mentorship are your superpowers — lead brainstorms and mentor juniors.',
    6:  'Workplace politics or health may distract you — stay disciplined and avoid conflicts.',
    7:  'Partnerships and client-facing work are favored — collaborate actively.',
    8:  'Handle confidential matters with care — avoid risky financial moves.',
    9:  'Strategic vision and long-term planning — best day for board-level decisions.',
    10: 'Peak career day — push for the promotion, pitch, or recognition you deserve.',
    11: 'Networking and business development — attend events, reconnect with key contacts.',
    12: 'Avoid major contract signings; focus on research and behind-the-scenes projects.'
  }[sunHouse] || 'Stay focused on your core professional goals.';

  let advice = `${traits.nature.charAt(0).toUpperCase() + traits.nature.slice(1)} energy is your natural advantage today. ${sunHouseAdvice}`;

  if (jupHouse === 10 || jupHouse === 11) {
    advice += ' Jupiter\'s favorable position amplifies career growth and reputation.';
  } else if (jupHouse === 6 || jupHouse === 8) {
    advice += ' Jupiter suggests you avoid over-expansion and consolidate instead.';
  }

  if (saturnRetrograde) {
    advice += ' With Saturn retrograde, revisit old tasks and avoid launching structural changes.';
  }

  return advice;
}

// ============================================================
// 9. LOVE ADVICE
// ============================================================
function buildLoveAdvice(zodiac, moonHouse, venusHouse, isFriday) {
  const traits = SIGN_TRAITS[zodiac] || SIGN_TRAITS.Aries;

  const moonLoveAdvice = {
    1:  'Express your feelings openly — but do not let emotion overrun reason.',
    2:  'Sweet speech and family harmony are favored — speak from the heart.',
    3:  'Perfect for flirty texts, quick dates, and thoughtful gestures.',
    4:  'Home is where love blooms today — cook together or enjoy a quiet evening.',
    5:  'Romance is at a peak — creativity, charm, and playfulness attract.',
    6:  'Misunderstandings are possible; avoid overthinking and communicate clearly.',
    7:  'Direct couple-focused energy — quality time with your partner is important.',
    8:  'Deep emotions surface — avoid jealousy and possessiveness.',
    9:  'Philosophical conversations deepen your connection.',
    10: 'Career focus may distract — intentionally make time for your partner.',
    11: 'Social events may spark romance — say yes to that invitation.',
    12: 'Quiet, private moments matter more than public gestures today.'
  }[moonHouse] || 'Be patient and understanding with your partner.';

  const elementLoveLanguage = {
    Fire: 'passionate action',
    Earth: 'steady reliability',
    Air: 'stimulating conversation',
    Water: 'emotional depth'
  }[traits.element] || 'genuine presence';

  let advice = `${moonLoveAdvice} As a ${traits.element}-sign native, your love language today leans towards ${elementLoveLanguage}.`;

  if (venusHouse === 5 || venusHouse === 7) {
    advice += ' Venus\'s auspicious position strongly supports love and romance.';
  } else if (venusHouse === 6 || venusHouse === 8) {
    advice += ' Venus asks for caution — avoid impulsive emotional decisions.';
  }

  if (isFriday) {
    advice += ' Friday (Shukra-var) further enhances romantic energy.';
  }

  return advice;
}

// ============================================================
// 10. GUIDANCE
// ============================================================
function buildGuidance(zodiac, dominantPlanet, luckyWindow) {
  const guidance = {
    Sun:     'Step into the leadership role today. Be visible, be proud but stay humble.',
    Moon:    'Trust your intuition. Focus on emotional well-being and family connections.',
    Mars:    'Channel your energy into decisive action. Avoid anger, but be bold.',
    Mercury: 'Communication is your superpower today — talk, write, negotiate confidently.',
    Jupiter: 'Seek knowledge, give generously, and honor your teachers and elders.',
    Venus:   'Focus on relationships, beauty, creativity, and self-care today.',
    Saturn:  'Be patient, disciplined, and honor your commitments — slow rewards are still rewards.',
    Rahu:    'Embrace unconventional paths but avoid obsession and shortcuts.',
    Ketu:    'Detach from outcomes. Meditate. Trust the bigger picture today.'
  }[dominantPlanet] || 'Stay balanced and aligned with your inner wisdom.';

  return `${guidance} For ${zodiac}, your most auspicious window today is ${luckyWindow}.`;
}

// ============================================================
// 11. LIFE PATH
// ============================================================
function computeLifePathNumber(dobString) {
  if (!dobString) return null;
  const d = new Date(dobString);
  if (isNaN(d.getTime())) return null;
  return reduceToSingleDigit(d.getFullYear() + (d.getMonth() + 1) + d.getDate());
}

// ============================================================
// EXPORTS
// ============================================================
module.exports = {
  reduceToSingleDigit,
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
  NAKSHATRA_LORDS,
  NAKSHATRAS,
  SIGN_TRAITS,
  HOUSE_THEMES,
  REMEDIES_BY_SIGN_WEEKDAY
};