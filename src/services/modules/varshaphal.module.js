const sweph = require('sweph');
const { ZODIAC_SIGNS, NAKSHATRAS, calculateKundli } = require('../astrology.service');

const SE_SUN = 0;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;

// ---------------------------------------------------------------------------
// Solar return — find the exact moment the Sun returns to its natal sidereal
// longitude. Search is restricted to ±15 days around the birthday to avoid
// picking up the wrong annual crossing.
// ---------------------------------------------------------------------------
function findSolarReturnMoment(natalSunLongitude, dobMonth, dobDay, targetYear) {
  if (typeof sweph.set_sid_mode === 'function') {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  }

  function sunLongitudeAtUTC(dateUtc) {
    let jd;
    if (typeof sweph.julday === 'function') {
      jd = sweph.julday(
        dateUtc.getUTCFullYear(),
        dateUtc.getUTCMonth() + 1,
        dateUtc.getUTCDate(),
        dateUtc.getUTCHours() + dateUtc.getUTCMinutes() / 60 + dateUtc.getUTCSeconds() / 3600,
        1
      );
    } else {
      let y = dateUtc.getUTCFullYear();
      let m = dateUtc.getUTCMonth() + 1;
      const dayFrac = dateUtc.getUTCDate() + dateUtc.getUTCHours() / 24;
      if (m <= 2) { y -= 1; m += 12; }
      const a = Math.floor(y / 100);
      const b = 2 - a + Math.floor(a / 4);
      jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dayFrac + b - 1524.5;
    }
    try {
      const res = sweph.calc_ut(jd, SE_SUN, SEFLG_SPEED | SEFLG_SIDEREAL);
      if (res && res.data && res.data.length > 0) {
        return (res.data[0] + 360) % 360;
      }
    } catch (_) { }
    return null;
  }

  function diff(a, b) {
    return ((a - b + 540) % 360) - 180;
  }

  // Narrow search window: ±15 days around the birthday of the target year
  const centerDate = new Date(Date.UTC(targetYear, dobMonth - 1, dobDay, 12, 0));
  let lo = new Date(centerDate.getTime() - 15 * 24 * 60 * 60 * 1000);
  let hi = new Date(centerDate.getTime() + 15 * 24 * 60 * 60 * 1000);

  for (let iter = 0; iter < 80; iter++) {
    const midMs = (lo.getTime() + hi.getTime()) / 2;
    const mid = new Date(midMs);
    const lon = sunLongitudeAtUTC(mid);
    if (lon === null) break;
    const d = diff(lon, natalSunLongitude);
    if (Math.abs(d) < 0.0001) return mid;
    const loLon = sunLongitudeAtUTC(lo);
    if (loLon === null) break;
    const loDiff = diff(loLon, natalSunLongitude);
    if (loDiff * d <= 0) hi = mid;
    else lo = mid;
  }

  return new Date((lo.getTime() + hi.getTime()) / 2);
}

// ---------------------------------------------------------------------------
// Nakshatra + Pada from a sidereal longitude
// ---------------------------------------------------------------------------
function getNakshatra(siderealLongitude) {
  const nakDegreeLength = 360 / 27;
  const idx = Math.floor(siderealLongitude / nakDegreeLength) % 27;
  const degreeInNak = siderealLongitude % nakDegreeLength;
  const pada = Math.floor(degreeInNak / (nakDegreeLength / 4)) + 1;
  return { nakshatra: NAKSHATRAS[idx], pada };
}

// ---------------------------------------------------------------------------
// Year lord from Muntha sign (Tajika standard)
// ---------------------------------------------------------------------------
function getYearLord(munthaSign) {
  const lords = {
    Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
    Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
    Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
  };
  return lords[munthaSign] || 'Jupiter';
}

function getYearLordAbbrev(munthaSign) {
  const abbreviations = {
    Mars: 'MAR', Venus: 'VEN', Mercury: 'MER', Moon: 'MON',
    Sun: 'SUN', Jupiter: 'JUP', Saturn: 'SAT',
  };
  return abbreviations[getYearLord(munthaSign)] || 'JUP';
}

// ---------------------------------------------------------------------------
// Mudda Dasha — FIXED ORDER (Tajika standard)
//
// Sequence: Venus → Sun → Moon → Mars → Rahu → Jupiter → Saturn → Mercury → Ketu
// Each planet's duration = (Vimshottari years / 120) × 365.25 days
// ---------------------------------------------------------------------------
function computeMuddaDasha(solarReturnDate) {
  const ORDER = [
    'Venus', 'Sun', 'Moon', 'Mars', 'Rahu',
    'Jupiter', 'Saturn', 'Mercury', 'Ketu',
  ];
  const YEARS = {
    Sun: 6, Moon: 10, Mars: 7, Mercury: 17, Jupiter: 16,
    Venus: 20, Saturn: 19, Rahu: 18, Ketu: 7,
  };
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const fmt = (d) =>
    `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate().toString().padStart(2, '0')}, ${d.getUTCFullYear()}`;

  const mudda = [];
  let cur = new Date(solarReturnDate.getTime());

  for (let i = 0; i < ORDER.length; i++) {
    const planet = ORDER[i];
    const days = (YEARS[planet] / 120.0) * 365.25;
    const nextDate = new Date(cur.getTime() + days * 24 * 60 * 60 * 1000);

    mudda.push({
      planet,
      bhav: ((i + 1) % 12) + 1,
      dates: `${fmt(cur)} - ${fmt(nextDate)}`,
      text: `${planet} Mudda Dasha in House ${((i + 1) % 12) + 1} — activates the affairs of that Bhava.`,
    });

    cur = nextDate;
  }

  return mudda;
}

// ---------------------------------------------------------------------------
// Main Varshaphal calculator
// ---------------------------------------------------------------------------
function calculateVarshaphal({
  natalSunLongitude,
  natalLagna,
  natalMoonSign,
  dob,
  birthHour = 12,
  birthMinute = 0,
  lat = 26.9124,
  lng = 75.7873,
  timezone = 5.5,
  gender = 'Female',
}) {
  const targetYear = new Date().getFullYear();
  const dobMonth = dob.getMonth() + 1;
  const dobDay = dob.getDate();

  // Find the exact solar return moment — search only around the birthday
  const srMomentUtc = findSolarReturnMoment(
    natalSunLongitude,
    dobMonth,
    dobDay,
    targetYear
  );

  // Convert to local time for display and for chart casting
  const localMs = srMomentUtc.getTime() + timezone * 60 * 60 * 1000;
  const localDate = new Date(localMs);
  const localHour = localDate.getUTCHours();
  const localMinute = localDate.getUTCMinutes();

  // Cast the solar-return chart at that exact moment
  const srKundli = calculateKundli({
    year: localDate.getUTCFullYear(),
    month: localDate.getUTCMonth() + 1,
    day: localDate.getUTCDate(),
    hour: localHour,
    minute: localMinute,
    lat,
    lng,
    timezone,
  });

  const varshaLagna = srKundli.lagna;
  const varshaMoonSign = srKundli.moonSign;

  // Nakshatra of the Varsha Moon
  const varshaMoonPos = srKundli.planetaryPositions.find((p) => p.planet === 'Moon');
  const varshaNak = varshaMoonPos
    ? getNakshatra(varshaMoonPos.longitude)
    : { nakshatra: '—', pada: 1 };

  // Muntha
  const birthYear = dob.getFullYear();
  const age = targetYear - birthYear;
  const natalLagnaIdx = ZODIAC_SIGNS.indexOf(natalLagna);
  const munthaSignIdx = (natalLagnaIdx + age) % 12;
  const munthaSign = ZODIAC_SIGNS[munthaSignIdx];

  // Muntha house = position of Muntha sign in the VARSHA chart
  const varshaLagnaIdx = ZODIAC_SIGNS.indexOf(varshaLagna);
  const munthaHouse = ((munthaSignIdx - varshaLagnaIdx + 12) % 12) + 1;

  const yearLord = getYearLord(munthaSign);
  const yearLordAbbrev = getYearLordAbbrev(munthaSign);

  // Mudda Dasha computed from the exact SR moment
  const muddaDasha = computeMuddaDasha(srMomentUtc);

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const srDateStr = `${MONTHS[localDate.getUTCMonth()]} ${localDate.getUTCDate()}, ${localDate.getUTCFullYear()}`;

  return {
    solarReturnYear: targetYear,
    ageOfNative: age,

    // Varsha (solar return) chart details
    solarReturnLagna: varshaLagna,
    solarReturnLagnaLord: yearLordAbbrev,
    varshaRasi: varshaMoonSign,
    varshaNakshatra: varshaNak.nakshatra,
    varshaPada: varshaNak.pada,

    // Muntha
    munthaSign,
    munthaHouse,
    yearLord,

    // Timestamps
    solarReturnDate: srDateStr,
    solarReturnTimeLocal: `${String(localHour).padStart(2, '0')}:${String(localMinute).padStart(2, '0')}:00`,

    // Comparison table — birth time is now dynamic (from birthHour/birthMinute)
    comparisonTable: {
      birthSex: gender ? (gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase()) : 'Female',
      varshaSex: gender ? (gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase()) : 'Female',
      birthDob: `${dob.getDate()}/${dob.getMonth() + 1}/${dob.getFullYear()}`,
      varshaDob: `${localDate.getUTCDate()}/${localDate.getUTCMonth() + 1}/${localDate.getUTCFullYear()}`,
      birthTime: `${String(birthHour).padStart(2, '0')}:${String(birthMinute).padStart(2, '0')}:0`,
      varshaTime: `${String(localHour).padStart(2, '0')}:${String(localMinute).padStart(2, '0')}:0`,
      birthLagna: natalLagna,
      varshaLagna: varshaLagna,
      birthRasi: natalMoonSign,
      varshaRasi: varshaMoonSign,
    },

    muddaDasha,
  };
}

module.exports = { calculateVarshaphal };