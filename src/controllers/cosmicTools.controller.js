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

// 2. Shubh Muhurat Finder
const MUHURAT_RULES = {
  marriage: {
    title: 'Vivah (Marriage) Muhurat',
    goodNakshatras: ['Rohini', 'Mrigashira', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Mula', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Trayodashi'],
    bestWindow: '07:15 AM - 10:45 AM & 06:30 PM - 09:15 PM',
  },
  griha_pravesh: {
    title: 'Griha Pravesh (Housewarming)',
    goodNakshatras: ['Rohini', 'Mrigashira', 'Uttara Phalguni', 'Chitra', 'Anuradha', 'Uttara Ashadha', 'Dhanishta', 'Uttara Bhadrapada', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Trayodashi'],
    bestWindow: '08:00 AM - 11:30 AM',
  },
  vehicle: {
    title: 'Vehicle Purchase (Vahan Muhurat)',
    goodNakshatras: ['Ashwini', 'Rohini', 'Punarvasu', 'Pushya', 'Hasta', 'Swati', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Revati'],
    goodTithis: ['Pratipada', 'Tritiya', 'Panchami', 'Shashthi', 'Dashami', 'Ekadashi', 'Trayodashi'],
    bestWindow: '09:15 AM - 12:15 PM',
  },
  business: {
    title: 'New Business / Shop Opening',
    goodNakshatras: ['Ashwini', 'Rohini', 'Punarvasu', 'Pushya', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi', 'Purnima'],
    bestWindow: '09:30 AM - 12:00 PM (Labh / Amrit)',
  },
  travel: {
    title: 'Auspicious Yatra (Travel)',
    goodNakshatras: ['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Anuradha', 'Shravana', 'Dhanishta', 'Revati'],
    goodTithis: ['Dwitiya', 'Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi'],
    bestWindow: '06:45 AM - 09:30 AM',
  },
};

async function getShubhMuhurat(req, res, next) {
  try {
    const purpose = (req.query.purpose || 'business').toLowerCase();
    const rule = MUHURAT_RULES[purpose] || MUHURAT_RULES.business;
    const now = new Date();
    const year = parseInt(req.query.year, 10) || now.getFullYear();
    const month = parseInt(req.query.month, 10) || (now.getMonth() + 1);
    const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
    const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;

    const cal = getMonthlyPanchangCalendar(year, month, { lat, lng, calendarType: 'vikramPurnimanta' });
    const auspiciousDays = [];

    for (const d of cal.days) {
      const tithiName = (d.tithi || '').split(' ')[0];
      const isAmavasya = (d.tithi || '').includes('Amavasya');
      if (isAmavasya) continue;

      const nakMatch = rule.goodNakshatras.includes(d.nakshatra);
      const tithiMatch = rule.goodTithis.includes(tithiName);

      if (nakMatch || tithiMatch) {
        const score = (nakMatch ? 55 : 25) + (tithiMatch ? 40 : 15);
        auspiciousDays.push({
          date: d.date,
          day: d.day,
          tithi: d.tithi,
          nakshatra: d.nakshatra,
          sunrise: d.sunrise,
          sunset: d.sunset,
          bestWindow: rule.bestWindow,
          score: Math.min(98, score),
          reason: `${nakMatch ? 'Shubh Nakshatra (' + d.nakshatra + ')' : 'Favourable Day'}${tithiMatch ? ' • Auspicious Tithi (' + tithiName + ')' : ''}`,
        });
      }
    }

    auspiciousDays.sort((a, b) => b.score - a.score);

    res.json({
      success: true,
      data: {
        purpose,
        title: rule.title,
        year,
        month,
        totalFound: auspiciousDays.length,
        muhurats: auspiciousDays.slice(0, 12),
      },
    });
  } catch (err) {
    next(err);
  }
}

// 3. Baby Name Finder (Nakshatra Pada Based)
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

const NAME_DB = [
  { name: 'Aarav', gender: 'boy', meaning: 'Peaceful, Musical Note', origin: 'Sanskrit' },
  { name: 'Advait', gender: 'boy', meaning: 'Unique, Non-dual Soul', origin: 'Sanskrit' },
  { name: 'Ananya', gender: 'girl', meaning: 'Matchless, Unique', origin: 'Sanskrit' },
  { name: 'Aadhya', gender: 'girl', meaning: 'First Power, Goddess Durga', origin: 'Sanskrit' },
  { name: 'Arjun', gender: 'boy', meaning: 'Bright, Shining, Pandava Hero', origin: 'Vedic' },
  { name: 'Bhavya', gender: 'girl', meaning: 'Grand, Magnificent', origin: 'Jain/Sanskrit' },
  { name: 'Chaitanya', gender: 'boy', meaning: 'Consciousness, Life Force', origin: 'Vedic' },
  { name: 'Charvi', gender: 'girl', meaning: 'Beautiful Woman', origin: 'Sanskrit' },
  { name: 'Devansh', gender: 'boy', meaning: 'Part of the Divine', origin: 'Vedic' },
  { name: 'Divya', gender: 'girl', meaning: 'Divine Lustre', origin: 'Sanskrit' },
  { name: 'Gaurav', gender: 'boy', meaning: 'Honor, Pride', origin: 'Sanskrit' },
  { name: 'Harshil', gender: 'boy', meaning: 'Joyful, Cheerful', origin: 'Jain/Sanskrit' },
  { name: 'Ishaan', gender: 'boy', meaning: 'Sun, Lord Shiva, North-East', origin: 'Vedic' },
  { name: 'Jainam', gender: 'boy', meaning: 'Victorious, Follower of Jainism', origin: 'Jain' },
  { name: 'Jinal', gender: 'girl', meaning: 'Victory of Soul', origin: 'Jain' },
  { name: 'Kavya', gender: 'girl', meaning: 'Poetry in Motion', origin: 'Sanskrit' },
  { name: 'Kian', gender: 'boy', meaning: 'Grace of God, Ancient King', origin: 'Modern/Sanskrit' },
  { name: 'Lavanya', gender: 'girl', meaning: 'Grace, Beauty', origin: 'Sanskrit' },
  { name: 'Manan', gender: 'boy', meaning: 'Deep Thought, Meditation', origin: 'Jain/Vedic' },
  { name: 'Meera', gender: 'girl', meaning: 'Devotee of Krishna, Ocean', origin: 'Vedic' },
  { name: 'Moksh', gender: 'boy', meaning: 'Liberation, Salvation', origin: 'Jain/Vedic' },
  { name: 'Mudit', gender: 'boy', meaning: 'Happy, Joyful, Content', origin: 'Sanskrit' },
  { name: 'Myra', gender: 'girl', meaning: 'Beloved, Admirable', origin: 'Modern' },
  { name: 'Naman', gender: 'boy', meaning: 'Salutation, Respectful', origin: 'Jain/Sanskrit' },
  { name: 'Navya', gender: 'girl', meaning: 'New, Praiseworthy', origin: 'Sanskrit' },
  { name: 'Ojas', gender: 'boy', meaning: 'Vitality, Brilliance', origin: 'Vedic' },
  { name: 'Parth', gender: 'boy', meaning: 'Prince, Arjuna', origin: 'Vedic' },
  { name: 'Prisha', gender: 'girl', meaning: 'Beloved, God\'s Gift', origin: 'Sanskrit' },
  { name: 'Raghav', gender: 'boy', meaning: 'Descendant of Raghu (Rama)', origin: 'Vedic' },
  { name: 'Reya', gender: 'girl', meaning: 'Graceful, Singer', origin: 'Modern' },
  { name: 'Rishabh', gender: 'boy', meaning: 'Superior, First Tirthankara', origin: 'Jain/Vedic' },
  { name: 'Saanvi', gender: 'girl', meaning: 'Goddess Lakshmi', origin: 'Sanskrit' },
  { name: 'Samyak', gender: 'boy', meaning: 'Righteous, Complete', origin: 'Jain' },
  { name: 'Shaurya', gender: 'boy', meaning: 'Bravery, Valor', origin: 'Sanskrit' },
  { name: 'Siya', gender: 'girl', meaning: 'Goddess Sita', origin: 'Vedic' },
  { name: 'Tanvi', gender: 'girl', meaning: 'Delicate, Beautiful', origin: 'Sanskrit' },
  { name: 'Tejas', gender: 'boy', meaning: 'Radiance, Sharpness', origin: 'Vedic' },
  { name: 'Vansh', gender: 'boy', meaning: 'Lineage, Future Generation', origin: 'Sanskrit' },
  { name: 'Vedant', gender: 'boy', meaning: 'Ultimate Wisdom of Vedas', origin: 'Vedic' },
  { name: 'Vihaana', gender: 'girl', meaning: 'Morning Ray, Dawn', origin: 'Sanskrit' },
  { name: 'Vivaan', gender: 'boy', meaning: 'Rays of Rising Sun', origin: 'Sanskrit' },
  { name: 'Yashvi', gender: 'girl', meaning: 'Fame, Glorious', origin: 'Jain/Sanskrit' },
];

async function getBabyNames(req, res, next) {
  try {
    const dob = req.query.dateOfBirth ? new Date(req.query.dateOfBirth) : new Date();
    const tob = (req.query.timeOfBirth || '12:00').split(':');
    const hour = parseInt(tob[0], 10) || 12;
    const minute = parseInt(tob[1], 10) || 0;
    const lat = parseFloat(req.query.latitude || req.query.lat) || 28.6139;
    const lng = parseFloat(req.query.longitude || req.query.lng) || 77.2090;
    const gender = (req.query.gender || 'all').toLowerCase();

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

    const filtered = NAME_DB.filter((n) => gender === 'all' || n.gender === gender);
    const matching = filtered.filter((n) =>
      syllables.some((s) => n.name.toLowerCase().startsWith(s[0].toLowerCase()))
    );
    const finalNames = matching.length >= 6 ? matching : [...matching, ...filtered.filter((n) => !matching.includes(n))].slice(0, 14);

    res.json({
      success: true,
      data: {
        nakshatra: nak,
        pada,
        moonSign: kundli.moonSign,
        allPadaSyllables: syllables,
        recommendedAkshar,
        names: finalNames,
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
  if (dir && VASTU_DIRECTIONS[dir]) {
    return res.json({ success: true, data: VASTU_DIRECTIONS[dir] });
  }
  return res.json({ success: true, data: VASTU_DIRECTIONS });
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
    } catch (_) {}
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
