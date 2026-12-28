const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const NumerologyTemplate = require('../models/NumerologyTemplate.model');

// ============================================================================
// DATA — extracted from numerology.service.js
// ============================================================================

// 9 number → planet mappings
const NUMBER_PLANETS = {
  1: { planet: 'Sun (सूर्य)', element: 'Water (जल)', nature: 'Royal, Leadership, Soul, Authority' },
  2: { planet: 'Moon (चंद्र)', element: 'Earth (पृथ्वी)', nature: 'Intuition, Mind, Grace, Sensitivity' },
  3: { planet: 'Jupiter (गुरु)', element: 'Wood (काष्ठ)', nature: 'Wisdom, Knowledge, Expansion, Dharma' },
  4: { planet: 'Rahu (राहु)', element: 'Wood (काष्ठ)', nature: 'Discipline, Strategy, Wealth, Intellect' },
  5: { planet: 'Mercury (बुध)', element: 'Earth (पृथ्वी)', nature: 'Balance, Communication, Commerce, Adaptability' },
  6: { planet: 'Venus (शुक्र)', element: 'Metal (धातु)', nature: 'Luxury, Friends, Relationships, Beauty' },
  7: { planet: 'Ketu (केतु)', element: 'Metal (धातु)', nature: 'Research, Occult, Spirituality, Creativity' },
  8: { planet: 'Saturn (शनि)', element: 'Earth (पृथ्वी)', nature: 'Patience, Hard Work, Justice, Real Estate' },
  9: { planet: 'Mars (मंगल)', element: 'Fire (अग्नि)', nature: 'Courage, Energy, Fame, Humanitarian Drive' },
};

// 9 compatibility entries
const COMPATIBILITY_MATRIX = {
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

// 9 missing number remedies
const MISSING_NUMBER_REMEDIES = {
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

// 8 Lo Shu planes
const LO_SHU_PLANES = [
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

// Repetition meanings — 9 numbers × 4 count buckets
const REPETITION_MEANINGS = {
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

// Auspicious day per number
const AUSPICIOUS_DAYS = {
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
// SEED FUNCTION
// ============================================================================
async function seed() {
  await connectDB();

  const records = [];

  // Number → Planet (9 records)
  for (const [num, data] of Object.entries(NUMBER_PLANETS)) {
    records.push({
      type: 'number_planet',
      key: String(num),
      label: `Number ${num} → ${data.planet}`,
      content: { number: parseInt(num, 10), ...data },
      displayOrder: parseInt(num, 10),
    });
  }

  // Compatibility (9 records)
  for (const [num, data] of Object.entries(COMPATIBILITY_MATRIX)) {
    records.push({
      type: 'compatibility',
      key: String(num),
      label: `Number ${num} Compatibility`,
      content: { number: parseInt(num, 10), ...data },
      displayOrder: parseInt(num, 10),
    });
  }

  // Missing number remedies (9 records)
  for (const [num, data] of Object.entries(MISSING_NUMBER_REMEDIES)) {
    records.push({
      type: 'missing_number',
      key: String(num),
      label: `Missing Number ${num} — ${data.planet}`,
      content: { number: parseInt(num, 10), ...data },
      displayOrder: parseInt(num, 10),
    });
  }

  // Lo Shu planes (8 records)
  LO_SHU_PLANES.forEach((plane, idx) => {
    records.push({
      type: 'lo_shu_plane',
      key: plane.id,
      label: plane.name,
      content: plane,
      displayOrder: idx + 1,
    });
  });

  // Repetition meanings (9 records, each with 4 count buckets)
  for (const [num, meanings] of Object.entries(REPETITION_MEANINGS)) {
    records.push({
      type: 'repetition',
      key: String(num),
      label: `Number ${num} Repetitions`,
      content: { number: parseInt(num, 10), meanings },
      displayOrder: parseInt(num, 10),
    });
  }

  // Auspicious days (9 records)
  for (const [num, day] of Object.entries(AUSPICIOUS_DAYS)) {
    records.push({
      type: 'auspicious_day',
      key: String(num),
      label: `Number ${num} → ${day}`,
      content: { number: parseInt(num, 10), day },
      displayOrder: parseInt(num, 10),
    });
  }

  // Insert (skip duplicates)
  let inserted = 0;
  let skipped = 0;

  for (const rec of records) {
    const exists = await NumerologyTemplate.findOne({
      type: rec.type,
      key: rec.key,
    });
    if (exists) {
      skipped++;
      continue;
    }
    await NumerologyTemplate.create(rec);
    inserted++;
  }

  console.log(`\n✅ Numerology templates seeded:`);
  console.log(`   Inserted: ${inserted}`);
  console.log(`   Skipped (already exist): ${skipped}`);
  console.log(`   Total: ${records.length}`);

  // Breakdown
  const byType = {};
  records.forEach((r) => { byType[r.type] = (byType[r.type] || 0) + 1; });
  console.log(`\n   Breakdown by type:`);
  Object.entries(byType).forEach(([type, count]) => {
    console.log(`     - ${type}: ${count}`);
  });

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});