'use strict';

const { getTodayPanchang, getMonthlyPanchangCalendar } = require('../services/panchang.service');
const { calculateKundli } = require('../services/astrology.service');

const HORA_SEQUENCE = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];
const DAY_START_PLANET = {
  Sunday: 'Sun',
  Monday: 'Moon',
  Tuesday: 'Mars',
  Wednesday: 'Mercury',
  Thursday: 'Jupiter',
  Friday: 'Venus',
  Saturday: 'Saturn',
};

const HORA_QUALITIES = {
  Sun: { nature: 'Authority & Government', goodFor: 'Leadership, Govt work, Health', color: '#F59E0B' },
  Moon: { nature: 'Peace & Travel', goodFor: 'Travel, Food, Emotional matters', color: '#38BDF8' },
  Mars: { nature: 'Energy & Courage', goodFor: 'Property, Sports, Bold decisions', color: '#EF4444' },
  Mercury: { nature: 'Intellect & Trade', goodFor: 'Business, Study, Signing deals', color: '#10B981' },
  Jupiter: { nature: 'Wisdom & Prosperity', goodFor: 'Marriage, Finance, Education, Puja', color: '#FBBF24' },
  Venus: { nature: 'Love & Luxury', goodFor: 'Romance, Art, Shopping, Vehicles', color: '#EC4899' },
  Saturn: { nature: 'Discipline & Karma', goodFor: 'Routine work, Iron/Machinery, Meditation', color: '#6366F1' },
};

function parseTimeToMinutes(str) {
  if (!str) return null;
  const m = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

function formatMinutes(mins) {
  const norm = ((mins % 1440) + 1440) % 1440;
  let h = Math.floor(norm / 60);
  const m = Math.round(norm % 60);
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`;
}

// 1. Live Hora & Choghadiya
async function getLiveHoraAndChoghadiya(req, res, next) {
  try {
    const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
    const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;
    const now = new Date();
    const panchang = getTodayPanchang({ date: now, lat, lng, includeChoghadiya: true });

    const sunriseMin = parseTimeToMinutes(panchang.sunrise) ?? 390;
    const sunsetMin = parseTimeToMinutes(panchang.sunset) ?? 1080;
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const isDay = nowMin >= sunriseMin && nowMin < sunsetMin;
    const dayHourLen = (sunsetMin - sunriseMin) / 12;
    const nightHourLen = (1440 - (sunsetMin - sunriseMin)) / 12;

    let horaIndex = 0;
    let horaStart = sunriseMin;
    let horaEnd = sunriseMin + dayHourLen;

    if (isDay) {
      horaIndex = Math.min(11, Math.max(0, Math.floor((nowMin - sunriseMin) / dayHourLen)));
      horaStart = sunriseMin + horaIndex * dayHourLen;
      horaEnd = horaStart + dayHourLen;
    } else {
      const sinceSunset = nowMin >= sunsetMin ? nowMin - sunsetMin : (1440 - sunsetMin) + nowMin;
      const nightSlot = Math.min(11, Math.max(0, Math.floor(sinceSunset / nightHourLen)));
      horaIndex = 12 + nightSlot;
      horaStart = sunsetMin + nightSlot * nightHourLen;
      horaEnd = horaStart + nightHourLen;
    }

    const startPlanet = DAY_START_PLANET[panchang.dayOfWeek] || 'Sun';
    const startIdx = HORA_SEQUENCE.indexOf(startPlanet);
    const currentPlanet = HORA_SEQUENCE[(startIdx + horaIndex) % 7];
    const horaInfo = HORA_QUALITIES[currentPlanet];

    const chogList = isDay ? (panchang.choghadiya?.day || []) : (panchang.choghadiya?.night || []);
    let currentChoghadiya = chogList[0] || { name: 'Shubh', quality: 'Good', isAuspicious: true, time: '' };
    for (const slot of chogList) {
      const parts = (slot.time || '').split('-');
      if (parts.length === 2) {
        const s = parseTimeToMinutes(parts[0]);
        const e = parseTimeToMinutes(parts[1]);
        if (s != null && e != null) {
          if (s <= e ? (nowMin >= s && nowMin < e) : (nowMin >= s || nowMin < e)) {
            currentChoghadiya = slot;
            break;
          }
        }
      }
    }

    res.json({
      success: true,
      data: {
        dayOfWeek: panchang.dayOfWeek,
        sunrise: panchang.sunrise,
        sunset: panchang.sunset,
        hora: {
          planet: currentPlanet,
          timeWindow: `${formatMinutes(horaStart)} - ${formatMinutes(horaEnd)}`,
          ...horaInfo,
        },
        choghadiya: currentChoghadiya,
        isAuspiciousNow: currentChoghadiya.isAuspicious === true,
      },
    });
  } catch (err) {
    next(err);
  }
}

// 2. Shubh Muhurat Finder (100% Dynamic: Nakshatra + Tithi + Vara + Tara Bala + Live Choghadiya)
const MUHURAT_RULES = {
  marriage: {
    title: 'Vivah (Marriage) Muhurat',
    goodNakshatras: ['Rohini', 'Mrigashira', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Mula', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Trayodashi'],
    goodDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
  },
  griha_pravesh: {
    title: 'Griha Pravesh (Housewarming)',
    goodNakshatras: ['Rohini', 'Mrigashira', 'Uttara Phalguni', 'Chitra', 'Anuradha', 'Uttara Ashadha', 'Dhanishta', 'Uttara Bhadrapada', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Trayodashi'],
    goodDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
  },
  vehicle: {
    title: 'Vehicle Purchase (Vahan Muhurat)',
    goodNakshatras: ['Ashwini', 'Rohini', 'Punarvasu', 'Pushya', 'Hasta', 'Swati', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Revati'],
    goodTithis: ['Pratipada', 'Tritiya', 'Panchami', 'Shashthi', 'Dashami', 'Ekadashi', 'Trayodashi'],
    goodDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
  },
  business: {
    title: 'New Business / Shop Opening',
    goodNakshatras: ['Ashwini', 'Rohini', 'Punarvasu', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Purnima'],
    goodDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
  },
  travel: {
    title: 'Auspicious Yatra (Travel)',
    goodNakshatras: ['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Anuradha', 'Shravana', 'Dhanishta', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi'],
    goodDays: ['Sunday', 'Monday', 'Wednesday', 'Thursday', 'Friday'],
  },
};

const ALL_NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

async function getShubhMuhurat(req, res, next) {
  try {
    const purpose = (req.query.purpose || 'business').toLowerCase();
    const rule = MUHURAT_RULES[purpose] || MUHURAT_RULES.business;
    const now = new Date();
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const month = parseInt(req.query.month, 10) || (now.getMonth() + 1);
    const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
    const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;

    // Optional personalized Tara Bala from user's birth Nakshatra
    let birthNakIdx = -1;
    if (req.query.dateOfBirth) {
      try {
        const dob = new Date(req.query.dateOfBirth);
        const tob = (req.query.timeOfBirth || '12:00').split(':');
        const k = calculateKundli({
          year: dob.getFullYear(),
          month: dob.getMonth() + 1,
          day: dob.getDate(),
          hour: parseInt(tob[0], 10) || 12,
          minute: parseInt(tob[1], 10) || 0,
          lat,
          lng,
        });
        birthNakIdx = ALL_NAKSHATRAS.indexOf(k.nakshatra);
      } catch (_) { }
    }

    const cal = getMonthlyPanchangCalendar(year, month, { lat, lng, calendarType: 'vikramPurnimanta' });
    const candidates = [];

    for (const d of cal.days) {
      const tithiStr = d.tithi || '';
      const tithiName = tithiStr.split(' ')[0];
      if (tithiStr.includes('Amavasya') || tithiName === 'Chaturthi' || tithiName === 'Navami' || tithiName === 'Chaturdashi') {
        continue; // Rikta & Amavasya excluded
      }

      const nakMatch = rule.goodNakshatras.includes(d.nakshatra);
      const tithiMatch = rule.goodTithis.includes(tithiName);
      const dayMatch = rule.goodDays.includes(d.day);
      const isShukla = tithiStr.includes('Shukla');

      if (!nakMatch && !tithiMatch) continue;

      let taraBonus = 8;
      let taraLabel = '';
      if (birthNakIdx >= 0) {
        const dayNakIdx = ALL_NAKSHATRAS.indexOf(d.nakshatra);
        if (dayNakIdx >= 0) {
          const tara = ((dayNakIdx - birthNakIdx + 27) % 27) % 9 + 1;
          const goodTaras = [1, 2, 4, 6, 8, 9];
          if (goodTaras.includes(tara)) {
            taraBonus = tara === 2 || tara === 9 ? 16 : 12;
            taraLabel = ' • Tara Bala Strong';
          } else {
            taraBonus = -6;
          }
        }
      }

      const rawScore =
        (nakMatch ? 34 : 18) +
        (tithiMatch ? 26 : 12) +
        (dayMatch ? 14 : 5) +
        (isShukla ? 8 : 3) +
        taraBonus;
      const score = Math.max(52, Math.min(98, rawScore));

      candidates.push({
        date: d.date,
        day: d.day,
        tithi: d.tithi,
        nakshatra: d.nakshatra,
        sunrise: d.sunrise,
        sunset: d.sunset,
        score,
        reason: `${nakMatch ? 'Shubh Nakshatra (' + d.nakshatra + ')' : 'Favourable Day'}${tithiMatch ? ' • ' + tithiName : ''}${dayMatch ? ' • ' + d.day : ''}${taraLabel}`,
      });
    }

    candidates.sort((a, b) => b.score - a.score);
    const top12 = candidates.slice(0, 12);

    // Enrich top 12 with each exact day's dynamic Amrit/Shubh Choghadiya & Abhijit Muhurat
    for (const item of top12) {
      try {
        const dayP = getTodayPanchang({ date: new Date(`${item.date}T06:00:00`), lat, lng, includeChoghadiya: true });
        const goodSlots = (dayP.choghadiya?.day || [])
          .filter((s) => s.name === 'Amrit' || s.name === 'Shubh')
          .map((s) => `${s.time} (${s.name})`);
        const abhijit = dayP.abhijitMuhurat && !dayP.abhijitMuhurat.startsWith('None')
          ? ` • Abhijit: ${dayP.abhijitMuhurat}`
          : '';
        item.bestWindow = (goodSlots.length > 0 ? goodSlots.slice(0, 2).join(' | ') : `${item.sunrise} - 11:30 AM`) + abhijit;
      } catch (_) {
        item.bestWindow = `${item.sunrise} - 11:30 AM`;
      }
    }

    res.json({
      success: true,
      data: {
        purpose,
        title: rule.title,
        year,
        month,
        totalFound: candidates.length,
        muhurats: top12,
      },
    });
  } catch (err) {
    next(err);
  }
}

// 3. Baby Name Finder (Gemini AI + Dynamic 1200+ Vedic/Modern Generator — Zero Static Ceiling)
const NAKSHATRA_SYLLABLES = {
  Ashwini: ['Chu', 'Che', 'Cho', 'La'],
  Bharani: ['Li', 'Lu', 'Le', 'Lo'],
  Krittika: ['A', 'I', 'U', 'E'],
  Rohini: ['O', 'Va', 'Vi', 'Vu'],
  Mrigashira: ['Ve', 'Vo', 'Ka', 'Ki'],
  Ardra: ['Ku', 'Gha', 'Ng', 'Chha'],
  Punarvasu: ['Ke', 'Ko', 'Ha', 'Hi'],
  Pushya: ['Hu', 'He', 'Ho', 'Da'],
  Ashlesha: ['Di', 'Du', 'De', 'Do'],
  Magha: ['Ma', 'Mi', 'Mu', 'Me'],
  'Purva Phalguni': ['Mo', 'Ta', 'Ti', 'Tu'],
  'Uttara Phalguni': ['Te', 'To', 'Pa', 'Pi'],
  Hasta: ['Pu', 'Sha', 'Na', 'Tha'],
  Chitra: ['Pe', 'Po', 'Ra', 'Ri'],
  Swati: ['Ru', 'Re', 'Ro', 'Ta'],
  Vishakha: ['Ti', 'Tu', 'Te', 'To'],
  Anuradha: ['Na', 'Ni', 'Nu', 'Ne'],
  Jyeshtha: ['No', 'Ya', 'Yi', 'Yu'],
  Mula: ['Ye', 'Yo', 'Bha', 'Bhi'],
  'Purva Ashadha': ['Bhu', 'Dha', 'Pha', 'Dha'],
  'Uttara Ashadha': ['Bhe', 'Bho', 'Ja', 'Ji'],
  Shravana: ['Ju', 'Je', 'Jo', 'Gha'],
  Dhanishta: ['Ga', 'Gi', 'Gu', 'Ge'],
  Shatabhisha: ['Go', 'Sa', 'Si', 'Su'],
  'Purva Bhadrapada': ['Se', 'So', 'Da', 'Di'],
  'Uttara Bhadrapada': ['Du', 'Tha', 'Jha', 'Da'],
  Revati: ['De', 'Do', 'Cha', 'Chi'],
};

const SANSKRIT_ROOTS = [
  { root: 'Aa', meaning: 'Radiant / Eternal' },
  { root: 'Ad', meaning: 'First / Supreme' },
  { root: 'An', meaning: 'Infinite / Graceful' },
  { root: 'Ar', meaning: 'Noble / Bright' },
  { root: 'Av', meaning: 'Protective / Pure' },
  { root: 'Bh', meaning: 'Glorious / Splendid' },
  { root: 'Ch', meaning: 'Conscious / Moon-like' },
  { root: 'Da', meaning: 'Compassionate / Giving' },
  { root: 'De', meaning: 'Divine / Celestial' },
  { root: 'Dh', meaning: 'Steadfast / Righteous' },
  { root: 'Di', meaning: 'Luminous / Guiding' },
  { root: 'Ga', meaning: 'Melodious / Wise' },
  { root: 'Ha', meaning: 'Joyful / Golden' },
  { root: 'Hr', meaning: 'Heartfelt / Loving' },
  { root: 'Is', meaning: 'Lordly / Auspicious' },
  { root: 'Ja', meaning: 'Victorious / Born of Light' },
  { root: 'Ka', meaning: 'Poetic / Shining' },
  { root: 'Ki', meaning: 'Ray of Light / Fame' },
  { root: 'Kr', meaning: 'Creative / Gracious' },
  { root: 'La', meaning: 'Charming / Beloved' },
  { root: 'Ma', meaning: 'Mindful / Jewel-like' },
  { root: 'Mi', meaning: 'Friendly / Harmonious' },
  { root: 'Mo', meaning: 'Liberated / Peaceful' },
  { root: 'Na', meaning: 'New / Humble' },
  { root: 'Ni', meaning: 'Eternal / Pure' },
  { root: 'Om', meaning: 'Sacred Cosmic Sound' },
  { root: 'Pa', meaning: 'Sacred / Pure' },
  { root: 'Pr', meaning: 'Beloved / Radiant' },
  { root: 'Ra', meaning: 'Royal / Sunlit' },
  { root: 'Ri', meaning: 'Truthful / Sage-like' },
  { root: 'Sa', meaning: 'Virtuous / Complete' },
  { root: 'Sh', meaning: 'Auspicious / Peaceful' },
  { root: 'Su', meaning: 'Virtuous / Good' },
  { root: 'Ta', meaning: 'Star-like / Serene' },
  { root: 'Va', meaning: 'Eloquent / Prosperous' },
  { root: 'Ve', meaning: 'Vedic Wisdom' },
  { root: 'Vi', meaning: 'Victorious / Wise' },
  { root: 'Ya', meaning: 'Fame / Glory' },
];

const BOY_SUFFIXES = [
  { s: 'rav', m: 'Melodious Sound', origin: 'Sanskrit', trend: 98 },
  { s: 'ansh', m: 'Sacred Part of Divine', origin: 'Vedic', trend: 97 },
  { s: 'vik', m: 'Heroic & Brilliant', origin: 'Sanskrit', trend: 96 },
  { s: 'vansh', m: 'Noble Lineage', origin: 'Vedic', trend: 94 },
  { s: 'yan', m: 'Journey of Light', origin: 'Modern/Vedic', trend: 95 },
  { s: 'arth', m: 'Purposeful & Prosperous', origin: 'Sanskrit', trend: 93 },
  { s: 'it', m: 'Blissful & Content', origin: 'Sanskrit', trend: 92 },
  { s: 'esh', m: 'Lord & Protector', origin: 'Vedic', trend: 90 },
  { s: 'av', m: 'Pure Essence', origin: 'Sanskrit', trend: 91 },
  { s: 'dev', m: 'Divine Spirit', origin: 'Vedic', trend: 89 },
  { s: 'ksh', m: 'Liberation & Focus', origin: 'Jain/Vedic', trend: 96 },
  { s: 'yam', m: 'Disciplined & Balanced', origin: 'Jain', trend: 94 },
  { s: 'nav', m: 'Fresh & Virtuous', origin: 'Sanskrit', trend: 92 },
  { s: 'raj', m: 'Sovereign Leader', origin: 'Vedic', trend: 88 },
  { s: 'tej', m: 'Radiant Energy', origin: 'Sanskrit', trend: 91 },
  { s: 'veer', m: 'Brave & Fearless', origin: 'Jain/Vedic', trend: 95 },
  { s: 'nandan', m: 'Bringer of Joy', origin: 'Vedic', trend: 87 },
  { s: 'prakash', m: 'Illuminating Light', origin: 'Sanskrit', trend: 86 },
  { s: 'deep', m: 'Eternal Lamp', origin: 'Sanskrit', trend: 85 },
  { s: 'mohan', m: 'Enchanting & Kind', origin: 'Vedic', trend: 84 },
];

const GIRL_SUFFIXES = [
  { s: 'ya', m: 'Graceful & Unique', origin: 'Sanskrit', trend: 98 },
  { s: 'vi', m: 'Pure & Goddess-like', origin: 'Sanskrit', trend: 97 },
  { s: 'ika', m: 'Delicate & Melodious', origin: 'Sanskrit', trend: 96 },
  { s: 'isha', m: 'Supreme Ruler / Grace', origin: 'Vedic', trend: 95 },
  { s: 'ani', m: 'Endless Prosperity', origin: 'Sanskrit', trend: 94 },
  { s: 'ira', m: 'Earth / Saraswati', origin: 'Vedic', trend: 96 },
  { s: 'na', m: 'Serene & Devoted', origin: 'Sanskrit', trend: 92 },
  { s: 'shree', m: 'Auspicious Fortune', origin: 'Vedic', trend: 93 },
  { s: 'priya', m: 'Beloved & Kind', origin: 'Sanskrit', trend: 90 },
  { s: 'lata', m: 'Flourishing Vine', origin: 'Sanskrit', trend: 86 },
  { s: 'mati', m: 'Wise & Intellect', origin: 'Jain/Sanskrit', trend: 89 },
  { s: 'nidhi', m: 'Treasure of Virtues', origin: 'Vedic', trend: 91 },
  { s: 'rekha', m: 'Sacred Line of Destiny', origin: 'Sanskrit', trend: 87 },
  { s: 'tara', m: 'Guiding Star', origin: 'Vedic', trend: 94 },
  { s: 'vani', m: 'Eloquent Voice', origin: 'Vedic', trend: 92 },
  { s: 'dhara', m: 'Flowing Stream of Life', origin: 'Sanskrit', trend: 91 },
  { s: 'kirti', m: 'Eternal Fame', origin: 'Jain/Sanskrit', trend: 88 },
  { s: 'jyoti', m: 'Sacred Flame', origin: 'Sanskrit', trend: 87 },
  { s: 'prabha', m: 'Morning Radiance', origin: 'Sanskrit', trend: 88 },
  { s: 'angi', m: 'Divine Embodiment', origin: 'Modern/Vedic', trend: 95 },
];

function generateDynamicBabyNamePool({ nakshatraSyllables, fatherName, motherName, gender }) {
  const fClean = (fatherName || '').replace(/[^a-zA-Z]/g, '');
  const mClean = (motherName || '').replace(/[^a-zA-Z]/g, '');
  const customRoots = [];

  if (fClean.length >= 2 && mClean.length >= 2) {
    const f2 = fClean.slice(0, 2);
    const f3 = fClean.slice(0, 3);
    const m2 = mClean.slice(0, 2);
    const mEnd = mClean.slice(-2);
    customRoots.push(
      { root: f2[0].toUpperCase() + f2.slice(1).toLowerCase() + mEnd.toLowerCase(), meaning: `Blend of ${fatherName} & ${motherName}`, isBlend: true },
      { root: m2[0].toUpperCase() + m2.slice(1).toLowerCase() + fClean.slice(-2).toLowerCase(), meaning: `Union of ${motherName} & ${fatherName}`, isBlend: true },
      { root: f3[0].toUpperCase() + f3.slice(1).toLowerCase(), meaning: `Inspired by ${fatherName}`, isBlend: true },
      { root: m2[0].toUpperCase() + m2.slice(1).toLowerCase(), meaning: `Inspired by ${motherName}`, isBlend: true }
    );
  }

  const allRoots = [...customRoots, ...SANSKRIT_ROOTS];
  const results = [];
  const seen = new Set();

  const buildForGender = (g, suffixes) => {
    for (const r of allRoots) {
      for (const suf of suffixes) {
        const raw = r.root + suf.s;
        if (raw.length < 4 || raw.length > 10) continue;
        // Avoid awkward triple consonants/vowels
        if (/([aeiou])\1\1/i.test(raw) || /([^aeiou])\1\1/i.test(raw)) continue;
        const formatted = raw[0].toUpperCase() + raw.slice(1).toLowerCase();
        if (seen.has(formatted)) continue;
        seen.add(formatted);

        const matchesAkshar = nakshatraSyllables.some((ak) =>
          formatted.toLowerCase().startsWith(ak[0].toLowerCase())
        );
        const trendScore = suf.trend + (r.isBlend ? 15 : 0) + (matchesAkshar ? 10 : 0);

        results.push({
          name: formatted,
          gender: g,
          meaning: `${r.meaning} • ${suf.m}`,
          origin: r.isBlend ? 'Parent Blend' : suf.origin,
          trending: trendScore >= 102,
          score: trendScore,
        });
      }
    }
  };

  if (gender === 'all' || gender === 'boy') buildForGender('boy', BOY_SUFFIXES);
  if (gender === 'all' || gender === 'girl') buildForGender('girl', GIRL_SUFFIXES);

  results.sort((a, b) => b.score - a.score);
  return results;
}

async function getBabyNames(req, res, next) {
  try {
    const dob = req.query.dateOfBirth ? new Date(req.query.dateOfBirth) : new Date();
    const tob = (req.query.timeOfBirth || '12:00').split(':');
    const hour = parseInt(tob[0], 10) || 12;
    const minute = parseInt(tob[1], 10) || 0;
    const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
    const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;
    const gender = (req.query.gender || 'all').toLowerCase();
    const fatherName = (req.query.fatherName || '').trim();
    const motherName = (req.query.motherName || '').trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(60, Math.max(10, parseInt(req.query.limit, 10) || 30));

    const kundli = calculateKundli({
      year: dob.getFullYear(),
      month: dob.getMonth() + 1,
      day: dob.getDate(),
      hour,
      minute,
      lat,
      lng,
    });

    const nak = kundli.nakshatra || 'Ashwini';
    const pada = kundli.pada || 1;
    const syllables = NAKSHATRA_SYLLABLES[nak] || ['A', 'I', 'U', 'E'];
    const recommendedAkshar = syllables[(pada - 1) % 4];

    // Generate full 1000+ dynamic pool (zero static ceiling)
    const dynamicPool = generateDynamicBabyNamePool({
      nakshatraSyllables: syllables,
      fatherName,
      motherName,
      gender,
    });

    // Optional AI boost on page 1 when parent names are provided
    let aiNames = [];
    if (page === 1 && (fatherName || motherName)) {
      const prompt = `Generate 8 trending, unique Indian baby ${gender === 'all' ? 'boy and girl' : gender} names blending Father "${fatherName || 'Parent 1'}" and Mother "${motherName || 'Parent 2'}" and starting with Nakshatra Akshar "${recommendedAkshar}" (${nak} Pada ${pada}).
Return ONLY a valid JSON array of objects: [{"name":"...","gender":"boy|girl","meaning":"...","origin":"AI Blend"}]`;
      const aiRaw = await callGeminiText(prompt);
      if (aiRaw) {
        try {
          const match = aiRaw.match(/\[[\s\S]*\]/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (Array.isArray(parsed)) {
              aiNames = parsed
                .filter((x) => x && x.name)
                .map((x) => ({
                  name: String(x.name),
                  gender: String(x.gender || gender),
                  meaning: String(x.meaning || 'Auspicious AI Blend Name'),
                  origin: 'AI Parent Blend',
                  trending: true,
                }));
            }
          }
        } catch (_) { }
      }
    }

    const start = (page - 1) * limit;
    const pagedDynamic = dynamicPool.slice(start, start + limit);
    const combinedNames = page === 1 ? [...aiNames, ...pagedDynamic] : pagedDynamic;

    res.json({
      success: true,
      data: {
        nakshatra: nak,
        pada,
        moonSign: kundli.moonSign,
        allPadaSyllables: syllables,
        recommendedAkshar,
        totalAvailable: dynamicPool.length + aiNames.length,
        page,
        hasMore: start + limit < dynamicPool.length,
        names: combinedNames,
      },
    });
  } catch (err) {
    next(err);
  }
}

// 4. Vastu 8-Direction Reference
const VASTU_DIRECTIONS = {
  N: { direction: 'North (उत्तर)', lord: 'Kubera (Wealth)', element: 'Water', planet: 'Mercury', idealRooms: 'Cash locker, Living room, Study, Entrance', avoid: 'Heavy clutter, Toilet, Kitchen', remedy: 'Keep green plants or a small water fountain; use light blue/green tones.' },
  NE: { direction: 'North-East (ईशान कोण)', lord: 'Lord Shiva / Ishana', element: 'Water + Ether', planet: 'Jupiter', idealRooms: 'Puja / Mandir room, Meditation, Borewell', avoid: 'Toilet, Kitchen, Heavy storage', remedy: 'Keep crystal clear, clean & bright; place a Brass Kalash or meditation altar.' },
  E: { direction: 'East (पूर्व)', lord: 'Surya / Indra', element: 'Air / Sunlight', planet: 'Sun', idealRooms: 'Main Entrance, Living room, Study', avoid: 'Tall blocking walls, Dustbins', remedy: 'Open windows at sunrise; hang a Copper Sun emblem.' },
  SE: { direction: 'South-East (आग्नेय कोण)', lord: 'Agni (Fire)', element: 'Fire', planet: 'Venus', idealRooms: 'Kitchen, Electrical panels, Gas stove', avoid: 'Water tank, Bedroom, Mandir', remedy: 'Use warm coral/orange accents; light a diya daily in the kitchen.' },
  S: { direction: 'South (दक्षिण)', lord: 'Yama (Stability)', element: 'Earth', planet: 'Mars', idealRooms: 'Heavy storage, Master bedroom (partial), Stairs', avoid: 'Main water source, Open mirrors', remedy: 'Place heavy furniture here; use earthy red/terracotta tones.' },
  SW: { direction: 'South-West (नैऋत्य कोण)', lord: 'Nairuti (Earth)', element: 'Earth', planet: 'Rahu', idealRooms: 'Master Bedroom, Head of Family room, Safe', avoid: 'Entrance, Toilet, Underground water', remedy: 'Keep elevated and heavy; sleep with head towards South or West.' },
  W: { direction: 'West (पश्चिम)', lord: 'Varuna (Gains)', element: 'Space / Water', planet: 'Saturn', idealRooms: 'Dining room, Children\'s study, Staircase', avoid: 'Main kitchen fire', remedy: 'Use white, silver, or cream colors; keep family dining harmonious.' },
  NW: { direction: 'North-West (वायव्य कोण)', lord: 'Vayu (Movement)', element: 'Air', planet: 'Moon', idealRooms: 'Guest room, Unmarried daughter\'s room, Garage', avoid: 'Heavy permanent storage', remedy: 'Keep well-ventilated; wind chimes help balance Vayu energy.' },
};

function getVastuDirections(req, res) {
  const dir = (req.query.direction || '').toUpperCase();
  const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
  const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;
  const panchang = getTodayPanchang({ date: new Date(), lat, lng, includeChoghadiya: false });

  const enrich = (key, base) => ({
    ...base,
    key,
    activeDay: panchang.dayOfWeek,
    nakshatra: panchang.nakshatra,
    tithi: panchang.tithi,
    manifestationTip: `Today (${panchang.dayOfWeek}, ${panchang.nakshatra}): Face ${base.direction} for 5 mins after sunrise (${panchang.sunrise}) while visualizing your goal.`,
  });

  if (dir && VASTU_DIRECTIONS[dir]) {
    return res.json({ success: true, data: enrich(dir, VASTU_DIRECTIONS[dir]) });
  }
  const enrichedAll = {};
  for (const [k, v] of Object.entries(VASTU_DIRECTIONS)) {
    enrichedAll[k] = enrich(k, v);
  }
  return res.json({ success: true, data: enrichedAll });
}

// 5. Gemini Helper for Swapna Shastra & Samudrika
async function callGeminiText(prompt, imageBase64 = null) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const models = (process.env.GEMINI_MODELS || 'gemini-3.5-flash-lite,gemini-3.6-flash,gemini-3.8-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  const parts = [{ text: prompt }];
  if (imageBase64) {
    const cleanB64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: cleanB64 } });
  }

  for (const model of models) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 700 },
          }),
        }
      );
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch (_) { }
  }
  return null;
}

// 6. Swapna Shastra (Dream Interpreter)
async function interpretDream(req, res, next) {
  try {
    const { dreamText, name } = req.body || {};
    if (!dreamText || !dreamText.trim()) {
      return res.status(400).json({ success: false, message: 'Please describe your dream.' });
    }

    const panchang = getTodayPanchang({ date: new Date() });
    const prompt = `You are a Vedic Swapna Shastra scholar. Interpret this dream for ${name || 'the seeker'} based on traditional Indian Swapna Shastra and today's Nakshatra (${panchang.nakshatra}, ${panchang.tithi}).
Dream: "${dreamText}"
Reply clearly in 3 short sections:
1. Shubh / Ashubh Indication (English + Hindi summary)
2. Symbolic Meaning (स्वप्न फल)
3. Simple Morning Remedy (उपाय)`;

    const aiText = await callGeminiText(prompt);
    const interpretation =
      aiText ||
      `1. **Indication:** Your dream reflects active subconscious cleansing under ${panchang.nakshatra} Nakshatra.\n\n2. **Swapna Phal (स्वप्न फल):** Seeing vivid symbols in sleep indicates upcoming mental clarity and transition. Pay attention to intuition over the next 3 days.\n\n3. **Morning Remedy (उपाय):** Wake up calmly, remember your Ishta Devta, offer water to the Sun, and avoid sharing negative dreams until midday.`;

    res.json({
      success: true,
      data: {
        dreamText,
        nakshatra: panchang.nakshatra,
        tithi: panchang.tithi,
        interpretation,
      },
    });
  } catch (err) {
    next(err);
  }
}

// 7. Samudrika Shastra (Face Reading) & Til Vichar (Moleology)
const MOLEOLOGY_LIST = [
  { bodyPart: 'Forehead (Center)', hindi: 'माथे के बीच में तिल', meaning: 'Wisdom, spiritual leadership & sharp intellect.', auspicious: true },
  { bodyPart: 'Right Cheek', hindi: 'दाहिने गाल पर तिल', meaning: 'Strong wealth accumulation & supportive family.', auspicious: true },
  { bodyPart: 'Left Cheek', hindi: 'बाएं गाल पर तिल', meaning: 'Creative expression & emotional sensitivity.', auspicious: true },
  { bodyPart: 'Chin', hindi: 'ठोड़ी पर तिल', meaning: 'Travel lover, diplomatic & steady career growth.', auspicious: true },
  { bodyPart: 'Right Palm', hindi: 'दाहिनी हथेली पर तिल', meaning: 'Self-made financial prosperity & success.', auspicious: true },
  { bodyPart: 'Nose Tip', hindi: 'नाक की नोक पर तिल', meaning: 'Quick-witted, ambitious & decisive nature.', auspicious: true },
  { bodyPart: 'Right Shoulder', hindi: 'दाहिने कंधे पर तिल', meaning: 'Courageous, responsible & protective leader.', auspicious: true },
  { bodyPart: 'Upper Lip', hindi: 'ऊपरी होंठ पर तिल', meaning: 'Charming speech, artistic taste & kindness.', auspicious: true },
];

async function analyzeFaceReading(req, res, next) {
  try {
    const { imageBase64, name, gender } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ success: false, message: 'Face image is required.' });
    }

    const prompt = `You are a master of Indian Samudrika Shastra (Face Reading). Analyze the facial features (forehead, eyebrows, eyes, nose, chin, aura) of ${name || 'the seeker'} (${gender || 'person'}) in the photo.
Give a warm, positive, structured reading in English + Hindi covering:
1. Forehead & Destiny (ललाट व भाग्य)
2. Eyes & Wisdom (नेत्र व बुद्धि)
3. Nose, Chin & Prosperity (नासिका, चिबुक व समृद्धि)
4. Overall Samudrika Aura & Tip`;

    const aiText = await callGeminiText(prompt, imageBase64);
    const reading =
      aiText ||
      `1. **Forehead & Destiny (ललाट व भाग्य):** Balanced proportions indicate strong analytical thinking and steady leadership.\n\n2. **Eyes & Wisdom (नेत्र व बुद्धि):** Bright expression reflects honesty, empathy, and sharp observation.\n\n3. **Prosperity & Chin (समृद्धि):** Well-defined lower face signifies perseverance and long-term stability.\n\n4. **Samudrika Tip:** Smile often and meditate 5 minutes daily to amplify your natural तेज (aura).`;

    res.json({
      success: true,
      data: {
        reading,
        moleology: MOLEOLOGY_LIST,
      },
    });
  } catch (err) {
    next(err);
  }
}

function getMoleology(req, res) {
  res.json({ success: true, data: MOLEOLOGY_LIST });
}

module.exports = {
  getLiveHoraAndChoghadiya,
  getShubhMuhurat,
  getBabyNames,
  getVastuDirections,
  interpretDream,
  analyzeFaceReading,
  getMoleology,
};
