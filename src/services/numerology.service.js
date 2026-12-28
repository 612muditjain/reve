const sweph = require('sweph');
const numerologyTemplateService = require('./numerologyTemplate.service');

// ============================================================================
// SWISS EPHEMERIS CONSTANTS
// ============================================================================
const SE_SUN = 0;
const SE_MOON = 1;
const SE_MERCURY = 2;
const SE_VENUS = 3;
const SE_MARS = 4;
const SE_JUPITER = 5;
const SE_SATURN = 6;
const SE_TRUE_NODE = 11;

const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;

const ZODIAC_SIGNS = [
  'Aries (मेष)', 'Taurus (वृषभ)', 'Gemini (मिथुन)', 'Cancer (कर्क)',
  'Leo (सिंह)', 'Virgo (कन्या)', 'Libra (तुला)', 'Scorpio (वृश्चिक)',
  'Sagittarius (धनु)', 'Capricorn (मकर)', 'Aquarius (कुंभ)', 'Pisces (मीन)'
];

// ============================================================================
// FALLBACK DATA — only used if DB has no records
// ============================================================================

const FALLBACK_NUMBER_PLANETS = {
  1: { name: 'Sun (सूर्य)', swephId: SE_SUN, element: 'Water (जल)', nature: 'Royal, Leadership, Soul, Authority' },
  2: { name: 'Moon (चंद्र)', swephId: SE_MOON, element: 'Earth (पृथ्वी)', nature: 'Intuition, Mind, Grace, Sensitivity' },
  3: { name: 'Jupiter (गुरु)', swephId: SE_JUPITER, element: 'Wood (काष्ठ)', nature: 'Wisdom, Knowledge, Expansion, Dharma' },
  4: { name: 'Rahu (राहु)', swephId: SE_TRUE_NODE, element: 'Wood (काष्ठ)', nature: 'Discipline, Strategy, Wealth, Intellect' },
  5: { name: 'Mercury (बुध)', swephId: SE_MERCURY, element: 'Earth (पृथ्वी)', nature: 'Balance, Communication, Commerce, Adaptability' },
  6: { name: 'Venus (शुक्र)', swephId: SE_VENUS, element: 'Metal (धातु)', nature: 'Luxury, Friends, Relationships, Beauty' },
  7: { name: 'Ketu (केतु)', swephId: 'KETU_DERIVED', element: 'Metal (धातु)', nature: 'Research, Occult, Spirituality, Creativity' },
  8: { name: 'Saturn (शनि)', swephId: SE_SATURN, element: 'Earth (पृथ्वी)', nature: 'Patience, Hard Work, Justice, Real Estate' },
  9: { name: 'Mars (मंगल)', swephId: SE_MARS, element: 'Fire (अग्नि)', nature: 'Courage, Energy, Fame, Humanitarian Drive' },
};

const FALLBACK_COMPATIBILITY_MATRIX = {
  1: { friendly: [1, 2, 3, 5, 9], neutral: [4, 7], enemy: [6, 8], color: 'Golden Yellow, Orange', direction: 'East' },
  2: { friendly: [1, 3, 2], neutral: [7, 9], enemy: [4, 5, 8], color: 'Silver White, Cream', direction: 'North-West' },
  3: { friendly: [1, 2, 3, 9], neutral: [5, 7], enemy: [6], color: 'Yellow, Saffron', direction: 'North-East' },
  4: { friendly: [5, 6, 7, 8], neutral: [1], enemy: [2, 9], color: 'Electric Blue, Grey', direction: 'South-West' },
  5: { friendly: [1, 5, 6], neutral: [3, 8, 9], enemy: [2], color: 'Emerald Green, Pastel', direction: 'North' },
  6: { friendly: [4, 5, 6, 7, 8], neutral: [1, 9], enemy: [3], color: 'Royal Blue, White, Pink', direction: 'South-East' },
  7: { friendly: [1, 4, 6], neutral: [2, 3, 5], enemy: [8, 9], color: 'Smoke Grey, Multi-color', direction: 'North-West' },
  8: { friendly: [4, 5, 6], neutral: [3, 7], enemy: [1, 2], color: 'Dark Blue, Black', direction: 'West' },
  9: { friendly: [1, 2, 3], neutral: [6, 7], enemy: [4, 5], color: 'Crimson Red, Rose', direction: 'South' },
};

const FALLBACK_MISSING_NUMBER_REMEDIES = {
  1: {
    planet: 'Sun (सूर्य)',
    element: 'Water (उत्तर दिशा - North)',
    impact: 'करियर में दिशाहीनता, आत्मविश्वास की कमी, वाणी में संकोच या सरकारी कार्यों में अड़चनें।',
    remedyTitle: 'सूर्य उपासना एवं जल तत्व सक्रियण',
    upay: [
      'तांबे के लोटे से प्रतिदिन प्रातः सूर्य देव को जल (अर्घ्य) अर्पित करें।',
      'घर की उत्तर दिशा (North) में जल का फव्वारा या बहते पानी का चित्र लगाएं।',
      'रूबी (माणिक्य) या सूर्य यंत्र धारण करें।',
    ],
  },
  2: {
    planet: 'Moon (चंद्र)',
    element: 'Earth (दक्षिण-पश्चिम - South-West)',
    impact: 'भावनात्मक अस्थिरता, रिश्तों में कड़वाहट, अधीरता एवं माता के स्वास्थ्य में चिंता।',
    remedyTitle: 'चंद्र शांति एवं दक्षिण-पश्चिम स्थिरता',
    upay: [
      'पूर्णिमा के दिन चंद्र दर्शन करें और चांदी का छल्ला या मोती धारण करें।',
      'माता अथवा मातृ-तुल्य स्त्रियों का नित्य आशीर्वाद लें।',
      'घर के दक्षिण-पश्चिम कोने में क्रिस्टल बॉल अथवा गुलाबी क्वार्ट्ज रखें।',
    ],
  },
  3: {
    planet: 'Jupiter (गुरु)',
    element: 'Wood (पूर्व दिशा - East)',
    impact: 'ज्ञान, विवेक में कमी, बड़ों का मार्गदर्शन न मिलना, आर्थिक प्रगति में ठहराव।',
    remedyTitle: 'बृहस्पति देव एवं काष्ठ तत्व जागरण',
    upay: [
      'तुलसी की माला धारण करें अथवा ईशान कोण में तुलसी का पौधा लगाएं।',
      'गुरुवार के दिन पीले वस्त्र धारण करें और बेसन के लड्डू का दान करें।',
      'पूर्व दिशा (East) में हरे पौधे अथवा काष्ठ की सुंदर कलाकृति लगाएं।',
    ],
  },
  4: {
    planet: 'Rahu (राहु)',
    element: 'Wood (दक्षिण-पूर्व - South-East)',
    impact: 'वित्तीय अनुशासन की कमी, संचित धन का रुकना, अचानक हानि एवं अव्यवस्थित सोच।',
    remedyTitle: 'ग्रीन एवेंट्यूरिन एवं दक्षिण-पूर्व वास्तु उपाय',
    upay: [
      'अपने पास हमेशा एक हरे रंग का पेन या ग्रीन एवेंट्यूरिन ब्रेसलेट रखें।',
      'घर के दक्षिण-पूर्व (आग्नेय कोण) में हरीतिमा या बांस का पौधा (Lucky Bamboo) लगाएं।',
      'भैरव जी की आराधना करें और पक्षियों को सात तरह का अनाज (सप्तधान्य) डालें।',
    ],
  },
  5: {
    planet: 'Mercury (बुध)',
    element: 'Earth (ब्रह्मस्थान - Center)',
    impact: 'जीवन में असंतुलन, व्यापार में हानि, निर्णय लेने में असमंजस, वाणी दोष।',
    remedyTitle: 'बुध ग्रह एवं ब्रह्मस्थान संतुलन',
    upay: [
      'घर के केंद्रीय स्थान (ब्रह्मस्थान) को हमेशा स्वच्छ और हल्का रखें।',
      'हाथ में पीले सिट्रीन (Citrine) का ब्रेसलेट अथवा पन्ना धारण करें।',
      'गाय को बुधवार के दिन हरा चारा खिलाएं और गायत्री मंत्र का जाप करें।',
    ],
  },
  6: {
    planet: 'Venus (शुक्र)',
    element: 'Metal (उत्तर-पश्चिम - North-West)',
    impact: 'सुख-सुविधाओं में कमी, मददगार मित्रों का अभाव, दांपत्य में मधुरता की कमी।',
    remedyTitle: 'शुक्र देव एवं मेटल तत्व उपचार',
    upay: [
      'हाथ में सुनहरी धातु की घड़ी (Golden/Silver Metal Watch) पहनें।',
      'उत्तर-पश्चिम दिशा में मेटल का विंड चाइम (6 रॉड्स वाला) लगाएं।',
      'सुगंधित इत्र का प्रयोग करें और शुक्रवार को सफेद वस्तुओं (खीर, चावल) का दान करें।',
    ],
  },
  7: {
    planet: 'Ketu (केतु)',
    element: 'Metal (पश्चिम दिशा - West)',
    impact: 'संतान संबंधी चिंताएं, ध्यान का अभाव, आध्यात्मिक निराशा एवं विश्वासघात।',
    remedyTitle: 'केतु शांति एवं पश्चिम दिशा सक्रियण',
    upay: [
      'सफेद और काले तिल मिलाकर बहते जल में प्रवाहित करें।',
      'आवारा श्वानों (Dogs) को रोटी अथवा भोजन कराएं।',
      'घर की पश्चिम दिशा में सफेद क्रिस्टल या चांदी का सिक्का रखें।',
    ],
  },
  8: {
    planet: 'Saturn (शनि)',
    element: 'Earth (उत्तर-पूर्व - North-East)',
    impact: 'निर्णय लेने में जल्दबाजी, धैर्य की कमी, संपत्ति विवाद, अनुशासनहीनता।',
    remedyTitle: 'शनि देव कृपा एवं उत्तर-पूर्व शुद्धि',
    upay: [
      'शनिवार के दिन सरसों के तेल का दीपक पीपल के वृक्ष के नीचे जलाएं।',
      'उत्तर-पूर्व (ईशान कोण) को जल एवं क्रिस्टल लोटस से सुसज्जित रखें।',
      'नीले अथवा गहरे रंग का धागा या एमेथिस्ट (Amethyst) क्रिस्टल धारण करें।',
    ],
  },
  9: {
    planet: 'Mars (मंगल)',
    element: 'Fire (दक्षिण दिशा - South)',
    impact: 'उत्साह की कमी, समाज में प्रतिष्ठा न मिलना, क्रोध या शारीरिक ऊर्जा की न्यूनता।',
    remedyTitle: 'मंगल देव एवं अग्नि तत्व जागरण',
    upay: [
      'प्रतिदिन हनुमान चालीसा का पाठ करें और सिंदूर का तिलक लगाएं।',
      'दक्षिण दिशा (South) में लाल बल्ब या तांबे का पिरामिड स्थापित करें।',
      'हाथ में लाल मोली या कॉपर (तांबा) का कड़ा धारण करें।',
    ],
  },
};

const FALLBACK_LO_SHU_PLANES = [
  {
    id: 'mental_plane',
    name: 'Mental Plane (मानसिक तल)',
    hindiName: 'मानसिक विचार तल (Mental Plane)',
    numbers: [4, 9, 2],
    type: 'Horizontal (क्षैतिज रेखा)',
    area: 'Memory, Intellect, Logical Reasoning, Analysis',
    meaning: 'यह तल व्यक्ति की सोचने की क्षमता, याददाश्त और मानसिक तीक्ष्णता को दर्शाता है। 4 (राहु), 9 (मंगल), 2 (चंद्र) मिलकर उत्कृष्ट तार्किक क्षमता प्रदान करते हैं।',
  },
  {
    id: 'emotional_plane',
    name: 'Emotional / Heart Plane (भावनात्मक तल)',
    hindiName: 'हृदय एवं आत्मिक तल (Heart Plane)',
    numbers: [3, 5, 7],
    type: 'Horizontal (क्षैतिज रेखा)',
    area: 'Feelings, Intuition, Heart Wisdom, Spiritual Devotion',
    meaning: 'यह तल हृदय, संवेदनशीलता, अंतर्ज्ञान और आत्मिक संतुलन को दर्शाता है। 3 (गुरु), 5 (बुध), 7 (केतु) व्यक्ति को दयालु, सच्चा मित्र और अंतर्दृष्टि से परिपूर्ण बनाते हैं।',
  },
  {
    id: 'practical_plane',
    name: 'Practical Plane (व्यावहारिक तल)',
    hindiName: 'व्यावहारिक कर्म तल (Practical Plane)',
    numbers: [8, 1, 6],
    type: 'Horizontal (क्षैतिज रेखा)',
    area: 'Execution, Financial Acumen, Business, Ground Realities',
    meaning: 'यह तल जीवन में व्यावहारिक समझ, वित्तीय प्रबंधन और भौतिक सफलता का प्रतीक है। 8 (शनि), 1 (सूर्य), 6 (शुक्र) मिलकर व्यक्ति को यथार्थवादी, मेहनती और धनवान बनाते हैं।',
  },
  {
    id: 'thought_plane',
    name: 'Thought / Vision Plane (विचार तल)',
    hindiName: 'योजना एवं विचार तल (Thought Plane)',
    numbers: [4, 3, 8],
    type: 'Vertical (लंबवत रेखा)',
    area: 'Planning, Foresight, Strategy, Architectural Vision',
    meaning: 'यह तल भविष्य की दूरदृष्टि और योजना बनाने की शक्ति देता है। 4, 3, 8 की उपस्थिति वाले जातक महान रणनीतिकार, विचारक और प्रशासक होते हैं।',
  },
  {
    id: 'will_plane',
    name: 'Willpower Plane (इच्छाशक्ति तल)',
    hindiName: 'अटूट इच्छाशक्ति तल (Will Plane)',
    numbers: [9, 5, 1],
    type: 'Vertical (लंबवत रेखा)',
    area: 'Determination, Grit, Perseverance, Unstoppable Drive',
    meaning: 'यह ग्रिड का सबसे शक्तिशाली तल है। 9, 5, 1 की पूर्ण उपस्थिति व्यक्ति को किसी भी परिस्थिति में न झुकने वाली अदम्य इच्छाशक्ति और विजय प्रदान करती है।',
  },
  {
    id: 'action_plane',
    name: 'Action Plane (कर्म तल)',
    hindiName: 'क्रियान्वयन एवं कर्म तल (Action Plane)',
    numbers: [2, 7, 6],
    type: 'Vertical (लंबवत रेखा)',
    area: 'Execution, Fast Reflexes, Dynamic Action, Public Relations',
    meaning: 'यह तल योजनाओं को तत्काल कर्म में बदलने की क्षमता दर्शाता है। 2, 7, 6 वाले व्यक्ति सोचने में अधिक समय व्यर्थ नहीं करते, बल्कि तुरंत कार्य संपन्न करते हैं।',
  },
  {
    id: 'raj_yoga_plane',
    name: 'Golden Raj Yoga (स्वर्ण राजयोग)',
    hindiName: 'स्वर्ण राजयोग तल (Golden Line of Success)',
    numbers: [4, 5, 6],
    type: 'Diagonal (विकर्ण योग)',
    area: 'Supreme Prosperity, Royal Fame, Wealth, VIP Status',
    meaning: 'लो शू ग्रिड का सबसे दुर्लभ और शुभ राजयोग। 4 (राहु-धन), 5 (बुध-व्यापार), 6 (शुक्र-विलासिता) मिलकर व्यक्ति को जीवन में अकूत संपदा, ऐश्वर्य और उच्च सामाजिक सम्मान प्रदान करते हैं।',
  },
  {
    id: 'property_yoga_plane',
    name: 'Silver / Property Yoga (रजत संपत्ति योग)',
    hindiName: 'रजत भूमि-संपत्ति योग (Silver Plane)',
    numbers: [2, 5, 8],
    type: 'Diagonal (विकर्ण योग)',
    area: 'Real Estate, Land Assets, Stability, Deep Patience',
    meaning: 'यह योग पृथ्वी तत्व के तीनों अंकों (2, 5, 8) से बनता है। यह जातक को प्रचुर अचल संपत्ति, भूमि लाभ, धैर्य और जीवन में स्थायी नींव का आशीर्वाद देता है।',
  },
];

const FALLBACK_REPETITION_MEANINGS = {
  1: {
    1: 'एक बार 1: अंतर्मुखी विचार, अपनी भावनाओं को व्यक्त करने में संयम।',
    2: 'दो बार 11: आदर्श संप्रेषण क्षमता, वाकपटुता और संतुलित नेतृत्व।',
    3: 'तीन बार 111: अत्यधिक बातूनी, लेखन एवं मंच पर बोलने में निपुण।',
    4: 'चार बार 1111+: अत्यधिक भावुक और अपने विचारों के प्रति अति-संवेदनशील।',
  },
  2: {
    1: 'एक बार 2: संवेदनशील मन, दूसरों की भावनाओं का आदर करने वाले।',
    2: 'दो बार 22: विलक्षण छठी इंद्री (Sixth Sense), गहरी अंतर्दृष्टि एवं कूटनीति।',
    3: 'तीन बार 222+: अति-संवेदनशीलता, जल्दी आहत होने की प्रवृत्ति।',
    4: 'चार बार 2222+: अत्यधिक भावुक, दूसरों पर निर्भर।',
  },
  3: {
    1: 'एक बार 3: उत्कृष्ट स्मरण शक्ति, अध्ययनशील एवं आशावादी।',
    2: 'दो बार 33: रचनात्मक प्रतिभा, साहित्य, कला और शिक्षा में अग्रणी।',
    3: 'तीन बार 333+: अत्यधिक कल्पनाशीलता, व्यावहारिक धरातल से दूर विचार।',
    4: 'चार बार 3333+: अत्यधिक बातूनी, अस्थिर मन।',
  },
  4: {
    1: 'एक बार 4: व्यवस्थित दृष्टिकोण, व्यावहारिक और नियमबद्ध जीवन।',
    2: 'दो बार 44: अत्यधिक कर्मठ, भौतिक वस्तुओं और सुरक्षा को प्राथमिकता।',
    3: 'तीन बार 444+: हठी स्वभाव, नियमों में बंधकर काम करने की जिद।',
    4: 'चार बार 4444+: अत्यधिक अनुशासित पर कठोर।',
  },
  5: {
    1: 'एक बार 5: भावनात्मक संतुलन, जीवन में स्थिरता और व्यापारिक सूझबूझ।',
    2: 'दो बार 55: तीव्र बुद्धि, बहुमुखी प्रतिभा और जोखिम लेने का साहस।',
    3: 'तीन बार 555+: अचानक निर्णय और बिना सोचे-समझे कदम उठाने की संभावना।',
    4: 'चार बार 5555+: अत्यधिक अस्थिर, बार-बार मन परिवर्तन।',
  },
  6: {
    1: 'एक बार 6: परिवार प्रेमी, सौंदर्य और कला के प्रति गहरा आकर्षण।',
    2: 'दो बार 66: विलासिता, ब्रांड्स और भव्य जीवनशैली की तीव्र चाहत।',
    3: 'तीन बार 666+: भौतिक सुखों और बाहरी आडंबर पर अत्यधिक व्यय।',
    4: 'चार बार 6666+: अत्यधिक भौतिकवादी, दिखावा प्रिय।',
  },
  7: {
    1: 'एक बार 7: अनुसंधानकर्ता, सीखने की लगन और आध्यात्मिक खोज।',
    2: 'दो बार 77: दार्शनिक सोच, गुप्त विधाओं और आंतरिक शांति के प्रति रुझान।',
    3: 'तीन बार 777+: सांसारिक विरक्ति और एकांतप्रियता।',
    4: 'चार बार 7777+: अत्यधिक रहस्यमय, अकेलापन पसंद।',
  },
  8: {
    1: 'एक बार 8: मेहनती, वित्तीय प्रबंधन में दक्ष और न्यायप्रिय।',
    2: 'दो बार 88: प्रचुर भौतिक सफलता, अचल संपत्ति और दीर्घकालिक समृद्धि।',
    3: 'तीन बार 888+: भौतिकता और कार्य में अत्यधिक लीन, संबंधों की उपेक्षा।',
    4: 'चार बार 8888+: अत्यधिक महत्वाकांक्षी, धन-केंद्रित।',
  },
  9: {
    1: 'एक बार 9: परोपकारी, ऊर्जावान और समाज सेवा की भावना।',
    2: 'दो बार 99: उच्च महत्वाकांक्षा, यश, मान-प्रतिष्ठा और नेतृत्व क्षमता।',
    3: 'तीन बार 999+: अत्यधिक आक्रामकता अथवा आलोचनात्मक स्वभाव।',
    4: 'चार बार 9999+: अत्यधिक योद्धा भाव, संघर्षप्रिय।',
  },
};

const FALLBACK_AUSPICIOUS_DAYS = {
  1: 'Sunday',
  2: 'Monday',
  3: 'Thursday',
  4: 'Saturday',
  5: 'Wednesday',
  6: 'Friday',
  7: 'Tuesday',
  8: 'Saturday',
  9: 'Tuesday',
};

// ============================================================================
// HELPERS
// ============================================================================

function reduceToSingleDigit(num) {
  const val = parseInt(num, 10);
  if (isNaN(val) || val <= 0) {
    throw new Error(`Cannot reduce invalid number: ${num}`);
  }
  let n = val;
  while (n > 9) {
    n = String(n).split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
  }
  return n;
}

function safeReduceToSingleDigit(num) {
  try { return reduceToSingleDigit(num); } catch (_) { return 1; }
}

function calculateDriverNumber(day) {
  return reduceToSingleDigit(day);
}

function calculateConductorNumber(day, month, year) {
  return reduceToSingleDigit(day + month + year);
}

function calculateKuaNumber(year, gender = 'male') {
  if (year < 1900 || year > 2099) {
    console.warn(`[Kua] Year ${year} out of supported range (1900-2099)`);
    return null;
  }
  const isMale = String(gender).toLowerCase() === 'male';
  const lastTwoDigits = year % 100;
  const yearDigitSum = safeReduceToSingleDigit(lastTwoDigits);

  let k;
  if (year <= 1999) {
    k = isMale ? 10 - yearDigitSum : yearDigitSum + 5;
  } else {
    k = isMale ? 9 - yearDigitSum : yearDigitSum + 6;
  }

  if (k === 5) return isMale ? 2 : 8;
  return safeReduceToSingleDigit(k);
}

// ============================================================================
// SWEPH TRANSIT CALCULATIONS
// ============================================================================

function calcPlanetPosition(jd, swephId) {
  if (swephId === 'KETU_DERIVED') {
    try {
      const rahuRes = sweph.calc_ut(jd, SE_TRUE_NODE, SEFLG_SPEED | SEFLG_SIDEREAL);
      if (!rahuRes?.data?.length) return null;
      const rahuLong = (rahuRes.data[0] + 360) % 360;
      return {
        longitude: (rahuLong + 180) % 360,
        speed: -Math.abs(rahuRes.data[3] || 0),
      };
    } catch (err) {
      console.error('[sweph] Ketu error:', err.message);
      return null;
    }
  }

  try {
    const res = sweph.calc_ut(jd, swephId, SEFLG_SPEED | SEFLG_SIDEREAL);
    if (!res?.data?.length) return null;
    return {
      longitude: (res.data[0] + 360) % 360,
      speed: res.data[3] || 0,
    };
  } catch (err) {
    console.error(`[sweph] planet calc error:`, err.message);
    return null;
  }
}

function computeSwephPlanetarySynergy(driverNum, conductorNum, dateStr, numberPlanets, compatibilityMatrix) {
  if (typeof sweph.set_sid_mode === 'function') {
    try { sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0); } catch (_) {}
  }

  const now = new Date();
  const dateParts = dateStr ? dateStr.split('-') : [];
  const year = dateParts.length === 3 ? parseInt(dateParts[0], 10) : now.getFullYear();
  const month = dateParts.length === 3 ? parseInt(dateParts[1], 10) : now.getMonth() + 1;
  const day = dateParts.length === 3 ? parseInt(dateParts[2], 10) : now.getDate();

  let jd;
  try {
    if (typeof sweph.julday === 'function') {
      jd = sweph.julday(year, month, day, 12.0, 1);
    } else {
      let y = year, m = month;
      if (m <= 2) { y -= 1; m += 12; }
      const a = Math.floor(y / 100);
      const b = 2 - a + Math.floor(a / 4);
      jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + (day + 12.0 / 24.0) + b - 1524.5;
    }
  } catch (err) {
    console.error('[sweph] julday error:', err.message);
    jd = null;
  }

  const driverPlanetInfo = numberPlanets[driverNum] || numberPlanets[1];
  const conductorPlanetInfo = numberPlanets[conductorNum] || numberPlanets[8];

  let driverTransitSign = null;
  let driverTransitDegree = null;
  if (jd !== null && driverPlanetInfo?.swephId !== undefined) {
    const dPos = calcPlanetPosition(jd, driverPlanetInfo.swephId);
    if (dPos) {
      const dSignIdx = Math.floor(dPos.longitude / 30) % 12;
      driverTransitSign = ZODIAC_SIGNS[dSignIdx];
      driverTransitDegree = `${(dPos.longitude % 30).toFixed(2)}°`;
    }
  }

  let conductorTransitSign = null;
  let conductorTransitDegree = null;
  if (jd !== null && conductorPlanetInfo?.swephId !== undefined) {
    const cPos = calcPlanetPosition(jd, conductorPlanetInfo.swephId);
    if (cPos) {
      const cSignIdx = Math.floor(cPos.longitude / 30) % 12;
      conductorTransitSign = ZODIAC_SIGNS[cSignIdx];
      conductorTransitDegree = `${(cPos.longitude % 30).toFixed(2)}°`;
    }
  }

  const universalDayNumber = safeReduceToSingleDigit(year + month + day);
  const personalDayNumber = safeReduceToSingleDigit(driverNum + universalDayNumber);

  const isFriendly = compatibilityMatrix[driverNum]?.friendly?.includes(universalDayNumber) || false;
  const compatibilityIndicator = isFriendly ? 96 : 88;

  return {
    calculationEngine: 'Official Swiss Ephemeris (sweph 2.10.3 Lahiri Sidereal)',
    driverTransit: {
      planet: driverPlanetInfo?.planet || driverPlanetInfo?.name || 'Sun',
      sign: driverTransitSign,
      degree: driverTransitDegree,
      status: driverTransitSign
        ? `Driver Lord ${driverPlanetInfo?.planet || driverPlanetInfo?.name} in ${driverTransitSign} @ ${driverTransitDegree}`
        : 'Transit calculation unavailable',
    },
    conductorTransit: {
      planet: conductorPlanetInfo?.planet || conductorPlanetInfo?.name || 'Saturn',
      sign: conductorTransitSign,
      degree: conductorTransitDegree,
      status: conductorTransitSign
        ? `Conductor Lord ${conductorPlanetInfo?.planet || conductorPlanetInfo?.name} in ${conductorTransitSign} @ ${conductorTransitDegree}`
        : 'Transit calculation unavailable',
    },
    universalDayNumber,
    personalDayNumber,
    transitLuckyNumber: personalDayNumber,
    compatibilityIndicator,
    harmonyScore: compatibilityIndicator,
    astrologicalDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    conventions: {
      personalDayMethod: 'Reduce(Driver Number + Universal Day Number)',
      compatibilityMethod: 'Numerology matrix lookup (friendly: 96, neutral/enemy: 88)',
    },
  };
}

// ============================================================================
// LO SHU PLANES
// ============================================================================

function evaluatePlanes(gridCounts, planesDefinition) {
  return planesDefinition.map((p) => {
    const presentNumbers = p.numbers.filter((num) => (gridCounts[num] || 0) > 0);
    const missingNumbers = p.numbers.filter((num) => (gridCounts[num] || 0) === 0);
    const percentage = Math.round((presentNumbers.length / p.numbers.length) * 100);

    let statusText = 'Missing (0%)';
    let strengthBadge = 'अक्रिय (Inactive)';
    let dynamicInsight = '';

    if (percentage === 100) {
      statusText = 'Complete (100%)';
      strengthBadge = 'अति प्रबल (Super Active)';
      dynamicInsight = `आपके ग्रिड में ${p.name} शत-प्रतिशत सक्रिय है। आप इस क्षेत्र की स्वाभाविक प्रतिभा के धनी हैं।`;
    } else if (percentage >= 66) {
      statusText = 'Strong (66%)';
      strengthBadge = 'प्रबल (Active)';
      dynamicInsight = `आपके ग्रिड में ${p.name} 66% सक्रिय है (${presentNumbers.join(', ')} उपस्थित हैं)। केवल अंक ${missingNumbers.join(', ')} के उपाय से यह पूर्ण हो सकता है।`;
    } else if (percentage >= 33) {
      statusText = 'Moderate (33%)';
      strengthBadge = 'सामान्य (Moderate)';
      dynamicInsight = `अंक ${presentNumbers.join(', ')} की उपस्थिति इस तल को आंशिक ऊर्जा दे रही है।`;
    } else {
      dynamicInsight = `यह तल रिक्त है। इसके संबंधित गुणों को जाग्रत करने के लिए विशिष्ट वैदिक उपायों की आवश्यकता है।`;
    }

    return {
      ...p,
      presentNumbers,
      missingNumbers,
      completionPercentage: percentage,
      status: statusText,
      strengthBadge,
      dynamicInsight,
      isFullyActive: percentage === 100,
    };
  });
}

// ============================================================================
// REPETITION ANALYSIS
// ============================================================================

function analyzeRepetitions(gridCounts, repDescriptions) {
  const analysis = [];

  for (let num = 1; num <= 9; num++) {
    const count = gridCounts[num] || 0;
    if (count > 0 && repDescriptions[num]) {
      const key = Math.min(count, 4);
      const meanings = repDescriptions[num];
      const text = meanings[key] || meanings[Object.keys(meanings).pop()] || '';
      analysis.push({
        number: num,
        count,
        symbol: String(num).repeat(count),
        interpretation: text,
      });
    }
  }

  return analysis;
}

// ============================================================================
// MAIN REPORT GENERATOR
// ============================================================================

async function getNumerologyReport(name = 'Seeker', dobString, gender = 'male') {
  // Validate DOB
  if (!dobString) {
    throw new Error('dateOfBirth is required for numerology calculation.');
  }
  // Parse DOB
  const cleanDob = String(dobString).split('T')[0];
  const parts = cleanDob.split('-');
  if (parts.length !== 3) {
    throw new Error(`Invalid date of birth format: ${dobString}. Expected YYYY-MM-DD.`);
  }
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    throw new Error(`Invalid date of birth: ${dobString}`);
  }

  // Fetch templates from DB (with cache)
  let numberPlanets, compatibilityMatrix, missingNumberRemedies, loShuPlanes, repetitionMeanings, auspiciousDays;

  try {
    [numberPlanets, compatibilityMatrix, missingNumberRemedies, loShuPlanes, repetitionMeanings, auspiciousDays] = await Promise.all([
      numerologyTemplateService.getAllNumberPlanets(),
      numerologyTemplateService.getAllCompatibility(),
      numerologyTemplateService.getAllMissingNumberRemedies(),
      numerologyTemplateService.getAllLoShuPlanes(),
      numerologyTemplateService.getAllRepetitionMeanings(),
      numerologyTemplateService.getAllAuspiciousDays(),
    ]);
  } catch (err) {
    console.warn('[Numerology] Template fetch failed:', err.message);
  }

  // Fallback if DB empty
  if (!numberPlanets || Object.keys(numberPlanets).length === 0) numberPlanets = FALLBACK_NUMBER_PLANETS;
  if (!compatibilityMatrix || Object.keys(compatibilityMatrix).length === 0) compatibilityMatrix = FALLBACK_COMPATIBILITY_MATRIX;
  if (!missingNumberRemedies || Object.keys(missingNumberRemedies).length === 0) missingNumberRemedies = FALLBACK_MISSING_NUMBER_REMEDIES;
  if (!loShuPlanes || loShuPlanes.length === 0) loShuPlanes = FALLBACK_LO_SHU_PLANES;
  if (!repetitionMeanings || Object.keys(repetitionMeanings).length === 0) repetitionMeanings = FALLBACK_REPETITION_MEANINGS;
  if (!auspiciousDays || Object.keys(auspiciousDays).length === 0) auspiciousDays = FALLBACK_AUSPICIOUS_DAYS;

  // Core numbers
  const driverNumber = calculateDriverNumber(day);
  const conductorNumber = calculateConductorNumber(day, month, year);
  const kuaNumber = calculateKuaNumber(year, gender);

  // Extract DOB digits (no zeroes)
  const dobDigits = [];
  const rawDobStr = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
  for (const ch of rawDobStr) {
    const digit = parseInt(ch, 10);
    if (!isNaN(digit) && digit >= 1 && digit <= 9) {
      dobDigits.push(digit);
    }
  }

  // Grid counts — birth-date-only
  const gridCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of dobDigits) {
    gridCounts[d] = (gridCounts[d] || 0) + 1;
  }

  // 3x3 grid cells
  const magicSquareOrder = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6],
  ];

  const gridCells = magicSquareOrder.map((rowArr, rowIdx) =>
    rowArr.map((num, colIdx) => {
      const count = gridCounts[num] || 0;
      const isPresent = count > 0;
      const pInfo = numberPlanets[num] || FALLBACK_NUMBER_PLANETS[num] || {};
      return {
        number: num,
        count,
        isPresent,
        display: isPresent ? String(num).repeat(count) : '-',
        rulingPlanet: pInfo.planet || pInfo.name || '',
        element: pInfo.element || '',
        nature: pInfo.nature || '',
        row: rowIdx,
        col: colIdx,
      };
    })
  );

  // Present & missing numbers
  const presentNumbers = [];
  const missingNumbers = [];
  for (let n = 1; n <= 9; n++) {
    if ((gridCounts[n] || 0) > 0) {
      const pInfo = numberPlanets[n] || FALLBACK_NUMBER_PLANETS[n] || {};
      presentNumbers.push({
        number: n,
        count: gridCounts[n],
        planet: pInfo.planet || pInfo.name || '',
        element: pInfo.element || '',
      });
    } else {
      const remedy = missingNumberRemedies[n] || FALLBACK_MISSING_NUMBER_REMEDIES[n];
      if (remedy) missingNumbers.push({ number: n, ...remedy });
    }
  }

  // Planes & repetitions
  const planes = evaluatePlanes(gridCounts, loShuPlanes);
  const repetitionAnalysis = analyzeRepetitions(gridCounts, repetitionMeanings);

  // sweph transits
  const swephData = computeSwephPlanetarySynergy(
    driverNumber,
    conductorNumber,
    new Date().toISOString().split('T')[0],
    numberPlanets,
    compatibilityMatrix
  );

  // Lucky matrix
  const driverCompat = compatibilityMatrix[driverNumber] || FALLBACK_COMPATIBILITY_MATRIX[driverNumber] || FALLBACK_COMPATIBILITY_MATRIX[1];

  const luckyMatrix = {
    primaryLuckyNumber: driverNumber,
    secondaryLuckyNumber: conductorNumber,
    kuaAngelNumber: kuaNumber,
    todayTransitLuckyNumber: swephData.transitLuckyNumber,
    friendlyNumbers: driverCompat.friendly || [],
    neutralNumbers: driverCompat.neutral || [],
    enemyNumbers: driverCompat.enemy || [],
    luckyColors: driverCompat.color || '',
    luckyDirections: driverCompat.direction || '',
    auspiciousDays: [auspiciousDays[driverNumber] || 'Tuesday'],
  };

  const driverPlanet = numberPlanets[driverNumber] || FALLBACK_NUMBER_PLANETS[driverNumber];
  const conductorPlanet = numberPlanets[conductorNumber] || FALLBACK_NUMBER_PLANETS[conductorNumber];

  return {
    name,
    dob: cleanDob,
    gender,
    driverNumber,
    driverPlanet: driverPlanet?.planet || driverPlanet?.name || 'Sun',
    conductorNumber,
    conductorPlanet: conductorPlanet?.planet || conductorPlanet?.name || 'Saturn',
    kuaNumber,
    gridType: 'birth-date-only',
    gridCounts,
    gridCells,
    presentNumbers,
    missingNumbers,
    planes,
    completedPlanesCount: planes.filter((p) => p.isFullyActive).length,
    activeRajYoga: planes.find((p) => p.id === 'raj_yoga_plane')?.isFullyActive || false,
    activePropertyYoga: planes.find((p) => p.id === 'property_yoga_plane')?.isFullyActive || false,
    repetitionAnalysis,
    swephData,
    luckyMatrix,
    summary: `Your Lo Shu Grid has Driver Number ${driverNumber} (${driverPlanet?.planet || driverPlanet?.name}) and Conductor Number ${conductorNumber} (${conductorPlanet?.planet || conductorPlanet?.name}). ${planes.filter((p) => p.isFullyActive).length} out of 8 Planes are fully active, with today's Swiss Ephemeris Transit Harmony at ${swephData.compatibilityIndicator}%.`,
    conventions: {
      gridMethod: 'Birth-date digits only (excluding zeroes). Driver/Conductor/Kua shown separately.',
      kuaFormula: 'Feng Shui standard (last 2 digits of birth year, gender-adjusted)',
      personalDayMethod: 'Reduce(Driver Number + Universal Day Number)',
      compatibilityMethod: 'Numerology matrix lookup (friendly: 96, neutral/enemy: 88)',
      ayanamsa: 'Lahiri Sidereal',
      ephemeris: 'sweph 2.10.3',
    },
  };
}

function clearCache() {
  numerologyTemplateService.clearCache();
}

module.exports = {
  reduceToSingleDigit,
  calculateDriverNumber,
  calculateConductorNumber,
  calculateKuaNumber,
  evaluatePlanes,
  getNumerologyReport,
  clearCache,
};