'use strict';

const { getTodayPanchang, getMonthlyPanchangCalendar } = require('../panchang.service');
const { calculateKundli } = require('../astrology.service');
const { getDishaShoolData, detectRegionProfile } = require('./cosmicPhase1.module');

// In-memory cache for yearly holidays calculation
const _holidaysCache = new Map();

// ============================================================================
// 1. DYNAMIC MUHURAT DIRECTIONS (LIVE MAGNETOMETER + GRAH + NAKSHATRA + KUNDLI)
// ============================================================================
const MUHURAT_PURPOSES = [
  { key: 'marriage', label: 'Marriage', labelHi: 'विवाह' },
  { key: 'griha_pravesh', label: 'Griha Pravesh', labelHi: 'गृह प्रवेश' },
  { key: 'vehicle', label: 'Vehicle', labelHi: 'वाहन' },
  { key: 'business', label: 'Business', labelHi: 'व्यापार' },
  { key: 'travel', label: 'Travel', labelHi: 'यात्रा' },
];

const DIRECTIONS_META = {
  N: {
    key: 'N',
    name: 'North (उत्तर)',
    heading: 0,
    grah: 'Mercury (बुध)',
    planetEn: 'Mercury',
    deity: 'Kubera (कुबेर)',
    element: 'Water (जल)',
    bestWork: 'Wealth, accounting, business deals, education, career meetings',
    bestWorkHi: 'धन लाभ, व्यापारिक सौदे, लेखा-जोखा, पढ़ाई और करियर मीटिंग',
    avoidWork: 'Heavy fire/kitchen work or storing waste',
    avoidWorkHi: 'अग्नि कार्य या भारी कबाड़ रखना',
  },
  NE: {
    key: 'NE',
    name: 'North-East (ईशान)',
    heading: 45,
    grah: 'Jupiter (बृहस्पति)',
    planetEn: 'Jupiter',
    deity: 'Shiva / Ishana (ईशान)',
    element: 'Water + Ether',
    bestWork: 'Pooja, meditation, mantra jaap, sankalp, study & spiritual beginnings',
    bestWorkHi: 'पूजा-पाठ, ध्यान, मंत्र जप, संकल्प, विद्या आरंभ व शुभ कार्य',
    avoidWork: 'Disputes, loud machinery or clutter',
    avoidWorkHi: 'विवाद, शोर या गंदगी',
  },
  E: {
    key: 'E',
    name: 'East (पूर्व)',
    heading: 90,
    grah: 'Sun (सूर्य)',
    planetEn: 'Sun',
    deity: 'Indra / Surya',
    element: 'Air (वायु)',
    bestWork: 'Government work, leadership, health, morning prayers & new ventures',
    bestWorkHi: 'सरकारी कार्य, नेतृत्व, स्वास्थ्य, सूर्य अर्घ्य और नया काम शुरू करना',
    avoidWork: 'Negativity or keeping blocked entrance',
    avoidWorkHi: 'अवरुद्ध प्रवेश द्वार या आलस्य',
  },
  SE: {
    key: 'SE',
    name: 'South-East (आग्नेय)',
    heading: 135,
    grah: 'Venus (शुक्र)',
    planetEn: 'Venus',
    deity: 'Agni (अग्नि)',
    element: 'Fire (अग्नि)',
    bestWork: 'Cooking, beauty/creative arts, fashion, hospitality & tech energy',
    bestWorkHi: 'रसोई कार्य, कला, सौंदर्य, रचनात्मक कार्य और ऊर्जा से जुड़े काम',
    avoidWork: 'Water storage or calm sleep',
    avoidWorkHi: 'जल भंडारण या शांत विश्राम',
  },
  S: {
    key: 'S',
    name: 'South (दक्षिण)',
    heading: 180,
    grah: 'Mars (मंगल)',
    planetEn: 'Mars',
    deity: 'Yama (यम)',
    element: 'Earth (पृथ्वी)',
    bestWork: 'Property, real estate, strength training, legal discipline & completion',
    bestWorkHi: 'जमीन-संपत्ति, साहसिक कार्य, व्यायाम व अधूरे काम पूरे करना',
    avoidWork: 'Starting sensitive new vows on Disha Shool days',
    avoidWorkHi: 'दिशा शूल के दिन शुभ यात्रा या नया संकल्प',
  },
  SW: {
    key: 'SW',
    name: 'South-West (नैऋत्य)',
    heading: 225,
    grah: 'Rahu (राहु)',
    planetEn: 'Rahu',
    deity: 'Nirrti',
    element: 'Earth (पृथ्वी)',
    bestWork: 'Long-term planning, stability, mastery, leadership seating & savings',
    bestWorkHi: 'दीर्घकालिक योजना, स्थिरता, बचत और प्रमुख निर्णय',
    avoidWork: 'Open water tanks or rushed financial risks',
    avoidWorkHi: 'जल्दबाजी में आर्थिक जोखिम',
  },
  W: {
    key: 'W',
    name: 'West (पश्चिम)',
    heading: 270,
    grah: 'Saturn (शनि)',
    planetEn: 'Saturn',
    deity: 'Varuna (वरुण)',
    element: 'Space (आकाश)',
    bestWork: 'Discipline, manufacturing, service, foreign trade & finishing tasks',
    bestWorkHi: 'अनुशासन, सेवा कार्य, निर्माण, विदेश व्यापार व लंबित कार्य',
    avoidWork: 'Unethical shortcuts or impulsive promises',
    avoidWorkHi: 'अनैतिक शॉर्टकट या जल्दबाजी के वादे',
  },
  NW: {
    key: 'NW',
    name: 'North-West (वायव्य)',
    heading: 315,
    grah: 'Moon (चन्द्र)',
    planetEn: 'Moon',
    deity: 'Vayu (वायु)',
    element: 'Air (वायु)',
    bestWork: 'Travel, networking, sales, marketing, partnerships & quick movement',
    bestWorkHi: 'यात्रा, मार्केटिंग, बिक्री, साझेदारी और जनसंपर्क',
    avoidWork: 'Expecting permanent stillness in unstable deals',
    avoidWorkHi: 'अस्थिर सौदों में स्थायी भरोसा',
  },
};

const VAAR_BEST_DIR = {
  Monday: { grah: 'Moon (चन्द्र)', dayHi: 'सोमवार', avoid: 'E', best: 'N' },
  Tuesday: { grah: 'Mars (मंगल)', dayHi: 'मंगलवार', avoid: 'N', best: 'S' },
  Wednesday: { grah: 'Mercury (बुध)', dayHi: 'बुधवार', avoid: 'N', best: 'E' },
  Thursday: { grah: 'Jupiter (बृहस्पति)', dayHi: 'गुरुवार', avoid: 'S', best: 'NE' },
  Friday: { grah: 'Venus (शुक्र)', dayHi: 'शुक्रवार', avoid: 'W', best: 'SE' },
  Saturday: { grah: 'Saturn (शनि)', dayHi: 'शनिवार', avoid: 'E', best: 'W' },
  Sunday: { grah: 'Sun (सूर्य)', dayHi: 'रविवार', avoid: 'W', best: 'E' },
};

const NAKSHATRA_BOOST_MAP = {
  Ashwini: { dir: 'E', grah: 'Ketu', work: 'Travel, healing & quick starts' },
  Bharani: { dir: 'S', grah: 'Venus', work: 'Art, creative renewal & decisive finish' },
  Krittika: { dir: 'SE', grah: 'Sun', work: 'Leadership, fire rituals & bold steps' },
  Rohini: { dir: 'N', grah: 'Moon', work: 'Growth, marriage, farming & business' },
  Mrigashira: { dir: 'E', grah: 'Mars', work: 'Property, research & clothing/art' },
  Ardra: { dir: 'SW', grah: 'Rahu', work: 'Deep research, technology & clearing old' },
  Punarvasu: { dir: 'NE', grah: 'Jupiter', work: 'Griha pravesh, vehicle & renewal' },
  Pushya: { dir: 'NE', grah: 'Saturn', work: 'Gold buying, shop opening & pooja' },
  Ashlesha: { dir: 'NW', grah: 'Mercury', work: 'Strategy, healing & spiritual study' },
  Magha: { dir: 'E', grah: 'Ketu', work: 'Ancestral honors, ceremony & authority' },
  'Purva Phalguni': { dir: 'SE', grah: 'Venus', work: 'Celebration, music & partnerships' },
  'Uttara Phalguni': { dir: 'E', grah: 'Sun', work: 'Marriage, contracts & steady careers' },
  Hasta: { dir: 'N', grah: 'Moon', work: 'Skill work, trade & signing contracts' },
  Chitra: { dir: 'S', grah: 'Mars', work: 'Design, architecture & jewellery' },
  Swati: { dir: 'NW', grah: 'Rahu', work: 'Travel, education & new ventures' },
  Vishakha: { dir: 'NE', grah: 'Jupiter', work: 'Determination, vows & business goals' },
  Anuradha: { dir: 'S', grah: 'Saturn', work: 'Friendship, marriage & spiritual vows' },
  Jyeshtha: { dir: 'W', grah: 'Mercury', work: 'Seniority, protection & planning' },
  Mula: { dir: 'SW', grah: 'Ketu', work: 'Root analysis, medicine & truth-seeking' },
  'Purva Ashadha': { dir: 'SE', grah: 'Venus', work: 'Debates, travel & inspiring launches' },
  'Uttara Ashadha': { dir: 'E', grah: 'Sun', work: 'Long-term wins, govt & construction' },
  Shravana: { dir: 'W', grah: 'Moon', work: 'Learning, media & auspicious travel' },
  Dhanishta: { dir: 'S', grah: 'Mars', work: 'Wealth, music & property deals' },
  Shatabhisha: { dir: 'W', grah: 'Rahu', work: 'Healing, science & quiet contemplation' },
  'Purva Bhadrapada': { dir: 'NE', grah: 'Jupiter', work: 'Spiritual discipline & charity' },
  'Uttara Bhadrapada': { dir: 'W', grah: 'Saturn', work: 'Foundations, marriage & deep wisdom' },
  Revati: { dir: 'N', grah: 'Mercury', work: 'Marriage, wealth & charity' },
};

function getMuhuratDirectionsData(params = {}) {
  const lat = parseFloat(params.latitude || params.lat) || 28.6139;
  const lng = parseFloat(params.longitude || params.lng) || 77.2090;
  const placeName = params.placeName || params.placeOfBirth || '';
  const now = new Date();

  const panchang = getTodayPanchang({ date: now, lat, lng, includeChoghadiya: true, placeName });
  const disha = getDishaShoolData({ lat, lng, placeName });
  const vaarMeta = VAAR_BEST_DIR[panchang.dayOfWeek] || VAAR_BEST_DIR.Monday;

  const activeNak = params.nakshatra && NAKSHATRA_BOOST_MAP[params.nakshatra]
    ? params.nakshatra
    : (NAKSHATRA_BOOST_MAP[panchang.nakshatra] ? panchang.nakshatra : 'Rohini');
  const nakInfo = NAKSHATRA_BOOST_MAP[activeNak];

  // Optional personal Kundli enrichment
  let kundli = null;
  const dobMatch = String(params.dateOfBirth || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (dobMatch) {
    try {
      const tob = String(params.timeOfBirth || '12:00').split(':');
      kundli = calculateKundli({
        year: parseInt(dobMatch[1], 10),
        month: parseInt(dobMatch[2], 10),
        day: parseInt(dobMatch[3], 10),
        hour: parseInt(tob[0], 10) || 12,
        minute: parseInt(tob[1], 10) || 0,
        lat,
        lng,
      });
    } catch (_) {}
  }

  const directions = {};
  for (const [key, meta] of Object.entries(DIRECTIONS_META)) {
    let status = 'MADHYA';
    if (key === vaarMeta.avoid) status = 'AVOID';
    else if (key === vaarMeta.best || key === nakInfo.dir) status = 'SHUBH';

    let personalNote = `Ruled by ${meta.planetEn} • Active Tithi: ${panchang.tithi}`;
    if (kundli && Array.isArray(kundli.planetaryPositions)) {
      const pObj = kundli.planetaryPositions.find(
        (p) => String(p.planet || p.name).toLowerCase() === meta.planetEn.toLowerCase()
      );
      if (pObj) {
        personalNote = `Your Kundli: ${meta.planetEn} in ${pObj.sign} (House ${pObj.house})`;
      }
    }

    directions[key] = {
      ...meta,
      status,
      isAvoid: key === vaarMeta.avoid,
      isBest: key === vaarMeta.best || key === nakInfo.dir,
      isChandraSammukh: disha.chandraVaas?.name?.toLowerCase().startsWith(meta.name.toLowerCase().split(' ')[0]),
      personalNote,
    };
  }

  return {
    date: panchang.date,
    todayNakshatra: panchang.nakshatra,
    selectedNakshatra: activeNak,
    tithi: panchang.tithi,
    sunrise: panchang.sunrise,
    sunset: panchang.sunset,
    rahuKaal: panchang.rahuKaal,
    abhijitMuhurat: panchang.abhijitMuhurat,
    vaar: {
      day: `${panchang.dayOfWeek} (${vaarMeta.dayHi})`,
      dayOfWeek: panchang.dayOfWeek,
      grah: vaarMeta.grah,
      avoid: vaarMeta.avoid,
      best: vaarMeta.best,
      parihar: disha.parihar,
      pariharHindi: disha.pariharHindi,
    },
    nakshatraBoost: {
      nakshatra: activeNak,
      ...nakInfo,
    },
    purposes: MUHURAT_PURPOSES,
    nakshatras: Object.keys(NAKSHATRA_BOOST_MAP),
    directions,
    regionProfile: detectRegionProfile(placeName, lat, lng),
  };
}

// ============================================================================
// 2. DYNAMIC 3 MANTRAS ONLY (GAYATRI, NAVKAR, MAHAMRITYUNJAYA — NO SURYA/HANUMAN)
// ============================================================================
const DYNAMIC_MANTRAS = [
  {
    key: 'gayatri',
    title: 'Gayatri Mantra',
    titleHi: 'गायत्री मंत्र',
    text: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    meaning: 'We meditate upon the divine radiance of Savitur; may that supreme light illuminate our intellect.',
    meaningHi: 'हम उस परम तेजस्वी सूर्यदेव (सविता) का ध्यान करते हैं; वह हमारी बुद्धि को सन्मार्ग पर प्रेरित करें।',
    keywords: ['om', 'ॐ', 'bhur', 'भूर', 'savitur', 'dheemahi', 'prachodayat'],
  },
  {
    key: 'navkar',
    title: 'Navkar Mahamantra',
    titleHi: 'णवकार महामंत्र',
    text: 'णमो अरिहंताणं, णमो सिद्धाणं,\nणमो आयरियाणं, णमो उवज्झायाणं,\nणमो लोए सव्वसाहूणं।',
    meaning: 'Salutations to Arihantas, Siddhas, Acharyas, Upadhyayas & all Sadhus.',
    meaningHi: 'अरिहंत, सिद्ध, आचार्य, उपाध्याय और सर्व साधु भगवंतों को नमस्कार।',
    keywords: ['namo', 'णमो', 'नमो', 'arihant', 'siddh', 'navkar'],
  },
  {
    key: 'mahamrityunjaya',
    title: 'Mahamrityunjaya Mantra',
    titleHi: 'महामृत्युंजय मंत्र',
    text: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥',
    meaning: 'We worship the three-eyed Lord Shiva; may He liberate us from fear and suffering.',
    meaningHi: 'हम त्रिनेत्र भगवान शिव की आराधना करते हैं; वे हमें भय और कष्टों से मुक्त कर अमृत प्रदान करें।',
    keywords: ['om', 'ॐ', 'tryambakam', 'yajamahe', 'mrityunjay', 'shiva', 'shiv'],
  },
];

// ============================================================================
// 3. DYNAMIC SACRED E-BOOKS, CHAPTERS, QUIZZES & MUSIC TRACKS (SYNCED TO SQLITE)
// ============================================================================
const DYNAMIC_EBOOKS = [
  {
    id: 'ramayan',
    title: 'Ramayan Saar',
    titleHi: 'रामायण सार',
    author: 'Maharshi Valmiki (Retold)',
    category: 'Itihasa',
    description: 'A concise spiritual retelling of Shri Ram’s journey — dharma, devotion, duty, and victory of light over darkness.',
    descriptionHi: 'श्री राम के जीवन, धर्म, मर्यादा, भक्ति और सत्य की विजय का सरल व प्रेरक सार।',
    accentHex: 0xFFEA580C,
    chapters: [
      {
        chapterNumber: 1,
        title: 'Bal Kand — Birth of Dharma',
        titleHi: 'बाल काण्ड — धर्म का अवतरण',
        durationMinutes: 3,
        content: 'In the radiant city of Ayodhya, King Dasharatha ruled with justice and kindness. After the sacred Putrakameshti Yajna, four luminous princes were born: Ram, Bharata, Lakshmana, and Shatrughna.\n\nIn Mithila, during King Janaka’s swayamvara, Ram lifted and strung Shiva’s mighty bow Pinaka with serene ease, uniting two noble kingdoms through his marriage to Mata Sita.\n\nLesson: True strength never shouts; it stays humble, patient, and rooted in dharma.',
        contentHi: 'अयोध्या नगरी में राजा दशरथ न्याय और करुणा से शासन करते थे। पुत्रकामेष्टि यज्ञ के बाद श्री राम, भरत, लक्ष्मण और शत्रुघ्न का शुभ जन्म हुआ।\n\nमिथिला में राजा जनक के स्वयंवर में श्री राम ने सहज भाव से शिव धनुष पिनाक उठाकर प्रत्यंचा चढ़ाई और माता सीता से विवाह हुआ।\n\nसीख: सच्ची शक्ति अहंकार में नहीं, विनम्रता, धैर्य और धर्म में होती है।',
      },
      {
        chapterNumber: 2,
        title: 'Ayodhya & Aranya Kand — The Grace of Duty',
        titleHi: 'अयोध्या व अरण्य काण्ड — कर्तव्य की मर्यादा',
        durationMinutes: 3,
        content: 'On the eve of coronation, Shri Ram accepted fourteen years of exile with a calm smile to honor his father’s promise. Mata Sita and Lakshmana walked beside him while Bharata humbly ruled using Ram’s padukas.\n\nLesson: Keeping one’s word with pure intent transforms hardship into grace.',
        contentHi: 'राज्याभिषेक की पूर्व संध्या पर पिता के वचन हेतु श्री राम ने मुस्कराते हुए 14 वर्ष का वनवास स्वीकार किया। माता सीता और लक्ष्मण साथ चले तथा भरत ने चरण पादुकाओं से सेवा की।\n\nसीख: वचन पालन और निस्वार्थ प्रेम हर कठिनाई को पावन बना देता है।',
      },
      {
        chapterNumber: 3,
        title: 'Sundar & Yuddha Kand — Devotion & Victory of Light',
        titleHi: 'सुन्दर व युद्ध काण्ड — भक्ति व सत्य की विजय',
        durationMinutes: 4,
        content: 'Hanuman leaped across the ocean with Ram’s name in his heart, comforted Mata Sita, and proved unwavering faith conquers every obstacle. On Vijayadashami dharma triumphed, and Ram’s return to Ayodhya gave the world Deepawali.\n\nLesson: Even in deep darkness, faith, unity, and righteous action always bring the dawn.',
        contentHi: 'हनुमान जी ने राम नाम धारण कर समुद्र लांघा और माता सीता को सांत्वना दी। विजयादशमी पर धर्म की विजय हुई और श्री राम के अयोध्या आगमन से दीपावली का पर्व आरंभ हुआ।\n\nसीख: सच्ची भक्ति और धर्म के साथ अंततः प्रकाश की ही जीत होती है।',
      },
    ],
    quizzes: [
      {
        question: 'What is the name of Lord Shiva’s bow lifted by Shri Ram in Mithila?',
        questionHi: 'मिथिला में श्री राम द्वारा उठाए गए शिव धनुष का क्या नाम था?',
        options: ['Gandiva', 'Pinaka', 'Sharanga', 'Vijaya'],
        optionsHi: ['गांडीव', 'पिनाक', 'शारंग', 'विजय'],
        correctIndex: 1,
        explanation: 'Shri Ram strung Shiva’s mighty bow Pinaka at King Janaka’s swayamvara.',
        explanationHi: 'श्री राम ने राजा जनक के स्वयंवर में शिव धनुष पिनाक पर प्रत्यंचा चढ़ाई थी।',
      },
      {
        question: 'Who placed Shri Ram’s padukas on the throne of Ayodhya?',
        questionHi: 'अयोध्या के सिंहासन पर श्री राम की चरण पादुकाएं किसने रखीं?',
        options: ['Lakshmana', 'Bharata', 'Shatrughna', 'Hanuman'],
        optionsHi: ['लक्ष्मण', 'भरत', 'शत्रुघ्न', 'हनुमान'],
        correctIndex: 1,
        explanation: 'Bharata served humbly from Nandigram with Ram’s padukas as the true symbol of dharma.',
        explanationHi: 'भरत जी ने नंदीग्राम से श्री राम की पादुकाओं को सिंहासन पर रखकर सेवा की।',
      },
      {
        question: 'Which festival celebrates Shri Ram’s return to Ayodhya?',
        questionHi: 'श्री राम के अयोध्या आगमन पर कौन-सा महापर्व मनाया जाता है?',
        options: ['Holi', 'Raksha Bandhan', 'Deepawali', 'Makar Sankranti'],
        optionsHi: ['होली', 'रक्षाबंधन', 'दीपावली', 'मकर संक्रांति'],
        correctIndex: 2,
        explanation: 'Millions of diyas welcomed Ram, Sita, and Lakshmana home on Kartika Amavasya.',
        explanationHi: 'कार्तिक अमावस्या पर श्री राम के स्वागत में दीप जलाकर दीपावली मनाई जाती है।',
      },
      {
        question: 'Who showed unwavering devotion by crossing the ocean for Mata Sita?',
        questionHi: 'माता सीता की खोज में समुद्र लांघने वाले परम भक्त कौन थे?',
        options: ['Sugriva', 'Hanuman', 'Jambavan', 'Vibhishana'],
        optionsHi: ['सुग्रीव', 'हनुमान', 'जाम्बवान', 'विभीषण'],
        correctIndex: 1,
        explanation: 'Hanuman ji’s humility and faith made the impossible leap effortless.',
        explanationHi: 'हनुमान जी ने श्री राम नाम के बल से विशाल समुद्र लांघ लिया था।',
      },
    ],
  },
  {
    id: 'bhagavad_gita',
    title: 'Bhagavad Gita Saar',
    titleHi: 'श्रीमद्भगवद्गीता सार',
    author: 'Veda Vyasa (Essence)',
    category: 'Darshana',
    description: 'Timeless wisdom shared by Shri Krishna to Arjuna on Karma Yoga, steadiness of mind, and fearless living.',
    descriptionHi: 'कर्मयोग, स्थिर बुद्धि और निर्भय जीवन पर श्री कृष्ण द्वारा अर्जुन को दिया गया शाश्वत उपदेश।',
    accentHex: 0xFFEAB308,
    chapters: [
      {
        chapterNumber: 1,
        title: 'Karma Yoga — Action Without Anxiety',
        titleHi: 'कर्मयोग — निष्काम कर्म का सिद्धांत',
        durationMinutes: 3,
        content: 'On Kurukshetra, Shri Krishna revealed Nishkama Karma: perform your sincere duty without being consumed by anxiety over results. Focus on today’s effort and release fear.',
        contentHi: 'कुरुक्षेत्र में श्री कृष्ण ने निष्काम कर्म का संदेश दिया: पूरी लगन से अपना कर्तव्य करें और फल की चिंता छोड़ दें।',
      },
      {
        chapterNumber: 2,
        title: 'Sthitaprajna — The Steady Mind',
        titleHi: 'स्थितप्रज्ञ — शांत व स्थिर बुद्धि',
        durationMinutes: 3,
        content: 'A Sthitaprajna remains calm through praise and criticism, success and delay — like the ocean remaining steady as rivers flow into it.',
        contentHi: 'स्थितप्रज्ञ व्यक्ति सुख-दुख और सफलता-असफलता में समुद्र की तरह शांत व स्थिर रहता है।',
      },
    ],
    quizzes: [
      {
        question: 'What does "Nishkama Karma" mean?',
        questionHi: '"निष्काम कर्म" का क्या अर्थ है?',
        options: ['No work', 'Selfless action without anxiety over results', 'Only prayers', 'Seeking praise'],
        optionsHi: ['काम न करना', 'फल की चिंता के बिना निस्वार्थ कर्म', 'केवल पूजा', 'प्रशंसा की इच्छा'],
        correctIndex: 1,
        explanation: 'Doing your best sincerely without being paralyzed by fear of outcomes.',
        explanationHi: 'परिणाम की चिंता किए बिना पूरी निष्ठा से कर्तव्य करना।',
      },
      {
        question: 'What quality defines a Sthitaprajna?',
        questionHi: 'स्थितप्रज्ञ व्यक्ति की प्रमुख पहचान क्या है?',
        options: ['Anger', 'Steady & calm wisdom', 'Constant worry', 'Ego'],
        optionsHi: ['क्रोध', 'शांत और स्थिर बुद्धि', 'निरंतर चिंता', 'अहंकार'],
        correctIndex: 1,
        explanation: 'Equanimity in both joy and hardship marks a steady mind.',
        explanationHi: 'सुख-दुख दोनों में समभाव रखना ही स्थितप्रज्ञता है।',
      },
    ],
  },
  {
    id: 'shiv_puran',
    title: 'Shiv Mahapuran Saar',
    titleHi: 'शिव महापुराण सार',
    author: 'Vedic Tradition',
    category: 'Purana',
    description: 'Sacred insights on Lord Shiva’s compassion, the twelve Jyotirlingas, Maha Shivratri, and inner stillness.',
    descriptionHi: 'भगवान शिव की करुणा, द्वादश ज्योतिर्लिंग, महाशिवरात्रि और आत्मिक शांति का सार।',
    accentHex: 0xFFC2410C,
    chapters: [
      {
        chapterNumber: 1,
        title: 'Bholenath & Inner Stillness',
        titleHi: 'भोलेनाथ और आत्मिक शांति',
        durationMinutes: 3,
        content: 'Lord Shiva represents pure stillness and effortless compassion. Even a drop of water offered with sincere love pleases Ashutosh — the swiftly pleased one.',
        contentHi: 'भगवान शिव परम शांति और सहज करुणा के प्रतीक हैं। सच्चे भाव से अर्पित एक लोटा जल भी आशुतोष को प्रसन्न कर देता है।',
      },
    ],
    quizzes: [
      {
        question: 'Why is Lord Shiva called "Ashutosh"?',
        questionHi: 'भगवान शिव को "आशुतोष" क्यों कहा जाता है?',
        options: ['Quick to be pleased by pure devotion', 'Lives in ocean', 'Rides a lion', 'Creates wealth'],
        optionsHi: ['सच्ची भक्ति से शीघ्र प्रसन्न होने वाले', 'समुद्र निवासी', 'सिंह सवारी', 'धन दाता'],
        correctIndex: 0,
        explanation: 'Simple love and sincerity immediately earn Shiva’s grace.',
        explanationHi: 'सरल भाव और सच्ची भक्ति से शिवजी तुरंत प्रसन्न होते हैं।',
      },
    ],
  },
  {
    id: 'jain_tattva',
    title: 'Navkar & Ahimsa Saar',
    titleHi: 'णवकार एवं अहिंसा सार',
    author: 'Jain Agama Tradition',
    category: 'Jainism',
    description: 'Core teachings of the 24 Tirthankaras — Ahimsa, Aparigraha, Anekantavada & the universal Navkar Mahamantra.',
    descriptionHi: '24 तीर्थंकरों के मूल सिद्धांत — अहिंसा, अपरिग्रह, अनेकान्तवाद और पावन णवकार महामंत्र।',
    accentHex: 0xFFD97706,
    chapters: [
      {
        chapterNumber: 1,
        title: 'Five Supreme Salutations',
        titleHi: 'पञ्च परमेष्ठी वंदन',
        durationMinutes: 3,
        content: 'The Navkar Mahamantra bows to virtues rather than any single person: Arihantas, Siddhas, Acharyas, Upadhyayas, and all Sadhus. It purifies the soul and fosters universal humility.',
        contentHi: 'णवकार महामंत्र किसी व्यक्ति विशेष को नहीं बल्कि गुणों (अरिहंत, सिद्ध, आचार्य, उपाध्याय व सर्व साधु) को नमस्कार करता है। यह आत्मा की शुद्धि का सर्वोच्च मंत्र है।',
      },
    ],
    quizzes: [
      {
        question: 'Who does the Navkar Mahamantra bow to?',
        questionHi: 'णवकार महामंत्र किन्हें नमस्कार करता है?',
        options: ['Only kings', 'Virtues of Pancha Parameshthi', 'Wealth', 'Planets only'],
        optionsHi: ['केवल राजाओं को', 'पञ्च परमेष्ठी के गुणों को', 'धन को', 'केवल ग्रहों को'],
        correctIndex: 1,
        explanation: 'It reveres the enlightened virtues of Arihants, Siddhas, Acharyas, Upadhyayas & Sadhus.',
        explanationHi: 'यह पञ्च परमेष्ठी के उच्च आत्मिक गुणों का वंदन है।',
      },
    ],
  },
];

const DYNAMIC_MUSIC_TRACKS = [
  {
    id: 'track_gayatri',
    title: 'Gayatri Mantra Chant',
    titleHi: 'गायत्री मंत्र पाठ',
    artist: 'Shree Sacred Library',
    category: 'Mantra',
    durationSeconds: 240,
    chantText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्।',
    frequencyHz: '432 Hz',
  },
  {
    id: 'track_navkar',
    title: 'Navkar Mahamantra',
    titleHi: 'णवकार महामंत्र',
    artist: 'Shree Sacred Library',
    category: 'Mantra',
    durationSeconds: 240,
    chantText: 'णमो अरिहंताणं, णमो सिद्धाणं, णमो आयरियाणं, णमो उवज्झायाणं, णमो लोए सव्वसाहूणं।',
    frequencyHz: '432 Hz',
  },
  {
    id: 'track_maha',
    title: 'Mahamrityunjaya Peace Chant',
    titleHi: 'महामृत्युंजय शांति पाठ',
    artist: 'Shree Sacred Library',
    category: 'Healing',
    durationSeconds: 360,
    chantText: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मा अमृतात्।',
    frequencyHz: '528 Hz',
  },
  {
    id: 'track_shanti',
    title: 'Sarve Bhavantu Sukhinah',
    titleHi: 'सर्वे भवन्तु सुखिनः',
    artist: 'Shree Sacred Library',
    category: 'Evening Prayer',
    durationSeconds: 180,
    chantText: 'सर्वे भवन्तु सुखिनः, सर्वे सन्तु निरामयाः। सर्वे भद्राणि पश्यन्तु, मा कश्चिद्दुःखभाग्भवेत्। ॐ शान्तिः शान्तिः शान्तिः।',
    frequencyHz: '432 Hz',
  },
];

// ============================================================================
// 4. ALL-INDIA DYNAMIC HOLIDAYS & MAJOR FESTIVALS (ANY YEAR VIA SWISS EPHEMERIS)
// ============================================================================
const MAJOR_FESTIVAL_MATCHERS = [
  { match: /^Maha Shivaratri$/i, title: 'Maha Shivratri', titleHi: 'महाशिवरात्रि', category: 'festival', isPublicHoliday: true, description: 'Sacred night dedicated to Lord Shiva.' },
  { match: /^Holika Dahan$/i, title: 'Holika Dahan', titleHi: 'होलिका दहन', category: 'festival', isPublicHoliday: false, description: 'Bonfire eve symbolizing victory of devotion.' },
  { match: /^Holi \(Dhulandi\)$/i, title: 'Holi (Dhulandi)', titleHi: 'होली', category: 'festival', isPublicHoliday: true, description: 'Festival of colors celebrating joy & renewal.' },
  { match: /^(Chaitra Navratri|Gudi Padwa|Ugadi)/i, title: 'Chaitra Navratri / Gudi Padwa', titleHi: 'चैत्र नवरात्रि / गुड़ी पड़वा', category: 'spiritual', isPublicHoliday: false, description: 'Hindu New Year & nine sacred nights of Maa Durga.' },
  { match: /^Rama? Navami$/i, title: 'Ram Navami', titleHi: 'राम नवमी', category: 'festival', isPublicHoliday: true, description: 'Birth anniversary of Maryada Purushottam Shri Ram.' },
  { match: /Mahavir.*(Jayanti|Janma)/i, title: 'Mahavir Jayanti', titleHi: 'महावीर जयंती', category: 'festival', isPublicHoliday: true, description: 'Birth anniversary of 24th Tirthankara Bhagwan Mahavir.' },
  { match: /^Hanuman Jayanti$/i, title: 'Hanuman Jayanti', titleHi: 'हनुमान जयंती', category: 'spiritual', isPublicHoliday: false, description: 'Birth anniversary of Shri Hanuman ji.' },
  { match: /^Akshaya Tritiya$/i, title: 'Akshaya Tritiya', titleHi: 'अक्षय तृतीया', category: 'spiritual', isPublicHoliday: false, description: 'Highly auspicious Abujh Muhurat day for new beginnings.' },
  { match: /^Buddha Purnima$/i, title: 'Buddha Purnima', titleHi: 'बुद्ध पूर्णिमा', category: 'festival', isPublicHoliday: true, description: 'Birth & enlightenment anniversary of Gautam Buddha.' },
  { match: /^Raksha Bandhan$/i, title: 'Raksha Bandhan', titleHi: 'रक्षाबंधन', category: 'festival', isPublicHoliday: true, description: 'Celebrating the sacred bond between siblings.' },
  { match: /^Krishna Janmashtami$/i, title: 'Krishna Janmashtami', titleHi: 'श्री कृष्ण जन्माष्टमी', category: 'festival', isPublicHoliday: true, description: 'Midnight celebration of Bhagwan Shri Krishna’s birth.' },
  { match: /^Ganesh Chaturthi$/i, title: 'Ganesh Chaturthi', titleHi: 'गणेश चतुर्थी', category: 'festival', isPublicHoliday: true, description: 'Ten-day celebration welcoming Lord Ganesha.' },
  { match: /^Sharad Navratri/i, title: 'Sharad Navratri Begins', titleHi: 'शारदीय नवरात्रि प्रारंभ', category: 'spiritual', isPublicHoliday: false, description: 'Nine divine nights worshipping Maa Durga.' },
  { match: /^(Vijayadashami|Dussehra)$/i, title: 'Dussehra (Vijayadashami)', titleHi: 'दशहरा (विजयादशमी)', category: 'festival', isPublicHoliday: true, description: 'Triumph of dharma over adharma.' },
  { match: /^Karwa Chauth$/i, title: 'Karwa Chauth', titleHi: 'करवा चौथ', category: 'spiritual', isPublicHoliday: false, description: 'Sacred fast for love, longevity & family harmony.' },
  { match: /^Dhanteras$/i, title: 'Dhanteras', titleHi: 'धनतेरस', category: 'festival', isPublicHoliday: false, description: 'Auspicious start of Diwali honoring Dhanvantari & Lakshmi.' },
  { match: /^(Diwali|Lakshmi Puja)$/i, title: 'Diwali (Deepawali)', titleHi: 'दीपावली', category: 'festival', isPublicHoliday: true, description: 'Festival of lights celebrating Shri Ram’s return & Maa Lakshmi.' },
  { match: /^Govardhan Puja$/i, title: 'Govardhan Puja', titleHi: 'गोवर्धन पूजा', category: 'festival', isPublicHoliday: false, description: 'Gratitude festival honoring nature & Shri Krishna.' },
  { match: /^Chhath Puja$/i, title: 'Chhath Puja', titleHi: 'छठ पूजा', category: 'festival', isPublicHoliday: false, description: 'Sacred solar festival thanking Surya Dev & Chhathi Maiya.' },
  { match: /^Guru Nanak Jayanti$/i, title: 'Guru Nanak Jayanti', titleHi: 'गुरु नानक जयंती', category: 'festival', isPublicHoliday: true, description: 'Birth anniversary of Guru Nanak Dev ji.' },
];

function getTodayIsoIST() {
  const ist = new Date(Date.now() + 5.5 * 3600000);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDaysIso(targetIso, todayIso) {
  const [ty, tm, td] = targetIso.split('-').map(Number);
  const [cy, cm, cd] = todayIso.split('-').map(Number);
  const a = Date.UTC(ty, tm - 1, td);
  const b = Date.UTC(cy, cm - 1, cd);
  return Math.round((a - b) / 86400000);
}

function getAllIndiaHolidays(year, options = {}) {
  const y = parseInt(year, 10) || new Date().getFullYear();
  const lat = parseFloat(options.lat) || 28.6139;
  const lng = parseFloat(options.lng) || 77.2090;
  const includePast = options.includePast === true;
  const cacheKey = `holidays_full_${y}_${Math.round(lat)}_${Math.round(lng)}`;

  let fullList = _holidaysCache.get(cacheKey);
  if (!fullList) {
    const fixed = [
      { date: `${y}-01-01`, title: "New Year's Day", titleHi: 'नव वर्ष दिवस', category: 'national', isPublicHoliday: false, description: 'Gregorian New Year celebration across India.' },
      { date: `${y}-01-14`, title: 'Makar Sankranti / Pongal', titleHi: 'मकर संक्रांति / पोंगल', category: 'festival', isPublicHoliday: true, description: 'Harvest festival marking the Sun’s northward journey (Uttarayan).' },
      { date: `${y}-01-26`, title: 'Republic Day', titleHi: 'गणतंत्र दिवस', category: 'national', isPublicHoliday: true, description: 'National holiday honoring the Constitution of India.' },
      { date: `${y}-04-14`, title: 'Ambedkar Jayanti / Baisakhi', titleHi: 'अम्बेडकर जयंती / बैसाखी', category: 'national', isPublicHoliday: true, description: 'Birth anniversary of Dr. B. R. Ambedkar & harvest festival.' },
      { date: `${y}-05-01`, title: 'Labour Day / Maharashtra Day', titleHi: 'मज़दूर दिवस', category: 'national', isPublicHoliday: false, description: 'International Workers’ Day observed across states.' },
      { date: `${y}-08-15`, title: 'Independence Day', titleHi: 'स्वतंत्रता दिवस', category: 'national', isPublicHoliday: true, description: 'National holiday celebrating India’s independence in 1947.' },
      { date: `${y}-10-02`, title: 'Gandhi Jayanti', titleHi: 'गांधी जयंती', category: 'national', isPublicHoliday: true, description: 'Birth anniversary of Mahatma Gandhi — Day of Non-Violence.' },
      { date: `${y}-12-25`, title: 'Christmas Day', titleHi: 'क्रिसमस', category: 'festival', isPublicHoliday: true, description: 'Celebration of the birth of Jesus Christ.' },
    ];

    const foundTitles = new Set(fixed.map((h) => h.title));
    const dynamic = [];

    for (let m = 1; m <= 12; m++) {
      const cal = getMonthlyPanchangCalendar(y, m, { lat, lng, calendarType: null });
      for (const day of (cal.days || [])) {
        const fests = [
          ...(Array.isArray(day.festivals) ? day.festivals : []),
          ...Object.values(day.calendarFestivals || {}).flat(),
        ];
        for (const festName of fests) {
          const clean = String(festName).trim();
          for (const rule of MAJOR_FESTIVAL_MATCHERS) {
            if (rule.match.test(clean) && !foundTitles.has(rule.title)) {
              foundTitles.add(rule.title);
              dynamic.push({
                date: day.date,
                title: rule.title,
                titleHi: rule.titleHi,
                category: rule.category,
                isPublicHoliday: rule.isPublicHoliday,
                description: rule.description,
                tithi: day.tithi || '',
              });
            }
          }
        }
      }
    }

    fullList = [...fixed, ...dynamic].sort((a, b) => a.date.localeCompare(b.date));
    _holidaysCache.set(cacheKey, fullList);
  }

  const todayIso = getTodayIsoIST();
  const list = includePast
    ? fullList.map((h) => ({ ...h, daysLeft: diffDaysIso(h.date, todayIso) }))
    : fullList
        .filter((h) => h.date >= todayIso)
        .map((h) => ({ ...h, daysLeft: diffDaysIso(h.date, todayIso) }));

  return {
    year: y,
    today: todayIso,
    upcomingOnly: !includePast,
    engine: 'Swiss Ephemeris (Drik Ganita)',
    totalCount: list.length,
    holidays: list,
  };
}

module.exports = {
  getMuhuratDirectionsData,
  MUHURAT_PURPOSES,
  DYNAMIC_MANTRAS,
  DYNAMIC_EBOOKS,
  DYNAMIC_MUSIC_TRACKS,
  getAllIndiaHolidays,
};
