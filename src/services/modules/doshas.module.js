const { ZODIAC_SIGNS } = require('../astrology.service');
const { getSaturnTransitSegments } = require('./saturnTransit.module');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatLongDate(date) {
  const m = MONTH_NAMES[date.getUTCMonth()];
  const d = date.getUTCDate().toString().padStart(2, '0');
  const y = date.getUTCFullYear();
  return `${m} ${d}, ${y}`;
}

// ---------------------------------------------------------------------------
// Sade Sati phase explanations (AstroSage verbatim)
// ---------------------------------------------------------------------------
const SADE_SATI_PHASES = {
  Rising: {
    phase: 'Rising Phase',
    description:
      "This is starting period of Shani's Sade Sati. In this period Saturn will be transiting in 12th house from the Moon. It generally indicates financial loss, problems by hidden enemies, aimless travel, disputes, and poverty. During this period, you may face problems created by your hidden enemies. Relationship with your colleagues will not good enough and they will create problems in your work environment. You may also face challenges on your domestic front. This may create pressure and tension. You need to exercise control over your spending otherwise it be lead to bigger financial problems. Long distance travels may not be fruitful during this period. Saturn's nature is of delay and dejection, but generally you will get results eventually, so be patient and wait for your turn. Take this period as learning period, put your hard work and things will fall in place. You are advised not to take high risks in business matters in this period.",
  },
  Peak: {
    phase: 'Peak Phase',
    description:
      "This is the peak of Shani's Sade Sati. Generally this phase of Saturn is the most difficult one. Saturn transiting over natal Moon indicates health problems, character assassination, problems in relationship, mental afflictions, and sorrows. You will find it difficult to achieve success in this period. You may not get results of your hard work and feel restricted. Your constitution and immune system will not be strong. As first house is the house of health, you should start exercising and taking care of your health, otherwise you can be caught by chronic diseases. You may suffer from depression, unknown fear or phobia. Your will lack clarity in thinking, action, and decision making. You will be spiritually inclined and will be attracted by intricacies of nature. Acceptance and doing basics right will sail you out of this period.",
  },
  Setting: {
    phase: 'Setting Phase',
    description:
      "This is 'setting' period of Shani's Sade Sati. Saturn will be transiting in the 2nd house from the natal Moon, which indicates difficulty on financial and domestic front. You will start feeling slight relief after having two difficult phases of Sade Sati. Still, misunderstandings and financial stress can be seen during this period. Expenses may keep soaring high and you need to continue exercising control. Sudden financial losses and fear of theft is also a possibility. You may be pessimistic in thinking, you are advised to deal with matters enthusiastically. You will require paying good attention to family and personal front, otherwise those can also lead to a bigger problem. For students, education may be slightly affected and they will have to work harder to hold on to their existing level. Results will be slow and almost always with the delay. This is a period which indicates danger and apart from other things, you need to be careful while driving. If possible, stay away from non-veg and your drinking habits to keep Saturn happy. You will be able to sail through this period by intelligently handling your domestic and financial matters.",
  },
};

const SADE_SATI_DISCLAIMER =
  'Note: Above predictions are of general nature and are based on general belief that Sade Sati is harmful. Truly speaking, we found that it is not always the case and we recommend reading this article on Sade Sati. Any conclusion based on Sade Sati alone is not correct and has good chances of failing. Certain factors like current running dasa and nature of Saturn also needs to be analyzed before we can conclude whether Sade Sati period will be malefic or benefic. You are advised not to take above forecasts seriously and in case of any doubt, consult a good astrologer.';

// ---------------------------------------------------------------------------
// Sade Sati
// ---------------------------------------------------------------------------
function calculateSadeSati(moonSign, dobDate = new Date(), tzOffsetHours = 5.5) {
  const moonIdx = ZODIAC_SIGNS.indexOf(moonSign) >= 0 ? ZODIAC_SIGNS.indexOf(moonSign) : 2;
  const birthYear = dobDate.getFullYear();
  const birthMs = dobDate.getTime();
  const nowYear = new Date().getFullYear();
  const rangeStart = Math.min(birthYear, nowYear) - 2;
  const rangeEnd = Math.max(nowYear, birthYear) + 90;

  const saturnSegments = getSaturnTransitSegments(rangeStart, rangeEnd, tzOffsetHours);

  const chronologyTable = [];
  let sn = 1;

  for (const seg of saturnSegments) {
    if (seg.endDate.getTime() < birthMs) continue;

    const diff = (seg.signIndex - moonIdx + 12) % 12;

    let phaseType = null;
    let phaseLabel = null;

    if (diff === 11) { phaseType = 'Sade Sati'; phaseLabel = 'Rising'; }
    else if (diff === 0) { phaseType = 'Sade Sati'; phaseLabel = 'Peak'; }
    else if (diff === 1) { phaseType = 'Sade Sati'; phaseLabel = 'Setting'; }
    else if (diff === 3) { phaseType = 'Small Panoti'; phaseLabel = 'Dhayya'; }
    else if (diff === 7) { phaseType = 'Small Panoti'; phaseLabel = 'Kantaka'; }

    if (phaseType) {
      chronologyTable.push({
        sn: (sn++).toString(),
        type: phaseType,
        shaniRashi: seg.sign,
        startDate: formatLongDate(seg.startDate),
        endDate: formatLongDate(seg.endDate),
        phase: phaseLabel,
      });
    }
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  let isSadeSati = false;
  let currentPhase = 'None';
  let statusReport = 'No Shani Sade Sati is active on your horoscope.';

  const activePeriod = chronologyTable.find((p) => {
    const sYr = new Date(p.startDate).getFullYear();
    const eYr = new Date(p.endDate).getFullYear();
    return currentYear >= sYr && currentYear <= eYr;
  });

  if (activePeriod && activePeriod.type === 'Sade Sati') {
    currentPhase = `Sade Sati (${activePeriod.phase})`;
    isSadeSati = true;
    statusReport = `Shani Sade Sati (${activePeriod.phase} Phase) is currently active with Saturn transiting ${activePeriod.shaniRashi}. Period spans from ${activePeriod.startDate} to ${activePeriod.endDate}.`;
  }

  return {
    isSadeSati,
    currentPhase,
    statusReport,
    chronologyTable: chronologyTable.slice(0, 40),
    phaseExplanations: {
      rising: SADE_SATI_PHASES.Rising,
      peak: SADE_SATI_PHASES.Peak,
      setting: SADE_SATI_PHASES.Setting,
    },
    remedies: [
      'Recite Hanuman Chalisa daily at twilight',
      'Light mustard oil lamp with black sesame seeds under Peepal tree on Saturdays',
      'Wear an energized iron ring (Loha Challa) on middle finger',
      'Perform regular charity of black blankets and iron utensils to needy persons',
    ],
    disclaimer: SADE_SATI_DISCLAIMER,
  };
}

// ---------------------------------------------------------------------------
// Kaal Sarp
// ---------------------------------------------------------------------------
function calculateKaalSarpDosh(planetaryPositions) {
  const rahu = planetaryPositions.find((p) => p.planet === 'Rahu') || { house: 1, longitude: 0 };
  const ketu = planetaryPositions.find((p) => p.planet === 'Ketu') || { house: 7, longitude: 180 };

  const rahuLong = rahu.longitude || 0;
  const ketuLong = ketu.longitude || 180;

  const onAxis = [1, 7].includes(rahu.house) || [1, 7].includes(ketu.house);

  if (onAxis) {
    return {
      isKaalSarpPresent: false,
      doshType: 'Horoscope is free from Kalsarpa Yoga',
      rahuHouse: rahu.house,
      ketuHouse: ketu.house,
      resultSummary:
        'Rahu and Ketu fall on the 1st–7th axis. By classical rule, Kaal Sarp Yoga does not form on this axis.',
      remedies: [],
    };
  }

  const physicalPlanets = planetaryPositions.filter(
    (p) => !['Rahu', 'Ketu', 'Uranus', 'Neptune', 'Pluto'].includes(p.planet)
  );

  const arcDirect = (ketuLong - rahuLong + 360) % 360;
  let allBetweenDirect = true;
  for (const p of physicalPlanets) {
    const long = p.longitude || 0;
    const pArcDirect = (long - rahuLong + 360) % 360;
    if (pArcDirect > arcDirect) { allBetweenDirect = false; break; }
  }

  const arcReverse = (rahuLong - ketuLong + 360) % 360;
  let allBetweenReverse = true;
  for (const p of physicalPlanets) {
    const long = p.longitude || 0;
    const pArcReverse = (long - ketuLong + 360) % 360;
    if (pArcReverse > arcReverse) { allBetweenReverse = false; break; }
  }

  const isKaalSarp = allBetweenDirect || allBetweenReverse;

  return {
    isKaalSarpPresent: isKaalSarp,
    doshType: isKaalSarp ? 'Kaal Sarp Yoga Present' : 'Horoscope is free from Kalsarpa Yoga',
    rahuHouse: rahu.house,
    ketuHouse: ketu.house,
    resultSummary: isKaalSarp
      ? 'All seven physical planets are hemmed within one Rahu–Ketu nodal arc.'
      : 'Your Horoscope is free from Kalsarpa Yoga. Planets are freely situated outside the nodal axis.',
    remedies: isKaalSarp
      ? [
        'Recite Maha Mrityunjaya Mantra 108 times daily at sunrise',
        'Perform Nag Panchami puja with Abhishek to Lord Shiva',
        'Offer silver snake pair (Nag-Nagin) in running river water',
      ]
      : [],
  };
}

// ---------------------------------------------------------------------------
// MANGLIK DOSH — full AstroSage-compatible report WITH cancellation rules
// ---------------------------------------------------------------------------
function calculateManglikReport(planetaryPositions, lagnaSign, moonSign) {
  const MANGLIK_HOUSES = [1, 4, 7, 8, 12];

  const mars = planetaryPositions.find((p) => p.planet === 'Mars') || {
    sign: 'Aries', house: 1, degree: 0,
  };

  const lagnaIdx = ZODIAC_SIGNS.indexOf(lagnaSign);
  const moonIdx = ZODIAC_SIGNS.indexOf(moonSign);
  const marsIdx = ZODIAC_SIGNS.indexOf(mars.sign);

  const houseFromLagna =
    lagnaIdx >= 0 && marsIdx >= 0
      ? ((marsIdx - lagnaIdx + 12) % 12) + 1
      : mars.house || 1;

  const houseFromMoon =
    moonIdx >= 0 && marsIdx >= 0
      ? ((marsIdx - moonIdx + 12) % 12) + 1
      : 1;

  const isManglikFromLagna = MANGLIK_HOUSES.includes(houseFromLagna);
  const isManglikFromMoon = MANGLIK_HOUSES.includes(houseFromMoon);
  const isManglikRaw = isManglikFromLagna || isManglikFromMoon;

  // ══════════════════════════════════════════════════════════════════════
  // MANGLIK DOSHA CANCELLATION RULES
  // ══════════════════════════════════════════════════════════════════════
  const cancellations = [];

  // Rule 1: Mars in Aquarius, Leo, or Cancer
  if (['Aquarius', 'Leo', 'Cancer'].includes(mars.sign)) {
    cancellations.push(
      `Mars is in ${mars.sign}, which classically cancels Manglik Dosha.`
    );
  }

  // Rule 2: Mars in own sign
  if (['Aries', 'Scorpio'].includes(mars.sign)) {
    cancellations.push(
      `Mars is in its own sign ${mars.sign}, which cancels Manglik Dosha.`
    );
  }

  // Rule 3: Mars exalted
  if (mars.sign === 'Capricorn') {
    cancellations.push('Mars is exalted in Capricorn, which cancels Manglik Dosha.');
  }

  // Rule 4: Jupiter aspects Mars (5th/7th/9th from Jupiter)
  const jupiter = planetaryPositions.find((p) => p.planet === 'Jupiter');
  if (jupiter) {
    const jupIdx = ZODIAC_SIGNS.indexOf(jupiter.sign);
    if (jupIdx >= 0 && marsIdx >= 0) {
      const diff = ((marsIdx - jupIdx + 12) % 12) + 1;
      if ([5, 7, 9].includes(diff)) {
        cancellations.push(
          `Jupiter in ${jupiter.sign} aspects Mars in ${mars.sign}, significantly reducing the dosha.`
        );
      }
    }
  }

  // Rule 5: Moon aspects Mars (7th)
  const moon = planetaryPositions.find((p) => p.planet === 'Moon');
  if (moon) {
    const mnIdx = ZODIAC_SIGNS.indexOf(moon.sign);
    if (mnIdx >= 0 && marsIdx >= 0) {
      const diff = ((marsIdx - mnIdx + 12) % 12) + 1;
      if (diff === 7) {
        cancellations.push('Moon aspects Mars (7th aspect), cancelling the dosha.');
      }
    }
  }

  // Rule 6: Mars conjunct Venus
  const venus = planetaryPositions.find((p) => p.planet === 'Venus');
  if (venus && venus.sign === mars.sign) {
    cancellations.push('Mars is conjunct Venus, which cancels Manglik Dosha.');
  }

  // Rule 7: Saturn aspects Mars
  const saturn = planetaryPositions.find((p) => p.planet === 'Saturn');
  if (saturn) {
    const satIdx = ZODIAC_SIGNS.indexOf(saturn.sign);
    if (satIdx >= 0 && marsIdx >= 0) {
      const diff = ((marsIdx - satIdx + 12) % 12) + 1;
      if ([3, 7, 10].includes(diff)) {
        cancellations.push(
          `Saturn in ${saturn.sign} aspects Mars in ${mars.sign}, reducing the dosha.`
        );
      }
    }
  }

  // Rule 8: Mars in 1st but Lagna is Aries/Scorpio
  if (houseFromLagna === 1 && (lagnaSign === 'Aries' || lagnaSign === 'Scorpio')) {
    cancellations.push(
      `Mars is in 1st house, but Lagna is ${lagnaSign} (Mars-ruled), cancelling the dosha.`
    );
  }

  const hasCancellation = cancellations.length > 0;
  // AstroSage standard: Manglik is considered present if Mars occupies 1, 4, 7, 8, 12 from Lagna or Moon
  const isManglik = isManglikRaw;

  const ORDINAL = {
    1: 'First', 2: 'Second', 3: 'Third', 4: 'Fourth', 5: 'Fifth',
    6: 'Sixth', 7: 'Seventh', 8: 'Eighth', 9: 'Ninth', 10: 'Tenth',
    11: 'Eleventh', 12: 'Twelfth',
  };

  // ══════════════════════════════════════════════════════════════════════
  // VERDICT SENTENCE — AstroSage compatible
  // ══════════════════════════════════════════════════════════════════════
  let verdictSentence;
  if (isManglikFromLagna && isManglikFromMoon) {
    verdictSentence = 'Hence Mangal Dosha is present in Lagna Chart and in Moon Chart.';
  } else if (isManglikFromLagna) {
    verdictSentence = 'Hence Mangal Dosha is present in Lagna Chart but not in Moon Chart.';
  } else if (isManglikFromMoon) {
    verdictSentence = 'Hence Mangal Dosha is present in Moon Chart but not in Lagna Chart.';
  } else {
    verdictSentence = 'Hence Mangal Dosha is not present in Lagna Chart and not in Moon Chart.';
  }

  // ══════════════════════════════════════════════════════════════════════
  // REPORT — AstroSage Page 10 verbatim formatting
  // ══════════════════════════════════════════════════════════════════════
  const placementText = `In the birth chart, Mangal is placed in ${ORDINAL[houseFromLagna]} house from Lagna, while in the Moon chart Mangal is placed in ${ORDINAL[houseFromMoon]} house.`;

  let report;
  if (isManglikRaw) {
    report = `Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.\r\n\r\n${placementText}\r\n\r\n${verdictSentence}\r\n\r\nMangal Dosha is considered to create hurdles in the married life of a person. According to some, Mangal Dosha results in frequent illness or ultimately death of partner(s).\r\n\r\nIt is considered that if a manglik person marries to another manglik person then the manglik dosha gets cancelled and has no effect.`;
  } else {
    report = `Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.\r\n\r\n${placementText}\r\n\r\n${verdictSentence}\r\n\r\nYour Horoscope is free from Manglik Dosha.`;
  }

  // ══════════════════════════════════════════════════════════════════════
  // REMEDIES — AstroSage Page 10 verbatim formatting
  // ══════════════════════════════════════════════════════════════════════
  const remediesIntro = isManglikRaw
    ? 'Some Remedies (in case Mangal Dosha is present)'
    : 'No remedies are needed — your horoscope is free from Manglik Dosha.';

  return {
    // ─── Final answer ────────────────────────────────────────────────
    isManglik,              // final = false if cancelled
    verdictSentence,        // full explanation

    // ─── Technical detail (for advanced users / transparency) ────────
    isManglikRaw,           // true if dosha technically forms
    hasCancellation,        // true if any cancellation rule fired
    cancellations,          // array of applicable rules

    // ─── Position details ────────────────────────────────────────────
    manglikFromLagna: isManglikFromLagna,
    manglikFromMoon: isManglikFromMoon,
    marsHouseFromLagna: houseFromLagna,
    marsHouseFromMoon: houseFromMoon,
    marsSign: mars.sign,

    // ─── Short report for UI ─────────────────────────────────────────
    report,

    detailedAnalysis: {
      explanation:
        'Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.',
      placement: placementText,
      verdictSentence,
      explanation2:
        'Mangal Dosha is considered to create hurdles in the married life of a person. According to some, Mangal Dosha results in frequent illness or ultimately death of partner(s).',
      cancellationRule:
        'It is considered that if a manglik person marries to another manglik person then the manglik dosha gets cancelled and has no effect.',
      applicableCancellations: cancellations,
    },

    remedies: {
      intro: remediesIntro,
      required: isManglik,  // boolean flag for easy UI handling
      beforeMarriage: {
        title: 'Remedies (needs to be performed before marriage)',
        items: [
          'Kumbha Vivah, Vishnu Vivah and Ashwatha Vivah are the most popular remedies for Mangal Dosha.',
          'Ashwatha vivaha means the marriage with peepal or banana tree and cutting the tree after that.',
          'Kumbha Vivah, also called Ghata Vivaha, means marriage with a pot and breaking it after that.',
        ],
      },
      afterMarriage: {
        title: 'Remedies (can be performed after marriage)',
        items: [
          'Keep Kesariya Ganapati (Orange coloured idol of Lord Ganesha) in worship room and worship daily.',
          'Worship Lord Hanuman by reciting Hanuman Chalisa daily.',
          'Mahamrityunjaya paath (recitation of Mahamrityunjaya mantra).',
        ],
      },
      lalKitab: {
        title: 'Remedies (based on Lal Kitab, can be performed after marriage)',
        items: [
          'Feed birds with something sweet.',
          'Keep ivory (Haathi Daant) at home.',
          'Worship banyan tree with milk mixed with something sweet.',
        ],
      },
      disclaimer:
        'Note: We strongly recommend you to consult an astrologer before performing these remedies by your own.',
    },
  };
}

module.exports = {
  calculateSadeSati,
  calculateKaalSarpDosh,
  calculateManglikReport,
  SADE_SATI_PHASES,
  SADE_SATI_DISCLAIMER,
};