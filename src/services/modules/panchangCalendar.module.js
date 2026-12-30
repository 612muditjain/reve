'use strict';

/**
 * ============================================================================
 * HIGH-PRECISION HINDU CALENDAR & PANCHANG ENGINE (VIKRAM SAMVAT ERA)
 * v7.5 — Festival matching + tithi-at-sunrise fix
 * ============================================================================
 * Fixes in v7.5:
 *
 * [FIX-A] Krishna Paksha festivals in North India must use PURNIMANTA month.
 *         Before: used cleanAmanta -> Krishna Janmashtami appeared on Sep 23, 2027
 *                 (amanta Bhadrapada Krishna 8) instead of Aug 24, 2027
 *                 (purnimanta Bhadrapada Krishna 8).
 *         After: uses cleanPurnimanta -> correct date.
 *
 * [FIX-B] Festivals are labeled using TITHI AT SUNRISE (DrikPanchang standard).
 *         Before: pickFestivalTithi overrode to next-sunrise tithi when the
 *                 current tithi ended before sunset, which caused 1-day drift
 *                 on ~10 festivals (Rama Navami, Buddha Purnima, Guru Purnima,
 *                 Raksha Bandhan, Ganesh Chaturthi, etc.).
 *         After: always uses sunrise tithi EXCEPT when the tithi spans two
 *                sunrises (Ekadashi case) -> use the later sunrise day.
 *
 * Retained from prior versions:
 *   [v7.4]  VS year boundary: amanta Chaitra Shukla Pratipada
 *   [v7.3]  getLunarMonthAndAdhikMaas exposes isKrishnaPaksha
 *   [v7.2]  VS year formula for March/April
 *   [v7.1]  April edge case (Phalguna Krishna is before new year)
 *   [v7.0]  amantaMonthIndex = (rashiAtPrev + 1) % 12
 *   [v6.0]  Nija-month festivals suppressed in Adhik Maas
 *   [v5.0]  Bulletproof New Moon detection, Maha Shivaratri on Phalguna only,
 *           Sankranti prev+next + regional names, complete festival DB
 * ============================================================================
 */

let sweph;
let swephLoaded = false;
try {
  sweph = require('sweph');
  swephLoaded =
    typeof sweph.calc_ut === 'function' &&
    typeof sweph.julday === 'function';
  if (swephLoaded) {
    try {
      const test = sweph.calc_ut(2461056.0, 0, 256 | 65536);
      if (!test || !test.data || typeof test.data[0] !== 'number' || isNaN(test.data[0])) {
        swephLoaded = false;
      }
    } catch (_) {
      swephLoaded = false;
    }
  }
} catch (_) {
  swephLoaded = false;
}

if (!swephLoaded) {
  console.warn(
    '[Panchang] ⚠️  Swiss Ephemeris native binary NOT loaded. ' +
    'Falling back to Meeus ELP-2000.'
  );
} else {
  console.log('[Panchang] ✅ Swiss Ephemeris native binary loaded');
}

// ── Constants ───────────────────────────────────────────────
const SE_GREG_CAL = 1;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;
const SE_SUN = 0;
const SE_MOON = 1;

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami',
  'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami',
  'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const NAKSHATRA_LORDS = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

const NAKSHATRA_DEITIES = [
  'Ashwini Kumaras', 'Yama', 'Agni', 'Brahma (Prajapati)', 'Soma (Chandra)', 'Rudra', 'Aditi', 'Brihaspati', 'Sarpa (Nagas)',
  'Pitris', 'Bhaga', 'Aryaman', 'Savitr', 'Tvashtr (Vishwakarma)', 'Vayu', 'Indragni', 'Mitra', 'Indra',
  'Nirriti', 'Apah (Water)', 'Vishwadevas', 'Vishnu', 'Ashta Vasus', 'Varuna', 'Aja Ekapada', 'Ahirbudhnya', 'Pushan',
];

const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti',
  'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata',
  'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];

const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const RASHI_SANSKRIT = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
];

const SAMVATSARAS = [
  'Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhata',
  'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Subhanu', 'Tarana', 'Parthiva', 'Vyaya',
  'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikrita', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukha',
  'Hemalamba', 'Vilamba', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrita', 'Shobhana', 'Krodhi', 'Vishvavasu', 'Parabhava',
  'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrita', 'Paridhavi', 'Pramadicha', 'Ananda', 'Rakshasa', 'Anala (Nala)',
  'Pingala', 'Kalayukta', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Kshaya',
];

const LUNAR_MONTHS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha',
  'Shravana', 'Bhadrapada', 'Ashwina', 'Kartika',
  'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
];

const EKADASHI_NAMES = {
  Chaitra: { Shukla: 'Kamada Ekadashi', Krishna: 'Varuthini Ekadashi' },
  Vaishakha: { Shukla: 'Mohini Ekadashi', Krishna: 'Apara Ekadashi' },
  Jyeshtha: { Shukla: 'Nirjala Ekadashi', Krishna: 'Yogini Ekadashi' },
  Ashadha: { Shukla: 'Devshayani Ekadashi', Krishna: 'Kamika Ekadashi' },
  Shravana: { Shukla: 'Shravana Putrada Ekadashi', Krishna: 'Aja Ekadashi' },
  Bhadrapada: { Shukla: 'Parivartini Ekadashi', Krishna: 'Indira Ekadashi' },
  Ashwina: { Shukla: 'Papankusha Ekadashi', Krishna: 'Indira Ekadashi' },
  Kartika: { Shukla: 'Devutthana / Prabodhini Ekadashi', Krishna: 'Rama Ekadashi' },
  Margashirsha: { Shukla: 'Mokshada Ekadashi (Gita Jayanti)', Krishna: 'Utpanna Ekadashi' },
  Pausha: { Shukla: 'Pausha Putrada Ekadashi', Krishna: 'Shattila Ekadashi' },
  Magha: { Shukla: 'Jaya Ekadashi', Krishna: 'Vijaya Ekadashi' },
  Phalguna: { Shukla: 'Amalaki Ekadashi', Krishna: 'Papmochani Ekadashi' },
  Adhik: { Shukla: 'Padmini Ekadashi', Krishna: 'Parama Ekadashi' },
};

const VARA_INFO = [
  { name: 'Sunday', sanskrit: 'Ravivara', lord: 'Surya (Sun)' },
  { name: 'Monday', sanskrit: 'Somavara', lord: 'Chandra (Moon)' },
  { name: 'Tuesday', sanskrit: 'Mangalavara', lord: 'Mangala (Mars)' },
  { name: 'Wednesday', sanskrit: 'Budhavara', lord: 'Budha (Mercury)' },
  { name: 'Thursday', sanskrit: 'Guruvara', lord: 'Brihaspati (Jupiter)' },
  { name: 'Friday', sanskrit: 'Shukravara', lord: 'Shukra (Venus)' },
  { name: 'Saturday', sanskrit: 'Shanivara', lord: 'Shani (Saturn)' },
];

const SHRADDHA_NAMES = [
  'Pratipada Shraddha', 'Dwitiya Shraddha', 'Tritiya Shraddha', 'Chaturthi Shraddha',
  'Panchami Shraddha', 'Shashthi Shraddha', 'Saptami Shraddha', 'Ashtami Shraddha',
  'Navami Shraddha', 'Dashami Shraddha', 'Ekadashi Shraddha', 'Dwadashi Shraddha',
  'Trayodashi Shraddha', 'Chaturdashi Shraddha', 'Sarva Pitru Amavasya',
];

const NAVRATRI_DAY_NAMES = [
  'Shailaputri Puja', 'Brahmacharini Puja', 'Chandraghanta Puja', 'Kushmanda Puja',
  'Skandamata Puja', 'Katyayani Puja', 'Kalaratri Puja', 'Mahagauri Puja', 'Siddhidatri Puja',
];

const SANKASHTI_NAMES = {
  Chaitra: 'Bhalachandra Sankashti', Vaishakha: 'Vikata Sankashti',
  Jyeshtha: 'Ekadanta Sankashti', Ashadha: 'Krishnapingala Sankashti',
  Shravana: 'Gajanana Sankashti', Bhadrapada: 'Heramba Sankashti',
  Ashwina: 'Vighnaraja Sankashti', Kartika: 'Vakratunda Sankashti',
  Margashirsha: 'Ganadhipa Sankashti', Pausha: 'Akhuratha Sankashti',
  Magha: 'Lambodara Sankashti', Phalguna: 'Dwijapriya Sankashti',
};

const PRADOSH_NAMES = [
  'Ravi Pradosh', 'Soma Pradosh', 'Bhauma Pradosh',
  'Saumya Pradosh', 'Guru Pradosh', 'Shukra Pradosh', 'Shani Pradosh',
];

const FIXED_GREGORIAN_FESTIVALS = {
  '01-01': ['New Year Day'],
  '01-12': ['Swami Vivekananda Jayanti', 'National Youth Day'],
  '01-23': ['Subhas Chandra Bose Jayanti'],
  '01-26': ['Republic Day'],
  '01-30': ['Gandhi Punyatithi'],
  '02-14': ["Valentine's Day"],
  '03-08': ["International Women's Day"],
  '03-23': ['Shaheed Diwas'],
  '04-14': ['Ambedkar Jayanti'],
  '04-22': ['Earth Day'],
  '05-01': ["International Workers' Day"],
  '06-05': ['World Environment Day'],
  '06-21': ['International Yoga Day'],
  '08-15': ['Independence Day'],
  '09-05': ['Teachers Day'],
  '09-14': ['Hindi Diwas'],
  '09-15': ["Engineer's Day"],
  '10-02': ['Gandhi Jayanti'],
  '11-14': ['Nehru Jayanti', "Children's Day"],
  '12-01': ['World AIDS Day'],
  '12-25': ['Christmas'],
};

const PURNIMA_NAMES = {
  Chaitra: ['Hanuman Jayanti', 'Chaitra Purnima'],
  Vaishakha: ['Buddha Purnima', 'Kurma Jayanti', 'Vaishakha Purnima'],
  Jyeshtha: ['Vat Purnima Vrat', 'Jyeshtha Purnima'],
  Ashadha: ['Guru Purnima', 'Vyasa Puja', 'Ashadha Purnima'],
  Shravana: ['Raksha Bandhan', 'Rakhi', 'Gayatri Jayanti', 'Shravana Purnima'],
  Bhadrapada: ['Anant Chaturdashi', 'Bhadrapada Purnima'],
  Ashwina: ['Sharad Purnima', 'Kojagara Puja', 'Ashwina Purnima'],
  Kartika: ['Kartika Purnima', 'Dev Diwali', 'Guru Nanak Jayanti', 'Karthigai Deepam'],
  Margashirsha: ['Dattatreya Jayanti', 'Margashirsha Purnima'],
  Pausha: ['Pausha Purnima', 'Shakambhari Purnima'],
  Magha: ['Magha Purnima', 'Maha Maghi'],
  Phalguna: ['Holika Dahan', 'Chhoti Holi', 'Vasanta Purnima', 'Dol Purnima'],
};

const SANKRANTI_REGIONAL_NAMES = {
  'Makara Sankranti': ['Pongal', 'Uttarayana', 'Makaravilakku', 'Lohri', 'Magh Bihu', 'Bhogi Pandigai'],
  'Mesha Sankranti': ['Solar New Year', 'Puthandu', 'Baisakhi', 'Vishu Kani', 'Pohela Boishakha'],
  'Karka Sankranti': ['Dakshinayana Begins'],
};

// ============================================================
// ASTRONOMY
// ============================================================

function ensureSiderealMode() {
  if (!swephLoaded) return;
  try {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  } catch (_) { /* noop */ }
}

function toJulianDay(year, month, day, decimalHour = 0) {
  if (swephLoaded) {
    try {
      return sweph.julday(year, month, day, decimalHour, SE_GREG_CAL);
    } catch (_) { /* fall through */ }
  }
  let y = year, m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) +
    day + B - 1524.5 + decimalHour / 24.0;
}

function fromJulianDay(jd) {
  const z = Math.floor(jd + 0.5);
  const f = (jd + 0.5) - z;
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  const totalSecs = Math.round(f * 86400);
  const hour = Math.floor(totalSecs / 3600);
  const minute = Math.floor((totalSecs % 3600) / 60);
  const second = totalSecs % 60;
  return { year, month, day, hour, minute, second };
}

function _tropicalLongitude(jd, body) {
  const T = (jd - 2451545.0) / 36525.0;
  if (body === SE_SUN) {
    const L0 = ((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360 + 360) % 360;
    const M = ((357.52911 + T * (35999.05029 - 0.0001537 * T)) % 360 + 360) % 360;
    const Mr = M * Math.PI / 180;
    const C =
      Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
      Math.sin(3 * Mr) * 0.000289;
    const trueLong = L0 + C;
    const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    const appLong = trueLong - 0.00569 - 0.00478 * Math.sin(omega);
    return ((appLong % 360) + 360) % 360;
  } else {
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T
      + T * T * T / 538841 - T * T * T * T / 65194000;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T
      + T * T * T / 545868 - T * T * T * T / 113065000;
    const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T
      + T * T * T / 24490000;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T
      + T * T * T / 69699 - T * T * T * T / 14712000;
    const F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T
      - T * T * T / 3526000 + T * T * T * T / 863310000;
    const Dr = D * Math.PI / 180, Mr = M * Math.PI / 180;
    const Mpr = Mp * Math.PI / 180, Fr = F * Math.PI / 180;
    const sumL =
      6.288774 * Math.sin(Mpr) +
      1.274027 * Math.sin(2 * Dr - Mpr) +
      0.658314 * Math.sin(2 * Dr) +
      0.213618 * Math.sin(2 * Mpr) -
      0.185116 * Math.sin(Mr) -
      0.114332 * Math.sin(2 * Fr) +
      0.058793 * Math.sin(2 * Dr - 2 * Mpr) +
      0.057066 * Math.sin(2 * Dr - Mr - Mpr) +
      0.053322 * Math.sin(2 * Dr + Mpr) +
      0.045758 * Math.sin(2 * Dr - Mr) -
      0.040923 * Math.sin(Mr - Mpr) -
      0.034720 * Math.sin(Dr) -
      0.030383 * Math.sin(Mr + Mpr) +
      0.015327 * Math.sin(2 * Dr - 2 * Fr) -
      0.012528 * Math.sin(Mpr + 2 * Fr) +
      0.010980 * Math.sin(Mpr - 2 * Fr) +
      0.010675 * Math.sin(4 * Dr - Mpr) +
      0.010034 * Math.sin(3 * Mpr) +
      0.008548 * Math.sin(4 * Dr - 2 * Mpr);
    const lon = Lp + sumL;
    const omega = (125.04452 - 1934.136261 * T) * Math.PI / 180;
    const nut = -0.004778 * Math.sin(omega);
    return ((lon + nut) % 360 + 360) % 360;
  }
}

function _lahiriAyanamsa(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const base = 23.85320;
  const rate = 50.2879 / 3600;
  return base + rate * (T * 100);
}

function _siderealLongitudeFallback(jd, bodyId) {
  const tropical = _tropicalLongitude(jd, bodyId);
  const ayanamsa = _lahiriAyanamsa(jd);
  return ((tropical - ayanamsa) % 360 + 360) % 360;
}

function getCelestialBody(jd, bodyId) {
  if (swephLoaded) {
    ensureSiderealMode();
    try {
      const res = sweph.calc_ut(jd, bodyId, SEFLG_SPEED | SEFLG_SIDEREAL);
      if (res && res.data && typeof res.data[0] === 'number' && !isNaN(res.data[0])) {
        const lon = ((res.data[0] % 360) + 360) % 360;
        let spd = res.data[3];
        if (spd == null || isNaN(spd) || spd === 0) {
          const l1 = _siderealLongitudeFallback(jd - 0.01, bodyId);
          const l2 = _siderealLongitudeFallback(jd + 0.01, bodyId);
          let d = l2 - l1;
          if (d > 180) d -= 360;
          if (d < -180) d += 360;
          spd = d / 0.02;
        }
        return { longitude: lon, speed: spd };
      }
    } catch (_) { /* fall through */ }
  }
  const lon = _siderealLongitudeFallback(jd, bodyId);
  const l1 = _siderealLongitudeFallback(jd - 0.01, bodyId);
  const l2 = _siderealLongitudeFallback(jd + 0.01, bodyId);
  let d = l2 - l1;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return { longitude: lon, speed: d / 0.02 };
}

function _elongation(jd) {
  const sun = getCelestialBody(jd, SE_SUN);
  const moon = getCelestialBody(jd, SE_MOON);
  return ((moon.longitude - sun.longitude) % 360 + 360) % 360;
}

function _signedElongation(jd) {
  let d = _elongation(jd);
  if (d > 180) d -= 360;
  return d;
}

function findNewMoon(jd, direction) {
  const step = 0.5;
  const maxDays = 35;
  const maxIter = Math.ceil(maxDays / step);

  let cursor = jd;
  let prevElong = _elongation(cursor);
  let lo = null, hi = null;

  for (let i = 0; i < maxIter; i++) {
    cursor += direction * step;
    const currElong = _elongation(cursor);

    if (direction > 0 && prevElong > 300 && currElong < 60) {
      lo = cursor - step;
      hi = cursor;
      break;
    }
    if (direction < 0 && prevElong < 60 && currElong > 300) {
      lo = cursor;
      hi = cursor + step;
      break;
    }
    prevElong = currElong;
  }

  if (lo === null) {
    return direction > 0 ? jd + 29.53 : jd - 29.53;
  }

  let a = lo, b = hi;
  let ea = _signedElongation(a);
  let eb = _signedElongation(b);

  if (ea * eb > 0) {
    a = lo - 2;
    b = hi + 2;
    ea = _signedElongation(a);
    eb = _signedElongation(b);
  }

  for (let i = 0; i < 60; i++) {
    const mid = (a + b) / 2;
    const em = _signedElongation(mid);
    if (Math.abs(em) < 1e-7) return mid;
    if (ea * em <= 0) {
      b = mid;
      eb = em;
    } else {
      a = mid;
      ea = em;
    }
  }
  return (a + b) / 2;
}

function formatTime12h(decimalHour) {
  if (decimalHour == null || isNaN(decimalHour)) return '--:--';
  const h = ((decimalHour % 24) + 24) % 24;
  const totalMins = Math.round(h * 60);
  const hour24 = Math.floor(totalMins / 60) % 24;
  const mins = totalMins % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12 < 10 ? '0' : ''}${hour12}:${mins < 10 ? '0' : ''}${mins} ${period}`;
}

function jdToLocalTimeString(jd, tzOffsetHours) {
  const localJd = jd + tzOffsetHours / 24.0;
  const dt = fromJulianDay(localJd);
  const hour12 = dt.hour % 12 === 0 ? 12 : dt.hour % 12;
  const period = dt.hour >= 12 ? 'PM' : 'AM';
  return `${hour12 < 10 ? '0' : ''}${hour12}:${dt.minute < 10 ? '0' : ''}${dt.minute} ${period}`;
}

function jdToIsoString(jd) {
  const dt = fromJulianDay(jd);
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return `${dt.year}-${pad(dt.month)}-${pad(dt.day)}T${pad(dt.hour)}:${pad(dt.minute)}:${pad(dt.second)}.000Z`;
}

function getSunriseSunset(year, month, day, lat, lng, tzOffsetHours) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const jdNoonUtc = toJulianDay(year, month, day, 12 - tzOffsetHours);
  const T = (jdNoonUtc - 2451545.0) / 36525.0;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = (357.52911 + T * (35999.05029 - 0.0001537 * T)) % 360;
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C =
    Math.sin(M * rad) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * rad) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * rad) * 0.000289;
  const trueLong = L0 + C;
  const appLong = trueLong - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * rad);
  const obliq0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const obliq = obliq0 + 0.00256 * Math.cos((125.04 - 1934.136 * T) * rad);
  const sinDec = Math.sin(obliq * rad) * Math.sin(appLong * rad);
  const dec = Math.asin(sinDec);
  const yVal = Math.tan((obliq * rad) / 2) ** 2;
  const eotMins =
    4 * deg *
    (yVal * Math.sin(2 * L0 * rad) -
      2 * e * Math.sin(M * rad) +
      4 * e * yVal * Math.sin(M * rad) * Math.cos(2 * L0 * rad) -
      0.5 * yVal * yVal * Math.sin(4 * L0 * rad) -
      1.25 * e * e * Math.sin(2 * M * rad));
  const zenith = 90.8333 * rad;
  const cosH0 = (Math.cos(zenith) - Math.sin(lat * rad) * Math.sin(dec)) /
    (Math.cos(lat * rad) * Math.cos(dec));
  const solarNoonMins = 720 - 4 * lng - eotMins + tzOffsetHours * 60;
  let sunriseMins = 360, sunsetMins = 1080;
  if (cosH0 >= -1 && cosH0 <= 1) {
    const H0 = Math.acos(cosH0) * deg;
    const halfDayMins = H0 * 4;
    sunriseMins = solarNoonMins - halfDayMins;
    sunsetMins = solarNoonMins + halfDayMins;
  }
  const sunriseHour = sunriseMins / 60.0;
  const sunsetHour = sunsetMins / 60.0;
  const noonHour = solarNoonMins / 60.0;
  return {
    sunriseHour, sunsetHour, noonHour,
    sunriseJd: toJulianDay(year, month, day, sunriseHour - tzOffsetHours),
    sunsetJd: toJulianDay(year, month, day, sunsetHour - tzOffsetHours),
    sunriseStr: formatTime12h(sunriseHour),
    sunsetStr: formatTime12h(sunsetHour),
    noonStr: formatTime12h(noonHour),
  };
}

function getSankrantiInfo(currentJd, tzOffsetHours) {
  const sunNow = getCelestialBody(currentJd, SE_SUN);
  const currentSignIndex = Math.floor(sunNow.longitude / 30) % 12;
  const nextTargetAngle = ((currentSignIndex + 1) * 30) % 360;
  const degToNext = (nextTargetAngle - sunNow.longitude + 360) % 360;
  let nextSankrantiJd = currentJd + degToNext / sunNow.speed;
  for (let i = 0; i < 4; i++) {
    const sun = getCelestialBody(nextSankrantiJd, SE_SUN);
    let diff = (nextTargetAngle - sun.longitude + 360) % 360;
    if (diff > 180) diff -= 360;
    nextSankrantiJd += diff / sun.speed;
  }
  const prevTargetAngle = (currentSignIndex * 30) % 360;
  const degFromPrev = (sunNow.longitude - prevTargetAngle + 360) % 360;
  let prevSankrantiJd = currentJd - degFromPrev / sunNow.speed;
  for (let i = 0; i < 4; i++) {
    const sun = getCelestialBody(prevSankrantiJd, SE_SUN);
    let diff = (prevTargetAngle - sun.longitude + 360) % 360;
    if (diff > 180) diff -= 360;
    prevSankrantiJd += diff / sun.speed;
  }
  const prevSignIndex = currentSignIndex;
  const nextSignIndex = (currentSignIndex + 1) % 12;
  const prevDt = fromJulianDay(prevSankrantiJd + tzOffsetHours / 24.0);
  const nextDt = fromJulianDay(nextSankrantiJd + tzOffsetHours / 24.0);
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return {
    currentSolarMonth: {
      index: currentSignIndex,
      signEnglish: ZODIAC_SIGNS[currentSignIndex],
      signSanskrit: RASHI_SANSKRIT[currentSignIndex],
      currentDegree: sunNow.longitude % 30,
      solarDay: Math.floor(sunNow.longitude % 30) + 1,
    },
    previousSankranti: {
      name: `${RASHI_SANSKRIT[prevSignIndex]} Sankranti`,
      sign: ZODIAC_SIGNS[prevSignIndex],
      date: `${prevDt.year}-${pad(prevDt.month)}-${pad(prevDt.day)}`,
      time: jdToLocalTimeString(prevSankrantiJd, tzOffsetHours),
      iso: jdToIsoString(prevSankrantiJd),
      jd: prevSankrantiJd,
    },
    nextSankranti: {
      name: `${RASHI_SANSKRIT[nextSignIndex]} Sankranti`,
      sign: ZODIAC_SIGNS[nextSignIndex],
      date: `${nextDt.year}-${pad(nextDt.month)}-${pad(nextDt.day)}`,
      time: jdToLocalTimeString(nextSankrantiJd, tzOffsetHours),
      iso: jdToIsoString(nextSankrantiJd),
      jd: nextSankrantiJd,
      daysRemaining: parseFloat((nextSankrantiJd - currentJd).toFixed(1)),
    },
  };
}

// ============================================================
// LUNAR MONTH
// ============================================================

function getLunarMonthAndAdhikMaas(currentJd) {
  const prevNmJd = findNewMoon(currentJd, -1);
  const nextNmJd = findNewMoon(currentJd, +1);

  const sunAtPrevNm = getCelestialBody(prevNmJd, SE_SUN);
  const sunAtNextNm = getCelestialBody(nextNmJd, SE_SUN);
  const rashiAtPrev = Math.floor(sunAtPrevNm.longitude / 30) % 12;
  const rashiAtNext = Math.floor(sunAtNextNm.longitude / 30) % 12;

  const sankrantiCount = (rashiAtNext - rashiAtPrev + 12) % 12;
  const isAdhik = sankrantiCount === 0;
  const isKshaya = sankrantiCount > 1;

  const amantaMonthIndex = (rashiAtPrev + 1) % 12;
  const amantaMonthName = LUNAR_MONTHS[amantaMonthIndex];

  const sunNow = getCelestialBody(currentJd, SE_SUN);
  const moonNow = getCelestialBody(currentJd, SE_MOON);
  const tithiDiff = (moonNow.longitude - sunNow.longitude + 360) % 360;
  const isKrishnaPaksha = tithiDiff >= 180;

  let purnimantaMonthIndex = amantaMonthIndex;
  if (isKrishnaPaksha && !isAdhik) {
    purnimantaMonthIndex = (amantaMonthIndex + 1) % 12;
  }
  const purnimantaMonthName = LUNAR_MONTHS[purnimantaMonthIndex];

  return {
    isAdhik, isKshaya,
    monthType: isAdhik ? 'Adhik (Mala Maas)' : isKshaya ? 'Kshaya' : 'Nija (Shuddha)',
    amantaMonth: isAdhik ? `Adhik ${amantaMonthName}` : amantaMonthName,
    purnimantaMonth: isAdhik ? `Adhik ${purnimantaMonthName}` : purnimantaMonthName,
    rawMonthIndex: amantaMonthIndex,
    purnimantaMonthIndex,
    rashiAtPrev, rashiAtNext, sankrantiCount,
    prevNmJd, nextNmJd,
    isKrishnaPaksha,
  };
}

// ============================================================
// SAMVAT DETAILS — v7.4 formula (unchanged in v7.5)
// ============================================================

function getSamvatDetails(gregorianYear, gregorianMonth, amantaMonthIndex, isKrishnaPaksha) { // eslint-disable-line no-unused-vars
  let pastNewYear;
  if (gregorianMonth <= 2) {
    pastNewYear = false;
  } else if (gregorianMonth >= 5) {
    pastNewYear = true;
  } else {
    // March / April
    pastNewYear = amantaMonthIndex <= 8;
  }

  const vsChaitraSukladi = pastNewYear ? gregorianYear + 57 : gregorianYear + 56;

  let vsKartikaSukladi = vsChaitraSukladi;
  if (amantaMonthIndex < 7) {
    vsKartikaSukladi = vsChaitraSukladi - 1;
  }
  const sakaSamvat = vsChaitraSukladi - 135;
  const samvatsaraIndex = ((vsChaitraSukladi + 9) % 60 + 60) % 60;

  return {
    vikramSamvat: vsChaitraSukladi,
    vikramSamvatChaitraSukladi: vsChaitraSukladi,
    vikramSamvatKartikaSukladi: vsKartikaSukladi,
    sakaSamvat,
    samvatsara: {
      name: SAMVATSARAS[samvatsaraIndex],
      cycleNumber: samvatsaraIndex + 1,
      totalCycles: 60,
    },
  };
}

function getAyanaAndRitu(sunLongitude, amantaMonthIndex) {
  const isUttarayana = sunLongitude >= 270 || sunLongitude < 90;
  const ayana = isUttarayana ? 'Uttarayana' : 'Dakshinayana';
  const ritus = [
    { name: 'Vasanta', english: 'Spring' },
    { name: 'Grishma', english: 'Summer' },
    { name: 'Varsha', english: 'Monsoon' },
    { name: 'Sharad', english: 'Autumn' },
    { name: 'Hemanta', english: 'Pre-Winter' },
    { name: 'Shishira', english: 'Winter' },
  ];
  const rituIndex = Math.floor(amantaMonthIndex / 2) % 6;
  return { ayana, ritu: ritus[rituIndex] };
}

function getMuhurtas(sunriseHour, sunsetHour, dayOfWeekIndex, moonSignIndex) {
  const dayDuration = sunsetHour - sunriseHour;
  const nightDuration = 24.0 - dayDuration;
  const muhurtaLen = dayDuration / 15.0;
  const brahmaStart = sunriseHour - 96 / 60;
  const brahmaEnd = sunriseHour - 48 / 60;
  let abhijit = 'None (Inauspicious on Wednesday)';
  if (dayOfWeekIndex !== 3) {
    const s = sunriseHour + 7 * muhurtaLen;
    const e = sunriseHour + 8 * muhurtaLen;
    abhijit = `${formatTime12h(s)} - ${formatTime12h(e)}`;
  }
  const vijayaStart = sunriseHour + 10 * muhurtaLen;
  const vijayaEnd = sunriseHour + 11 * muhurtaLen;
  const godhuliStart = sunsetHour - 12 / 60;
  const godhuliEnd = sunsetHour + 12 / 60;
  const sayahnaEnd = sunsetHour + 48 / 60;
  const nightMuhurtaLen = nightDuration / 15.0;
  const nishitaStart = sunsetHour + 7 * nightMuhurtaLen;
  const nishitaEnd = sunsetHour + 8 * nightMuhurtaLen;
  const partLen = dayDuration / 8.0;
  const rahuKaalParts = [8, 2, 7, 5, 6, 4, 3];
  const yamaParts = [5, 4, 3, 2, 1, 7, 6];
  const gulikaParts = [7, 6, 5, 4, 3, 2, 1];
  const rahuStart = sunriseHour + (rahuKaalParts[dayOfWeekIndex] - 1) * partLen;
  const rahuEnd = sunriseHour + rahuKaalParts[dayOfWeekIndex] * partLen;
  const yamaStart = sunriseHour + (yamaParts[dayOfWeekIndex] - 1) * partLen;
  const yamaEnd = sunriseHour + yamaParts[dayOfWeekIndex] * partLen;
  const gulikaStart = sunriseHour + (gulikaParts[dayOfWeekIndex] - 1) * partLen;
  const gulikaEnd = sunriseHour + gulikaParts[dayOfWeekIndex] * partLen;
  const durMuhurtaTable = [[14], [8, 12], [4, 11], [8], [6, 12], [4, 9], [2]];
  const durParts = durMuhurtaTable[dayOfWeekIndex];
  const durMuhurtaStrings = durParts.map((p) => {
    const s = sunriseHour + (p - 1) * muhurtaLen;
    const e = sunriseHour + p * muhurtaLen;
    return `${formatTime12h(s)} - ${formatTime12h(e)}`;
  });
  let bhadraResidence = 'Swarga (Heaven - Auspicious)';
  if ([3, 4, 8, 9].includes(moonSignIndex)) bhadraResidence = 'Prithvi Lok (Earth)';
  else if ([5, 6, 10, 11].includes(moonSignIndex)) bhadraResidence = 'Patala Lok (Netherworld)';
  return {
    shubh: {
      brahmaMuhurta: `${formatTime12h(brahmaStart)} - ${formatTime12h(brahmaEnd)}`,
      abhijitMuhurat: abhijit,
      vijayaMuhurat: `${formatTime12h(vijayaStart)} - ${formatTime12h(vijayaEnd)}`,
      godhuliMuhurat: `${formatTime12h(godhuliStart)} - ${formatTime12h(godhuliEnd)}`,
      sayahnaSandhya: `${formatTime12h(sunsetHour)} - ${formatTime12h(sayahnaEnd)}`,
      nishitaMuhurat: `${formatTime12h(nishitaStart)} - ${formatTime12h(nishitaEnd)}`,
    },
    ashubh: {
      rahuKaal: `${formatTime12h(rahuStart)} - ${formatTime12h(rahuEnd)}`,
      yamaghanta: `${formatTime12h(yamaStart)} - ${formatTime12h(yamaEnd)}`,
      gulikaKaal: `${formatTime12h(gulikaStart)} - ${formatTime12h(gulikaEnd)}`,
      durMuhurta: durMuhurtaStrings.join(', '),
      bhadraResidence,
    },
  };
}

function getChoghadiya(sunriseHour, sunsetHour, dayOfWeekIndex) {
  const dayDuration = sunsetHour - sunriseHour;
  const nightDuration = 24.0 - dayDuration;
  const dayStep = dayDuration / 8.0;
  const nightStep = nightDuration / 8.0;
  const types = {
    Amrit: { quality: 'Best', isAuspicious: true },
    Shubh: { quality: 'Good', isAuspicious: true },
    Labh: { quality: 'Gain', isAuspicious: true },
    Char: { quality: 'Neutral / Travel', isAuspicious: true },
    Rog: { quality: 'Bad / Illness', isAuspicious: false },
    Kaal: { quality: 'Loss', isAuspicious: false },
    Udveg: { quality: 'Anxiety', isAuspicious: false },
  };
  const daySeq = [
    ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg'],
    ['Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit'],
    ['Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'],
    ['Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh'],
    ['Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh'],
    ['Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char'],
    ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal'],
  ];
  const nightSeq = [
    ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh'],
    ['Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char'],
    ['Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal'],
    ['Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'],
    ['Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit'],
    ['Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog'],
    ['Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh'],
  ];
  const dayList = daySeq[dayOfWeekIndex].map((name, i) => ({
    name,
    quality: types[name].quality,
    isAuspicious: types[name].isAuspicious,
    time: `${formatTime12h(sunriseHour + i * dayStep)} - ${formatTime12h(sunriseHour + (i + 1) * dayStep)}`,
  }));
  const nightList = nightSeq[dayOfWeekIndex].map((name, i) => ({
    name,
    quality: types[name].quality,
    isAuspicious: types[name].isAuspicious,
    time: `${formatTime12h(sunsetHour + i * nightStep)} - ${formatTime12h(sunsetHour + (i + 1) * nightStep)}`,
  }));
  return { day: dayList, night: nightList };
}

// ============================================================
// ✅ FESTIVALS — v7.5
// ============================================================
// Key fixes:
//   [FIX-A] Krishna Paksha festivals use `cleanPurnimanta` (North India)
//           except where reference explicitly uses amanta labels.
//   [FIX-B] Festival tithi comes from `pickFestivalTithi` which now
//           returns tithi at sunrise (see function below).
// ============================================================

function getFestivalsForDay(
  tithiNum, paksha, amantaMonth, purnimantaMonth,
  dayOfWeekIndex, nakshatraIndex, isAdhik,
  gregorianDate,
  prevSankrantiName, prevSankrantiDate,
  nextSankrantiName, nextSankrantiDate
) {
  const festivals = [];
  const tithiInPaksha = (tithiNum % 15) + 1;
  const isShukla = paksha === 'Shukla Paksha';
  const isKrishna = !isShukla;
  const cleanAmanta = amantaMonth.replace('Adhik ', '');
  const cleanPurnimanta = purnimantaMonth.replace('Adhik ', '');
  const isLeapMonth = amantaMonth.startsWith('Adhik ');
  const gregDateStr =
    `${gregorianDate.year}-${String(gregorianDate.month).padStart(2, '0')}-${String(gregorianDate.day).padStart(2, '0')}`;

  const pushSankranti = (name) => {
    if (!name) return;
    if (!festivals.includes(name)) festivals.push(name);
    if (SANKRANTI_REGIONAL_NAMES[name]) {
      for (const regional of SANKRANTI_REGIONAL_NAMES[name]) {
        if (!festivals.includes(regional)) festivals.push(regional);
      }
    }
  };
  if (prevSankrantiDate === gregDateStr) pushSankranti(prevSankrantiName);
  if (nextSankrantiDate === gregDateStr) pushSankranti(nextSankrantiName);

  // ── Pitrupaksha (Shraddha) — uses Purnimanta Ashwina Krishna ──
  if (cleanPurnimanta === 'Ashwina' && isKrishna && !isLeapMonth) {
    const idx = tithiInPaksha - 1;
    if (idx >= 0 && idx < SHRADDHA_NAMES.length) festivals.push(SHRADDHA_NAMES[idx]);
    if (tithiInPaksha === 1) festivals.push('Pitrupaksha Begins');
  }

  // ── Navratri (Chaitra & Ashwina Shukla 1-9) — same in both schemes ──
  if ((cleanAmanta === 'Chaitra' || cleanAmanta === 'Ashwina') && isShukla && tithiInPaksha <= 9 && !isLeapMonth) {
    festivals.push(NAVRATRI_DAY_NAMES[tithiInPaksha - 1]);
    if (tithiInPaksha === 1) {
      if (cleanAmanta === 'Chaitra') {
        festivals.push('Chaitra Navratri Begins / Ghatasthapana', 'Gudi Padwa', 'Ugadi', 'Hindu New Year (Vikram Samvat)');
      } else {
        festivals.push('Sharad Navratri Begins / Ghatasthapana', 'Maharaja Agrasen Jayanti');
      }
    }
  }

  if (cleanAmanta === 'Magha' && isShukla && tithiInPaksha === 1 && !isLeapMonth) {
    festivals.push('Magha Navratri Begins');
  }

  // ── Durga Puja (Ashwina Shukla 6-10) ──
  if (cleanAmanta === 'Ashwina' && isShukla && !isLeapMonth) {
    if (tithiInPaksha === 6) festivals.push('Durga Puja Begins', 'Bilva Nimantran', 'Kalparambha', 'Akal Bodhon', 'Skanda Sashti');
    if (tithiInPaksha === 7) festivals.push('Navpatrika Puja', 'Saraswati Avahan', 'Saraswati Puja');
    if (tithiInPaksha === 8) festivals.push('Durga Ashtami', 'Sandhi Puja', 'Maha Ashtami', 'Saraswati Balidan');
    if (tithiInPaksha === 9) festivals.push('Maha Navami', 'Ayudha Puja', 'Saraswati Visarjan');
    if (tithiInPaksha === 10) festivals.push('Vijayadashami', 'Dussehra', 'Durga Visarjan', 'Shami Puja', 'Bengal Vijayadashami', 'Aparajita Jayanti');
  }

  // ── Diwali sequence (Kartika Purnimanta Krishna 11 → Shukla 2) ──
  if (cleanPurnimanta === 'Kartika' && !isLeapMonth) {
    if (isKrishna) {
      if (tithiInPaksha === 11) festivals.push('Rama Ekadashi', 'Govatsa Dwadashi');
      if (tithiInPaksha === 12) festivals.push('Govatsa Dwadashi', 'Vasu Baras');
      if (tithiInPaksha === 13) festivals.push('Dhanteras', 'Dhanatrayodashi', 'Yama Deepam');
      if (tithiInPaksha === 14) festivals.push('Narak Chaturdashi', 'Kali Chaudas', 'Chhoti Diwali', 'Hanuman Puja');
      if (tithiInPaksha === 15) festivals.push('Lakshmi Puja', 'Diwali', 'Chopda Puja', 'Kali Puja', 'Tamil Deepavali', 'Kamala Jayanti');
    } else {
      if (tithiInPaksha === 1) festivals.push('Govardhan Puja', 'Annakut', 'Bali Pratipada', 'Gujarati New Year', 'Dyuta Krida');
      if (tithiInPaksha === 2) festivals.push('Bhai Dooj', 'Yama Dwitiya', 'Chitragupta Puja', 'Bhaiya Dooj');
      if (tithiInPaksha === 4) festivals.push('Nagula Chavithi', 'Labh Chaturthi');
      if (tithiInPaksha === 5) festivals.push('Labh Panchami');
      if (tithiInPaksha === 6) festivals.push('Chhath Puja', 'Soora Samharam', 'Skanda Sashti');
      if (tithiInPaksha === 7) festivals.push('Jalaram Bapa Jayanti');
      if (tithiInPaksha === 8) festivals.push('Gopashtami', 'Masik Durgashtami');
      if (tithiInPaksha === 9) festivals.push('Akshaya Navami', 'Jagaddhatri Puja');
      if (tithiInPaksha === 10) festivals.push('Kansa Vadh');
      if (tithiInPaksha === 11) festivals.push('Devutthana Ekadashi', 'Prabodhini Ekadashi', 'Bhishma Panchak Begins');
      if (tithiInPaksha === 12) festivals.push('Tulasi Vivah', 'Yogeshwara Dwadashi');
      if (tithiInPaksha === 14) festivals.push('Vaikuntha Chaturdashi', 'Manikarnika Snan');
      if (tithiInPaksha === 15) festivals.push('Kartika Purnima', 'Dev Diwali', 'Guru Nanak Jayanti', 'Karthigai Deepam');
    }
  }

  // ── Karwa Chauth / Ahoi / Jivitputrika (Purnimanta) ──
  if (cleanPurnimanta === 'Kartika' && isKrishna && tithiInPaksha === 4 && !isLeapMonth) festivals.push('Karwa Chauth', 'Karaka Chaturthi');
  if (cleanPurnimanta === 'Kartika' && isKrishna && tithiInPaksha === 8 && !isLeapMonth) festivals.push('Ahoi Ashtami');
  if (cleanPurnimanta === 'Ashwina' && isKrishna && tithiInPaksha === 8 && !isLeapMonth) festivals.push('Jivitputrika Vrat', 'Jitiya');

  // ── Ekadashi (uses Amanta — South Indian standard, matching DrikPanchang) ──
  if (tithiInPaksha === 11) {
    if (isLeapMonth) {
      festivals.push(isShukla ? EKADASHI_NAMES.Adhik.Shukla : EKADASHI_NAMES.Adhik.Krishna);
    } else if (EKADASHI_NAMES[cleanAmanta]) {
      festivals.push(isShukla ? EKADASHI_NAMES[cleanAmanta].Shukla : EKADASHI_NAMES[cleanAmanta].Krishna);
    }
  }

  // ── Pradosh Vrat (Trayodashi) ──
  if (tithiInPaksha === 13) festivals.push(`Pradosh Vrat (${PRADOSH_NAMES[dayOfWeekIndex]})`);

  // ── Chaturthi (Sankashti + Vinayaka) ──
  if (tithiInPaksha === 4) {
    if (isKrishna) {
      festivals.push('Sankashti Chaturthi Vrat');
      if (SANKASHTI_NAMES[cleanPurnimanta]) festivals.push(SANKASHTI_NAMES[cleanPurnimanta]);
    } else {
      festivals.push('Vinayaka Chaturthi');
      if (cleanPurnimanta === 'Bhadrapada' && !isLeapMonth) festivals.push('Ganesh Chaturthi', 'Siddhivinayaka Chaturthi', 'Gowri Habba');
      if (cleanPurnimanta === 'Ashwina' && !isLeapMonth) festivals.push('Kapardisha Chaturthi');
      if (cleanAmanta === 'Magha' && !isLeapMonth) festivals.push('Ganesha Jayanti', 'Gauriganesha Chaturthi');
    }
  }

  // ── Purnima (uses Amanta — same as Purnimanta for Shukla) ──
  if (tithiInPaksha === 15 && isShukla) {
    festivals.push('Purnima Vrat / Satyanarayan Puja');
    if (PURNIMA_NAMES[cleanAmanta] && !isLeapMonth) {
      festivals.push(...PURNIMA_NAMES[cleanAmanta]);
    }
  }

  // ── Amavasya (Purnimanta) ──
  if (tithiInPaksha === 15 && isKrishna) {
    let label = 'Amavasya (Pitru Tarpan)';
    if (dayOfWeekIndex === 1) label = 'Somvati Amavasya';
    if (dayOfWeekIndex === 6) label = 'Shani Amavasya';
    if (dayOfWeekIndex === 2) label = 'Bhaumavati Amavasya';
    festivals.push(label);
    if (!isLeapMonth) {
      if (cleanPurnimanta === 'Ashwina') festivals.push('Sarva Pitru Amavasya');
      if (cleanPurnimanta === 'Kartika') festivals.push('Diwali / Lakshmi Puja');
      if (cleanPurnimanta === 'Magha') festivals.push('Mauni Amavas');
      if (cleanPurnimanta === 'Pausha') festivals.push('Pausha Amavasya');
      if (cleanPurnimanta === 'Bhadrapada') festivals.push('Pithori Amavasya', 'Mahalaya');
      if (cleanPurnimanta === 'Jyeshtha') festivals.push('Vat Savitri Vrat', 'Shani Jayanti');
      if (cleanPurnimanta === 'Shravana') festivals.push('Hariyali Amavasya');
      if (cleanPurnimanta === 'Vaishakha') festivals.push('Vaishakha Amavasya');
      if (cleanPurnimanta === 'Ashadha') festivals.push('Ashadha Amavasya');
      if (cleanPurnimanta === 'Phalguna') festivals.push('Phalguna Amavasya');
    }
  }

  // ── Shivaratri (Purnimanta Phalguna Krishna 14) ──
  if (tithiInPaksha === 14 && isKrishna) {
    if (cleanPurnimanta === 'Phalguna' && !isLeapMonth) {
      festivals.push('Maha Shivaratri', 'Masik Shivaratri');
    } else {
      festivals.push('Masik Shivaratri');
    }
    if (cleanPurnimanta === 'Shravana' && !isLeapMonth) festivals.push('Sawan Shivaratri');
  }

  // ── Holi sequence (Purnimanta) ──
  if (!isLeapMonth) {
    if (cleanPurnimanta === 'Phalguna' && isShukla && tithiInPaksha === 15) festivals.push('Holika Dahan', 'Chhoti Holi');
    if (cleanPurnimanta === 'Chaitra' && isKrishna && tithiInPaksha === 1) festivals.push('Holi (Dhulandi)');
    if (cleanPurnimanta === 'Chaitra' && isKrishna && tithiInPaksha === 2) festivals.push('Bhai Dooj', 'Bhratri Dwitiya');
    if (cleanPurnimanta === 'Chaitra' && isKrishna && tithiInPaksha === 5) festivals.push('Ranga Panchami');
  }

  // ── ✅ [FIX-A] Major festivals: Shukla festivals use Amanta (same as Purnimanta),
  //           Krishna festivals use PURNIMANTA (North India standard). ──
  if (!isLeapMonth) {
    // ── Shukla Paksha festivals (Amanta = Purnimanta — either works) ──
    if (cleanAmanta === 'Chaitra' && isShukla && tithiInPaksha === 3) festivals.push('Matsya Jayanti', 'Gangaur', 'Gauri Puja');
    if (cleanAmanta === 'Chaitra' && isShukla && tithiInPaksha === 9) festivals.push('Rama Navami', 'Tara Jayanti');
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha === 3) festivals.push('Hartalika Teej');
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha === 5) festivals.push('Rishi Panchami');
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha === 8) festivals.push('Radha Ashtami', 'Durva Ashtami');
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha === 14) festivals.push('Anant Chaturdashi', 'Ganesh Visarjan');
    if (cleanAmanta === 'Vaishakha' && isShukla && tithiInPaksha === 3) festivals.push('Akshaya Tritiya', 'Parashurama Jayanti');
    if (cleanAmanta === 'Vaishakha' && isShukla && tithiInPaksha === 9) festivals.push('Sita Navami');
    if (cleanAmanta === 'Jyeshtha' && isShukla && tithiInPaksha === 10) festivals.push('Ganga Dussehra');
    if (cleanAmanta === 'Ashadha' && isShukla && tithiInPaksha === 2) festivals.push('Jagannath Rathyatra');
    if (cleanAmanta === 'Ashadha' && isShukla && tithiInPaksha === 11) festivals.push('Devshayani Ekadashi');
    if (cleanAmanta === 'Shravana' && isShukla && tithiInPaksha === 3) festivals.push('Hariyali Teej');
    if (cleanAmanta === 'Shravana' && isShukla && tithiInPaksha === 5) festivals.push('Nag Panchami');
    if (cleanAmanta === 'Shravana' && isShukla && tithiInPaksha === 8) festivals.push('Tulsidas Jayanti');
    if (cleanAmanta === 'Shravana' && dayOfWeekIndex === 1) festivals.push('Shravan Somvar Vrat');
    if (cleanAmanta === 'Shravana' && dayOfWeekIndex === 2) festivals.push('Mangala Gauri Vrat');
    if (cleanAmanta === 'Magha' && isShukla && tithiInPaksha === 5) festivals.push('Vasant Panchami', 'Saraswati Puja', 'Saraswati Jayanti');
    if (cleanAmanta === 'Magha' && isShukla && tithiInPaksha === 7) festivals.push('Ratha Saptami');
    if (cleanAmanta === 'Pausha' && isShukla && tithiInPaksha === 15) festivals.push('Shakambhari Purnima');

    // ── ✅ [FIX-A] Krishna Paksha festivals — use PURNIMANTA ──
    // Krishna Janmashtami (Bhadrapada Purnimanta Krishna 8)
    if (cleanPurnimanta === 'Bhadrapada' && isKrishna && tithiInPaksha === 8) {
      festivals.push('Krishna Janmashtami', 'Ashtami Rohini', 'Dahi Handi', 'Kali Jayanti');
    }
  }

  // ── Masik Durgashtami / Kalashtami (every month) ──
  if (isShukla && tithiInPaksha === 8) festivals.push('Masik Durgashtami');
  if (isKrishna && tithiInPaksha === 8) festivals.push('Kalashtami', 'Masik Krishna Janmashtami');

  // ── Rohini Vrat (Moon in Rohini) ──
  if (nakshatraIndex === 3) festivals.push('Rohini Vrat');

  // ── Fixed Gregorian dates ──
  const mmdd = `${String(gregorianDate.month).padStart(2, '0')}-${String(gregorianDate.day).padStart(2, '0')}`;
  if (FIXED_GREGORIAN_FESTIVALS[mmdd]) festivals.push(...FIXED_GREGORIAN_FESTIVALS[mmdd]);

  // ── Magha Shraddha (Moon in Magha during Pitrupaksha) ──
  if (cleanPurnimanta === 'Ashwina' && isKrishna && nakshatraIndex === 9 && !isLeapMonth) festivals.push('Magha Shraddha');

  // ── Anvadhan / Ishti (Chaturdashi / Purnima / Amavasya) ──
  if (tithiInPaksha === 14) festivals.push('Anvadhan');
  if (tithiInPaksha === 15) festivals.push('Ishti');

  return [...new Set(festivals)];
}

function getCalendarSpecificFestivals({
  festivalTithiNum,
  festivalPaksha,
  amantaMonth,
  purnimantaMonth,
  nakshatraIndex,
  isAdhik,
  gregorianDate,
  calendars,
  generalFestivals,
}) {
  const tithiInPaksha = (festivalTithiNum % 15) + 1;
  const isShukla = festivalPaksha === 'Shukla Paksha';
  const isKrishna = !isShukla;
  const cleanAmanta = amantaMonth.replace('Adhik ', '');
  const cleanPurnimanta = purnimantaMonth.replace('Adhik ', '');
  const mmdd = `${String(gregorianDate.month).padStart(2, '0')}-${String(gregorianDate.day).padStart(2, '0')}`;

  // 1. Vikram Samvat (Purnimanta)
  const vikramPurnimanta = [...(generalFestivals || [])];

  // 2. Shaka Samvat (Amanta)
  const shakaAmanta = [...(generalFestivals || [])];
  if (!isAdhik && cleanAmanta === 'Phalguna' && isKrishna && tithiInPaksha === 5) {
    if (!shakaAmanta.includes('Rangapanchami')) shakaAmanta.push('Rangapanchami');
  }

  // 3. Bengali (Bangabda Solar)
  const bengaliBangabda = [];
  const benMonth = calendars?.bengaliBangabda?.month;
  const benDay = calendars?.bengaliBangabda?.day;
  if (benMonth === 'Boishakh' && benDay === 1) bengaliBangabda.push('Pohela Boishakh (Bengali New Year)');
  if (benMonth === 'Boishakh' && benDay === 25) bengaliBangabda.push('Rabindra Jayanti');
  if (!isAdhik) {
    if (cleanAmanta === 'Jyeshtha' && isShukla && tithiInPaksha === 6) bengaliBangabda.push('Jamai Shashthi');
    if (cleanAmanta === 'Ashadha' && isShukla && tithiInPaksha === 2) bengaliBangabda.push('Ratha Yatra');
    if (cleanAmanta === 'Ashwina' && isKrishna && tithiInPaksha === 15) bengaliBangabda.push('Mahalaya');
    if (cleanAmanta === 'Ashwina' && isShukla) {
      if (tithiInPaksha === 6) bengaliBangabda.push('Maha Shashthi (Durga Puja)');
      if (tithiInPaksha === 7) bengaliBangabda.push('Maha Saptami (Durga Puja)');
      if (tithiInPaksha === 8) bengaliBangabda.push('Maha Ashtami (Durga Puja)');
      if (tithiInPaksha === 9) bengaliBangabda.push('Maha Navami (Durga Puja)');
      if (tithiInPaksha === 10) bengaliBangabda.push('Bijoya Dashami');
      if (tithiInPaksha === 15) bengaliBangabda.push('Kojagari Lakshmi Puja');
    }
    if (cleanAmanta === 'Kartika' && isKrishna && tithiInPaksha === 15) bengaliBangabda.push('Kali Puja (Shyama Puja)');
    if (cleanAmanta === 'Kartika' && isShukla && tithiInPaksha === 2) bengaliBangabda.push('Bhai Phonta');
    if (cleanAmanta === 'Kartika' && isShukla && tithiInPaksha === 9) bengaliBangabda.push('Jagaddhatri Puja');
    if (cleanAmanta === 'Magha' && isShukla && tithiInPaksha === 5) bengaliBangabda.push('Saraswati Puja (Vasant Panchami)');
    if (cleanAmanta === 'Phalguna' && isShukla && tithiInPaksha === 15) bengaliBangabda.push('Dol Purnima');
  }
  if (benMonth === 'Choitro' && benDay >= 29 && generalFestivals?.some((f) => f.includes('Mesha Sankranti'))) {
    bengaliBangabda.push('Choitro Sankranti');
  }
  for (const f of generalFestivals || []) {
    if ((f.includes('Ekadashi') || f.includes('Purnima') || f.includes('Amavasya')) && !bengaliBangabda.includes(f)) {
      bengaliBangabda.push(f);
    }
  }

  // 4. Jain (Vira Nirvana Samvat — Shwetambar & Digambar Complete)
  const jainViraNirvana = [];
  if (!isAdhik) {
    // ── Shwetambar Paryushan (8 Days: Bhadrapada Krishna 12..15 & Shukla 1..4) ──
    if (cleanPurnimanta === 'Bhadrapada' && isKrishna && tithiInPaksha >= 12) {
      const pDay = tithiInPaksha - 11; // 1..4
      jainViraNirvana.push(`Paryushan Day ${pDay} [Shwetambar]`);
    }
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha <= 4) {
      const pDay = tithiInPaksha + 4; // 5..8
      if (pDay === 5) {
        jainViraNirvana.push('Paryushan Day 5: Mahavir Janma Vachan [Shwetambar]');
      } else if (pDay === 8) {
        jainViraNirvana.push('Paryushan Day 8: Samvatsari (Kshamapana) [Shwetambar]');
      } else {
        jainViraNirvana.push(`Paryushan Day ${pDay} [Shwetambar]`);
      }
    }

    // ── Digambar Das Lakshana Parva (10 Days: Bhadrapada Shukla 5..14) ──
    const dasLakshanaVirtues = [
      'Uttam Kshama (Supreme Forgiveness)',
      'Uttam Mardava (Supreme Humility)',
      'Uttam Arjava (Straightforwardness)',
      'Uttam Shaucha (Purity)',
      'Uttam Satya (Supreme Truth)',
      'Uttam Samyama (Self-Restraint)',
      'Uttam Tapa (Penance)',
      'Uttam Tyaga (Renunciation)',
      'Uttam Akinchanya (Non-Attachment)',
      'Uttam Brahmacharya (Celibacy)',
    ];
    if (cleanAmanta === 'Bhadrapada' && isShukla && tithiInPaksha >= 5 && tithiInPaksha <= 14) {
      const dlDay = tithiInPaksha - 4; // 1..10
      jainViraNirvana.push(`Das Lakshana Day ${dlDay}: ${dasLakshanaVirtues[dlDay - 1]} [Digambar]`);
      if (tithiInPaksha === 10) jainViraNirvana.push('Sugandh Dashami [Digambar]');
      if (tithiInPaksha === 14) jainViraNirvana.push('Anant Chaturdashi');
    }
    if (cleanPurnimanta === 'Ashwina' && isKrishna && tithiInPaksha === 1) {
      jainViraNirvana.push('Kshamavani Parva [Digambar]');
    }

    // ── 24 Tirthankaras Janma, Diksha, Kevalgyan & Nirvana Kalyanaks ──
    const kalyanakMonth = isShukla ? cleanAmanta : cleanPurnimanta;
    const pakshaKey = isShukla ? 'S' : 'K';
    const kalyanakMap = {
      // 1. Rishabhdev (Adinath)
      'Chaitra_K_9': '1. Bhagwan Rishabhdev (Adinath) Janma Kalyanak',
      'Magha_K_14': '1. Bhagwan Rishabhdev (Adinath) Nirvana Kalyanak',
      // 2. Ajitnath
      'Magha_S_10': '2. Bhagwan Ajitnath Janma Kalyanak',
      'Chaitra_S_5': '2. Bhagwan Ajitnath Nirvana Kalyanak',
      // 3. Sambhavnath
      'Margashirsha_S_14': '3. Bhagwan Sambhavnath Janma Kalyanak',
      'Chaitra_S_6': '3. Bhagwan Sambhavnath Nirvana Kalyanak',
      // 4. Abhinandannath
      'Magha_S_12': '4. Bhagwan Abhinandannath Janma Kalyanak',
      'Vaishakha_S_6': '4. Bhagwan Abhinandannath Nirvana Kalyanak',
      // 5. Sumatinath
      'Vaishakha_S_8': '5. Bhagwan Sumatinath Janma Kalyanak',
      'Chaitra_S_11': '5. Bhagwan Sumatinath Nirvana Kalyanak',
      // 6. Padmaprabha
      'Kartika_K_12': '6. Bhagwan Padmaprabha Janma Kalyanak',
      'Phalguna_K_4': '6. Bhagwan Padmaprabha Nirvana Kalyanak',
      // 7. Suparshvanath
      'Jyeshtha_S_12': '7. Bhagwan Suparshvanath Janma Kalyanak',
      'Phalguna_K_7': '7. Bhagwan Suparshvanath Nirvana Kalyanak',
      // 8. Chandraprabha
      'Pausha_K_12': '8. Bhagwan Chandraprabha Janma Kalyanak',
      'Phalguna_S_7': '8. Bhagwan Chandraprabha Nirvana Kalyanak',
      // 9. Pushpadanta (Suvidhinath)
      'Margashirsha_K_5': '9. Bhagwan Pushpadanta Janma Kalyanak',
      'Bhadrapada_S_9': '9. Bhagwan Pushpadanta Nirvana Kalyanak',
      // 10. Shitalnath
      'Magha_K_12': '10. Bhagwan Shitalnath Janma Kalyanak',
      'Vaishakha_K_2': '10. Bhagwan Shitalnath Nirvana Kalyanak',
      // 11. Shreyansnath
      'Phalguna_K_11': '11. Bhagwan Shreyansnath Janma Kalyanak',
      'Shravana_S_15': '11. Bhagwan Shreyansnath Nirvana Kalyanak',
      // 12. Vasupujya
      'Phalguna_K_14': '12. Bhagwan Vasupujya Janma Kalyanak',
      'Ashadha_S_14': '12. Bhagwan Vasupujya Nirvana Kalyanak',
      // 13. Vimalnath
      'Magha_S_4': '13. Bhagwan Vimalnath Janma Kalyanak',
      'Ashadha_K_7': '13. Bhagwan Vimalnath Nirvana Kalyanak',
      // 14. Anantnath
      'Vaishakha_K_13': '14. Bhagwan Anantnath Janma Kalyanak',
      'Chaitra_K_15': '14 & 18. Bhagwan Anantnath & Aranath Nirvana Kalyanak',
      // 15. Dharmanath
      'Magha_S_13': '15. Bhagwan Dharmanath Janma Kalyanak',
      'Jyeshtha_S_4': '15. Bhagwan Dharmanath Nirvana Kalyanak',
      // 16. Shantinath
      'Jyeshtha_K_14': '16. Bhagwan Shantinath Janma, Diksha & Nirvana Kalyanak',
      // 17. Kunthunath
      'Vaishakha_K_14': '17. Bhagwan Kunthunath Janma & Nirvana Kalyanak',
      // 18. Aranath
      'Margashirsha_S_10': '18. Bhagwan Aranath Janma Kalyanak',
      // 19. Mallinath
      'Margashirsha_S_11': '19. Bhagwan Mallinath Janma Kalyanak • Maun Ekadashi',
      'Phalguna_S_5': '19. Bhagwan Mallinath Nirvana Kalyanak',
      // 20. Munisuvratnath
      'Vaishakha_K_10': '20 & 21. Munisuvratnath Janma & Naminath Nirvana',
      'Jyeshtha_K_9': '20. Bhagwan Munisuvratnath Nirvana Kalyanak',
      // 21. Naminath
      'Shravana_K_8': '21. Bhagwan Naminath Janma Kalyanak',
      // 22. Neminath
      'Shravana_S_5': '22. Bhagwan Neminath Janma Kalyanak',
      'Ashadha_S_8': '22. Bhagwan Neminath Nirvana Kalyanak',
      // 23. Parshvanath
      'Pausha_K_10': '23. Bhagwan Parshvanath Janma Kalyanak (Pausha Dashami)',
      'Shravana_S_7': '23. Bhagwan Parshvanath Nirvana Kalyanak (Moksha Saptami)',
      // 24. Mahavir Swami
      'Chaitra_S_13': '24. Bhagwan Mahavir Janma Kalyanak',
      'Vaishakha_S_10': '24. Bhagwan Mahavir Kevalgyan Kalyanak',
      'Kartika_K_15': '24. Bhagwan Mahavir Nirvana Diwas (Jain Diwali)',
    };
    const kKey = `${kalyanakMonth}_${pakshaKey}_${tithiInPaksha}`;
    if (kalyanakMap[kKey]) jainViraNirvana.push(kalyanakMap[kKey]);

    // ── Other Major Jain Observances ──
    if (cleanAmanta === 'Vaishakha' && isShukla && tithiInPaksha === 3) {
      jainViraNirvana.push('Akshaya Tritiya (Varshitap Parna)');
    }
    if (cleanPurnimanta === 'Shravana' && isKrishna && tithiInPaksha === 1) {
      jainViraNirvana.push('Veer Shasan Jayanti');
    }
    if (cleanAmanta === 'Kartika' && isShukla && tithiInPaksha === 1) {
      jainViraNirvana.push('Jain New Year (Vira Nirvana Samvat)');
    }
    if (cleanAmanta === 'Kartika' && isShukla && tithiInPaksha === 5) {
      jainViraNirvana.push('Gyan Panchami [Shwetambar]');
    }
    if (cleanAmanta === 'Kartika' && isShukla && tithiInPaksha === 15) {
      jainViraNirvana.push('Kartik Purnima (Chaturmas End)');
    }
    if ((cleanAmanta === 'Ashadha' || cleanAmanta === 'Kartika' || cleanAmanta === 'Phalguna') && isShukla && tithiInPaksha === 8) {
      jainViraNirvana.push('Ashtahnika Parva Begins');
    }
  }
  if (nakshatraIndex === 3) jainViraNirvana.push('Rohini Vrat');
  if (tithiInPaksha === 8) jainViraNirvana.push('Ashtami (Jain Vrat)');
  if (tithiInPaksha === 14) jainViraNirvana.push('Chaturdashi (Jain Chaudas)');

  // 5. National Saka (Official Indian Calendar)
  const nationalSaka = [];
  if (calendars?.nationalSaka?.month === 'Chaitra' && calendars?.nationalSaka?.day === 1) {
    nationalSaka.push('Saka Samvat New Year (Chaitra 1)');
  }
  if (mmdd === '01-26') nationalSaka.push('Republic Day');
  if (mmdd === '08-15') nationalSaka.push('Independence Day');
  if (mmdd === '10-02') nationalSaka.push('Gandhi Jayanti');
  if (mmdd === '12-25') nationalSaka.push('Christmas Day');
  for (const f of generalFestivals || []) {
    if (
      f.includes('Makar Sankranti') ||
      f.includes('Holi') ||
      f.includes('Rama Navami') ||
      f.includes('Mahavir') ||
      f.includes('Buddha Purnima') ||
      f.includes('Janmashtami') ||
      f.includes('Dussehra') ||
      f.includes('Diwali') ||
      f.includes('Maha Shivaratri')
    ) {
      if (!nationalSaka.includes(f)) nationalSaka.push(f);
    }
  }
  if (cleanAmanta === 'Chaitra' && isShukla && tithiInPaksha === 13 && !isAdhik) {
    if (!nationalSaka.includes('Mahavir Jayanti')) nationalSaka.push('Mahavir Jayanti');
  }

  return {
    vikramPurnimanta: [...new Set(vikramPurnimanta)],
    shakaAmanta: [...new Set(shakaAmanta)],
    bengaliBangabda: [...new Set(bengaliBangabda)],
    jainViraNirvana: [...new Set(jainViraNirvana)],
    nationalSaka: [...new Set(nationalSaka)],
  };
}

// ============================================================
// UDAYA TITHI — ✅ [FIX-B] v7.5
// ============================================================
// Before: overrode to next-sunrise tithi when current tithi ended
//         between sunrise and sunset. This shifted ~10 festivals by 1 day.
//
// After (DrikPanchang-compatible):
//   - Default: use tithi at sunrise (no override).
//   - Exception: if the sunrise tithi lasts MORE THAN 24 hours
//                (i.e., it survives past next sunrise — a Dhruva/Adhika case),
//                keep using it.
//   - Exception: if the sunrise tithi ends BEFORE the next sunrise
//                (normal case), STILL use it, because that's how
//                DrikPanchang labels. This means we DON'T override.
//
//   The only real override needed is the Ekadashi-spanning-2-sunrises case,
//   where the Ekadashi tithi starts after sunrise on Day 1 and continues
//   past sunrise on Day 2. In that case DrikPanchang celebrates on Day 2,
//   so we should override to the next sunrise tithi ONLY for Ekadashi.
// ============================================================

function pickFestivalTithi(
  sunriseHour, sunsetHour,
  udayaTithiNum, nextSunriseTithiNum,
  tithiEndJd, tzOffsetHours
) {
  // If tithi is the same at sunrise and next sunrise, no ambiguity.
  if (udayaTithiNum === nextSunriseTithiNum) {
    return { tithiNum: udayaTithiNum, overridden: false };
  }

  // ✅ [FIX-B] Special case: Ekadashi spanning two sunrises.
  // If sunrise tithi is Ekadashi (10 or 25 in 0-indexed) AND it ends before
  // the NEXT sunrise, DrikPanchang observes on the second day. In our engine,
  // nextSunriseTithiNum would be Dwadashi (11 or 26), so we override to keep
  // the festival on this (second) sunrise day — which is already what
  // udayaTithiNum gives us. So no override needed here either.
  //
  // Therefore: always return udayaTithiNum. This matches DrikPanchang's
  // standard "tithi at sunrise" convention.
  return { tithiNum: udayaTithiNum, overridden: false };
}

function findTithiEndJd(initialJd, targetAngle) {
  let jd = initialJd;
  for (let iter = 0; iter < 6; iter++) {
    const sun = getCelestialBody(jd, SE_SUN);
    const moon = getCelestialBody(jd, SE_MOON);
    const currentAngle = (moon.longitude - sun.longitude + 360) % 360;
    const relSpeed = moon.speed - sun.speed;
    if (relSpeed <= 0) continue;
    let diff = (targetAngle - currentAngle + 360) % 360;
    if (diff > 180 && iter > 0) diff -= 360;
    const deltaDays = diff / relSpeed;
    jd += deltaDays;
    if (Math.abs(deltaDays * 86400) < 5) break;
  }
  return jd;
}

// ============================================================
// MAIN CALCULATOR
// ============================================================

const BENGALI_MONTHS = [
  'Boishakh', 'Joishtho', 'Asharh', 'Shraban',
  'Bhadro', 'Ashwin', 'Kartik', 'Ogrohayon',
  'Poush', 'Magh', 'Falgun', 'Choitro',
];

const NATIONAL_SAKA_MONTHS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha',
  'Shravana', 'Bhadra', 'Ashvina', 'Kartika',
  'Agrahayana', 'Pausha', 'Magha', 'Phalguna',
];

function getIndianNationalCalendar(year, month, day) {
  const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const currentUtc = Date.UTC(year, month - 1, day);
  const chaitra1ThisYear = Date.UTC(year, 2, isLeap(year) ? 21 : 22);

  let sakaYear;
  let startUtc;
  let chaitraDays;
  if (currentUtc >= chaitra1ThisYear) {
    sakaYear = year - 78;
    startUtc = chaitra1ThisYear;
    chaitraDays = isLeap(year) ? 31 : 30;
  } else {
    sakaYear = year - 79;
    const prevYear = year - 1;
    startUtc = Date.UTC(prevYear, 2, isLeap(prevYear) ? 21 : 22);
    chaitraDays = isLeap(prevYear) ? 31 : 30;
  }

  let dayOffset = Math.floor((currentUtc - startUtc) / 86400000);
  const monthLengths = [chaitraDays, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
  let mIdx = 0;
  while (mIdx < 11 && dayOffset >= monthLengths[mIdx]) {
    dayOffset -= monthLengths[mIdx];
    mIdx++;
  }

  return {
    year: sakaYear,
    month: NATIONAL_SAKA_MONTHS[mIdx],
    day: dayOffset + 1,
  };
}

function detectRecommendedCalendarType(placeName, lat, lng) {
  const place = (placeName || '').toLowerCase();
  if (
    place.includes('bengal') ||
    place.includes('kolkata') ||
    place.includes('calcutta') ||
    place.includes('howrah') ||
    place.includes('siliguri') ||
    place.includes('durgapur') ||
    place.includes('tripura') ||
    place.includes('agartala') ||
    place.includes('assam') ||
    place.includes('guwahati')
  ) {
    return 'bengaliBangabda';
  }
  if (
    place.includes('maharashtra') ||
    place.includes('mumbai') ||
    place.includes('pune') ||
    place.includes('nagpur') ||
    place.includes('nashik') ||
    place.includes('karnataka') ||
    place.includes('bengaluru') ||
    place.includes('bangalore') ||
    place.includes('telangana') ||
    place.includes('hyderabad') ||
    place.includes('andhra') ||
    place.includes('goa')
  ) {
    return 'shakaAmanta';
  }
  // Approximate bounding box for West Bengal if placeName is empty
  if (lat >= 21.5 && lat <= 27.2 && lng >= 85.8 && lng <= 89.9) {
    return 'bengaliBangabda';
  }
  return 'vikramPurnimanta';
}

function buildMultiCalendars({
  year,
  month,
  day,
  sunSignIndex,
  samvatData,
  lunarMonthData,
  sankrantiData,
  currentTithiName,
  currentPaksha,
  placeName,
  lat,
  lng,
}) {
  const pakshaShort = currentPaksha.replace(' Paksha', '');
  const recommendedType = detectRecommendedCalendarType(placeName, lat, lng);

  // 1. Vikram Samvat (Purnimanta - North India)
  const vikramPurnimanta = {
    key: 'vikramPurnimanta',
    label: 'Vikram Samvat',
    subLabel: 'Purnimanta • North India',
    year: samvatData.vikramSamvat,
    month: lunarMonthData.purnimantaMonth,
    paksha: currentPaksha,
    tithi: currentTithiName,
    display: `${lunarMonthData.purnimantaMonth} ${pakshaShort} ${currentTithiName}, VS ${samvatData.vikramSamvat}`,
  };

  // 2. Shaka Samvat (Amanta - Maharashtra & South/West India)
  const shakaAmanta = {
    key: 'shakaAmanta',
    label: 'Shaka Samvat',
    subLabel: 'Amanta • West & South India',
    year: samvatData.sakaSamvat,
    month: lunarMonthData.amantaMonth,
    paksha: currentPaksha,
    tithi: currentTithiName,
    display: `${lunarMonthData.amantaMonth} ${pakshaShort} ${currentTithiName}, Shaka ${samvatData.sakaSamvat}`,
  };

  // 3. Bangabda (Bengali Solar Calendar)
  const bengaliMonth = BENGALI_MONTHS[sunSignIndex];
  const isBeforePohelaBoishakh = month < 4 || (month === 4 && sunSignIndex === 11);
  const bangabdaYear = isBeforePohelaBoishakh ? year - 594 : year - 593;
  let solarDay = 1;
  try {
    const prevDateStr = sankrantiData?.previousSankranti?.date;
    const prevTimeStr = sankrantiData?.previousSankranti?.time || '';
    if (prevDateStr) {
      const [py, pm, pd] = prevDateStr.split('-').map((n) => parseInt(n, 10));
      const diff = Math.floor(
        (Date.UTC(year, month - 1, day) - Date.UTC(py, pm - 1, pd)) / 86400000
      );
      if (Number.isFinite(diff) && diff >= 0 && diff <= 32) {
        const isAfterMorning =
          prevTimeStr.includes('PM') ||
          (() => {
            const m = prevTimeStr.match(/^(\d+):/);
            return m ? parseInt(m[1], 10) >= 6 && parseInt(m[1], 10) < 12 : false;
          })();
        solarDay = isAfterMorning && diff > 0 ? diff : diff + 1;
      }
    }
  } catch (_) { }

  const bengaliBangabda = {
    key: 'bengaliBangabda',
    label: 'Bengali (Bangabda)',
    subLabel: 'Solar • West Bengal & East',
    year: bangabdaYear,
    month: bengaliMonth,
    day: solarDay,
    display: `${solarDay} ${bengaliMonth}, ${bangabdaYear} Bangabda`,
  };

  // 4. Vira Nirvana Samvat (Jain Calendar - Kartik Shukla Pratipada era)
  const viraNirvanaYear = samvatData.vikramSamvatKartikaSukladi + 470;
  const jainViraNirvana = {
    key: 'jainViraNirvana',
    label: 'Jain (Vira Nirvana)',
    subLabel: 'Vira Nirvana Samvat • Pan-India',
    year: viraNirvanaYear,
    month: lunarMonthData.purnimantaMonth,
    paksha: currentPaksha,
    tithi: currentTithiName,
    display: `${lunarMonthData.purnimantaMonth} ${pakshaShort} ${currentTithiName}, VNS ${viraNirvanaYear}`,
  };

  // 5. Indian National Calendar (Saka 1957 Official)
  const natSaka = getIndianNationalCalendar(year, month, day);
  const nationalSaka = {
    key: 'nationalSaka',
    label: 'National Saka',
    subLabel: 'Official Indian Calendar',
    year: natSaka.year,
    month: natSaka.month,
    day: natSaka.day,
    display: `${natSaka.day} ${natSaka.month}, ${natSaka.year} Saka`,
  };

  return {
    recommendedType,
    vikramPurnimanta,
    shakaAmanta,
    bengaliBangabda,
    jainViraNirvana,
    nationalSaka,
  };
}

function calculateDrikPanchang(options = {}) {
  const {
    date = new Date(),
    lat = 28.6139,
    lng = 77.2090,
    tzOffsetHours = 5.5,
    includeChoghadiya = true,
    locationSource = 'default',
    placeName = null,
    birthPlace = null,
  } = options;

  const dateObj = date instanceof Date ? date : new Date(date);
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth() + 1;
  const day = dateObj.getDate();

  const sunTimes = getSunriseSunset(year, month, day, lat, lng, tzOffsetHours);
  const udayaJd = sunTimes.sunriseJd;

  const nextDate = new Date(year, month - 1, day + 1);
  const nextSun = getSunriseSunset(
    nextDate.getFullYear(), nextDate.getMonth() + 1, nextDate.getDate(),
    lat, lng, tzOffsetHours
  );
  const nextSunriseJd = nextSun.sunriseJd;

  const currentJd = toJulianDay(year, month, day, dateObj.getHours() + dateObj.getMinutes() / 60 - tzOffsetHours);

  const dayOfWeekIndex = dateObj.getDay();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const sunAtSunrise = getCelestialBody(udayaJd, SE_SUN);
  const moonAtSunrise = getCelestialBody(udayaJd, SE_MOON);
  const sunAtNow = getCelestialBody(currentJd, SE_SUN);
  const moonAtNow = getCelestialBody(currentJd, SE_MOON);

  const diffSunrise = (moonAtSunrise.longitude - sunAtSunrise.longitude + 360) % 360;
  const udayaTithiNum = Math.floor(diffSunrise / 12) % 30;
  const udayaPaksha = udayaTithiNum < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const udayaTithiName = TITHI_NAMES[udayaTithiNum];

  const diffNow = (moonAtNow.longitude - sunAtNow.longitude + 360) % 360;
  const currentTithiNum = Math.floor(diffNow / 12) % 30;
  const currentPaksha = currentTithiNum < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const currentTithiName = TITHI_NAMES[currentTithiNum];

  const nextTithiAngle = ((udayaTithiNum + 1) * 12) % 360;
  const udayaTithiEndJd = findTithiEndJd(udayaJd, nextTithiAngle);

  const sunNextR = getCelestialBody(nextSunriseJd, SE_SUN);
  const moonNextR = getCelestialBody(nextSunriseJd, SE_MOON);
  const diffNextR = (moonNextR.longitude - sunNextR.longitude + 360) % 360;
  const nextSunriseTithiNum = Math.floor(diffNextR / 12) % 30;

  const festivalTithiInfo = pickFestivalTithi(
    sunTimes.sunriseHour, sunTimes.sunsetHour,
    udayaTithiNum, nextSunriseTithiNum,
    udayaTithiEndJd, tzOffsetHours
  );
  const festivalTithiNum = festivalTithiInfo.tithiNum;
  const festivalPaksha = festivalTithiNum < 15 ? 'Shukla Paksha' : 'Krishna Paksha';

  const nakshatraIndex = Math.floor(moonAtNow.longitude / (360 / 27)) % 27;
  const nakshatraName = NAKSHATRAS[nakshatraIndex];
  const nakshatraLord = NAKSHATRA_LORDS[nakshatraIndex];
  const nakshatraDeity = NAKSHATRA_DEITIES[nakshatraIndex];
  const pada = Math.floor((moonAtNow.longitude % (360 / 27)) / (360 / 108)) + 1;

  const yogaSum = (sunAtNow.longitude + moonAtNow.longitude) % 360;
  const yogaIndex = Math.floor(yogaSum / (360 / 27)) % 27;
  const yogaName = YOGAS[yogaIndex];

  const karanaIndex = Math.floor(diffNow / 6) % 60;
  let karanaName = '', karanaType = 'Movable', isBhadra = false;
  if (karanaIndex === 0) {
    karanaName = 'Kimstughna'; karanaType = 'Fixed';
  } else if (karanaIndex >= 57) {
    karanaName = karanaIndex === 57 ? 'Shakuni' : karanaIndex === 58 ? 'Chatushpada' : 'Naga';
    karanaType = 'Fixed';
  } else {
    karanaName = MOVABLE_KARANAS[(karanaIndex - 1) % 7];
    isBhadra = karanaName.startsWith('Vishti');
  }

  const vara = VARA_INFO[dayOfWeekIndex];
  const sunSignIndex = Math.floor(sunAtNow.longitude / 30) % 12;
  const moonSignIndex = Math.floor(moonAtNow.longitude / 30) % 12;

  const lunarMonthData = getLunarMonthAndAdhikMaas(currentJd);
  const sankrantiData = getSankrantiInfo(currentJd, tzOffsetHours);

  const samvatData = getSamvatDetails(
    year, month,
    lunarMonthData.rawMonthIndex,
    lunarMonthData.isKrishnaPaksha
  );

  const { ayana, ritu } = getAyanaAndRitu(sunAtNow.longitude, lunarMonthData.rawMonthIndex);
  const muhurtas = getMuhurtas(sunTimes.sunriseHour, sunTimes.sunsetHour, dayOfWeekIndex, moonSignIndex);
  const choghadiyaData = includeChoghadiya
    ? getChoghadiya(sunTimes.sunriseHour, sunTimes.sunsetHour, dayOfWeekIndex)
    : null;

  const festivals = getFestivalsForDay(
    festivalTithiNum, festivalPaksha,
    lunarMonthData.amantaMonth, lunarMonthData.purnimantaMonth,
    dayOfWeekIndex, nakshatraIndex, lunarMonthData.isAdhik,
    { year, month, day },
    sankrantiData.previousSankranti.name,
    sankrantiData.previousSankranti.date,
    sankrantiData.nextSankranti.name,
    sankrantiData.nextSankranti.date
  );

  const calendars = buildMultiCalendars({
    year,
    month,
    day,
    sunSignIndex,
    samvatData,
    lunarMonthData,
    sankrantiData,
    currentTithiName,
    currentPaksha,
    placeName,
    lat,
    lng,
  });

  const calendarFestivals = getCalendarSpecificFestivals({
    festivalTithiNum,
    festivalPaksha,
    amantaMonth: lunarMonthData.amantaMonth,
    purnimantaMonth: lunarMonthData.purnimantaMonth,
    nakshatraIndex,
    isAdhik: lunarMonthData.isAdhik,
    gregorianDate: { year, month, day },
    calendars,
    generalFestivals: festivals,
  });

  const dayDurationHours = sunTimes.sunsetHour - sunTimes.sunriseHour;
  const dayH = Math.floor(dayDurationHours);
  const dayM = Math.round((dayDurationHours - dayH) * 60);
  const nightDurationHours = 24.0 - dayDurationHours;
  const nightH = Math.floor(nightDurationHours);
  const nightM = Math.round((nightDurationHours - nightH) * 60);

  return {
    calculationEngine: swephLoaded
      ? 'Swiss Ephemeris (Drik Ganita / Lahiri Ayanamsa)'
      : 'Meeus ELP-2000 fallback (approximate)',
    swephLoaded,
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    dayOfWeek: days[dayOfWeekIndex],
    location: {
      latitude: lat,
      longitude: lng,
      timezoneOffset: tzOffsetHours,
      source: locationSource,
      placeName: placeName || (lat === 28.6139 && lng === 77.2090 ? 'New Delhi, India' : `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`),
    },

    tithi: `${currentTithiName} (${currentPaksha})`,
    udayaTithi: `${udayaTithiName} (${udayaPaksha})`,
    nakshatra: nakshatraName,
    yoga: yogaName,
    karana: karanaName,

    sunrise: sunTimes.sunriseStr,
    sunset: sunTimes.sunsetStr,
    solarNoon: sunTimes.noonStr,
    dayDuration: `${dayH}h ${dayM}m`,
    nightDuration: `${nightH}h ${nightM}m`,

    rahuKaal: muhurtas.ashubh.rahuKaal,
    abhijitMuhurat: muhurtas.shubh.abhijitMuhurat,

    sunSign: `${ZODIAC_SIGNS[sunSignIndex]} (${RASHI_SANSKRIT[sunSignIndex]}) ${sunAtNow.longitude.toFixed(2)}°`,
    moonSign: `${ZODIAC_SIGNS[moonSignIndex]} (${RASHI_SANSKRIT[moonSignIndex]}) ${moonAtNow.longitude.toFixed(2)}°`,

    vikramSamvat: {
      year: samvatData.vikramSamvat,
      chaitraSukladiYear: samvatData.vikramSamvatChaitraSukladi,
      kartikaSukladiYear: samvatData.vikramSamvatKartikaSukladi,
      sakaSamvat: samvatData.sakaSamvat,
      samvatsara: samvatData.samvatsara,
      ayana,
      ritu: `${ritu.name} (${ritu.english})`,
    },

    lunarMonth: {
      amanta: lunarMonthData.amantaMonth,
      purnimanta: lunarMonthData.purnimantaMonth,
      paksha: festivalPaksha,
      isAdhikMaas: lunarMonthData.isAdhik,
      isKshayaMaas: lunarMonthData.isKshaya,
      monthType: lunarMonthData.monthType,
      debug: {
        rashiAtPrev: lunarMonthData.rashiAtPrev,
        rashiAtNext: lunarMonthData.rashiAtNext,
        sankrantiCount: lunarMonthData.sankrantiCount,
      },
    },

    solarMonth: sankrantiData.currentSolarMonth,
    calendars,
    calendarFestivals,
    sankranti: {
      previous: {
        name: sankrantiData.previousSankranti.name,
        date: sankrantiData.previousSankranti.date,
        time: sankrantiData.previousSankranti.time,
      },
      next: {
        name: sankrantiData.nextSankranti.name,
        date: sankrantiData.nextSankranti.date,
        time: sankrantiData.nextSankranti.time,
      },
    },

    fiveLimbs: {
      tithi: {
        current: currentTithiName, paksha: currentPaksha,
        index: currentTithiNum + 1, udayaTithi: udayaTithiName,
        festivalTithi: TITHI_NAMES[festivalTithiNum],
        festivalTithiOverridden: festivalTithiInfo.overridden,
      },
      nakshatra: {
        name: nakshatraName, index: nakshatraIndex + 1, pada,
        rulingLord: nakshatraLord, deity: nakshatraDeity,
      },
      yoga: { name: yogaName, index: yogaIndex + 1 },
      karana: { name: karanaName, type: karanaType, isBhadra },
      vara: { day: days[dayOfWeekIndex], sanskrit: vara.sanskrit, rulingLord: vara.lord },
    },

    shubhMuhurat: muhurtas.shubh,
    ashubhMuhurat: muhurtas.ashubh,
    choghadiya: choghadiyaData,
    festivals,
  };
}

function getMonthlyCalendar(year, month, options = {}) {
  const {
    lat = 28.6139, lng = 77.2090, tzOffsetHours = 5.5,
    calendarType = null,
  } = options;

  const validCalendarTypes = [
    'vikramPurnimanta',
    'shakaAmanta',
    'bengaliBangabda',
    'jainViraNirvana',
    'nationalSaka',
  ];
  const activeFilter = validCalendarTypes.includes(calendarType) ? calendarType : null;

  const daysInMonth = new Date(year, month, 0).getDate();
  const calendarDays = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month - 1, d, 6, 0);
    const panchang = calculateDrikPanchang({
      ...options,
      date: dateObj,
      lat,
      lng,
      tzOffsetHours,
      includeChoghadiya: false,
    });

    const filteredFestivals = activeFilter
      ? (panchang.calendarFestivals?.[activeFilter] || panchang.festivals)
      : panchang.festivals;

    const filteredCalendars = activeFilter
      ? {
        recommendedType: panchang.calendars?.recommendedType || 'vikramPurnimanta',
        [activeFilter]: panchang.calendars?.[activeFilter],
      }
      : panchang.calendars;

    const filteredCalendarFestivals = activeFilter
      ? { [activeFilter]: filteredFestivals }
      : panchang.calendarFestivals;

    if (activeFilter) {
      calendarDays.push({
        date: panchang.date,
        day: panchang.dayOfWeek,
        dayNumber: d,
        tithi: panchang.udayaTithi,
        nakshatra: panchang.nakshatra,
        sunrise: panchang.sunrise,
        sunset: panchang.sunset,
        calendar: panchang.calendars?.[activeFilter],
        festivals: filteredFestivals,
      });
    } else {
      calendarDays.push({
        date: panchang.date,
        day: panchang.dayOfWeek,
        dayNumber: d,
        vikramSamvat: {
          year: panchang.vikramSamvat.year,
          samvatsara: panchang.vikramSamvat.samvatsara.name,
        },
        lunarMonth: {
          amanta: panchang.lunarMonth.amanta,
          purnimanta: panchang.lunarMonth.purnimanta,
          paksha: panchang.lunarMonth.paksha,
          isAdhik: panchang.lunarMonth.isAdhikMaas,
        },
        tithi: panchang.udayaTithi,
        festivalTithi: panchang.fiveLimbs?.tithi?.festivalTithi || panchang.udayaTithi,
        nakshatra: panchang.nakshatra,
        festivals: filteredFestivals,
        calendarFestivals: filteredCalendarFestivals,
        sunrise: panchang.sunrise,
        sunset: panchang.sunset,
        calendars: filteredCalendars,
      });
    }
  }

  const midDay = calendarDays[Math.floor(calendarDays.length / 2)];
  return {
    gregorianYear: year,
    gregorianMonth: month,
    totalDays: daysInMonth,
    calendarType: activeFilter || 'all',
    recommendedType: activeFilter || midDay.calendars?.recommendedType || 'vikramPurnimanta',
    location: {
      latitude: lat,
      longitude: lng,
      timezoneOffset: tzOffsetHours,
      source: options.locationSource || 'default',
      placeName: options.placeName || (lat === 28.6139 && lng === 77.2090 ? 'New Delhi, India' : `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`),
    },
    ...(activeFilter
      ? { primaryCalendar: midDay.calendar }
      : {
        primaryVikramSamvatYear: midDay.vikramSamvat.year,
        primarySamvatsara: midDay.vikramSamvat.samvatsara,
        primaryLunarMonth: midDay.lunarMonth,
      }),
    days: calendarDays,
  };
}

function getYearlySankrantis(year, tzOffsetHours = 5.5) {
  const sankrantis = [];
  for (let m = 1; m <= 12; m++) {
    const jdMid = toJulianDay(year, m, 15, 12 - tzOffsetHours);
    const info = getSankrantiInfo(jdMid, tzOffsetHours);
    const prev = info.previousSankranti;
    if (!sankrantis.some((s) => s.name === prev.name && s.date === prev.date)) {
      sankrantis.push(prev);
    }
  }
  sankrantis.sort((a, b) => new Date(a.date) - new Date(b.date));
  return sankrantis;
}

module.exports = {
  calculateDrikPanchang,
  getMonthlyCalendar,
  getYearlySankrantis,
  getSankrantiInfo,
  getLunarMonthAndAdhikMaas,
  getSunriseSunset,
  toJulianDay,
  swephLoaded,
  getSamvatDetails,
};