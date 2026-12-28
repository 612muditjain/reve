const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const ContentBlock = require('../models/ContentBlock.model');

// ============================================================================
// SEED DATA — mirrors current hardcoded values from horoscopeHelpers.js,
// tarot.controller.js, predictions.module.js, numerology.service.js
// ============================================================================

// 12 signs × 7 weekdays = 84 remedies
const REMEDIES_BY_SIGN_WEEKDAY = {
  Aries: {
    Sunday: 'Offer water to the Sun at sunrise and recite Aditya Hridayam for confidence.',
    Monday: 'Donate white rice and milk to a temple; wear silver to calm Mars-Moon friction.',
    Tuesday: 'Worship Lord Hanuman and offer red flowers to strengthen your ruling Mars.',
    Wednesday: 'Feed green gram to cows; recite Ganesha mantra to smooth obstacles.',
    Thursday: 'Apply saffron tilak; donate yellow lentils to honor Jupiter\'s blessings.',
    Friday: 'Offer white sweets to Goddess Lakshmi; wear something light to balance Mars.',
    Saturday: 'Light a mustard oil lamp under a Peepal tree; feed crows to soften Saturn\'s pressure.',
  },
  Taurus: {
    Sunday: 'Offer water to the Sun; give wheat and jaggery in charity for steady vitality.',
    Monday: 'Wear a pearl or silver ring; offer milk to Shivling to honor your Venus-Moon axis.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to steady your Mars-driven expenses.',
    Wednesday: 'Donate green moong dal and respect your siblings to strengthen Mercury.',
    Thursday: 'Apply turmeric tilak and donate bananas; call upon Jupiter\'s grace for wisdom.',
    Friday: 'Worship Goddess Lakshmi with pink flowers; use rose perfume to enhance Venus.',
    Saturday: 'Light sesame oil lamp; donate black sesame seeds to ease Saturn\'s lessons.',
  },
  Gemini: {
    Sunday: 'Offer water to the Sun at dawn; wear orange to invite positive solar energy.',
    Monday: 'Donate milk-rice to a needy person; keep a silver coin in your wallet.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to channel Mars\'s energy constructively.',
    Wednesday: 'Chant "Om Budhaya Namah" 108 times; donate green vegetables to honor Mercury.',
    Thursday: 'Apply saffron tilak; donate yellow chana dal on Thursdays for growth.',
    Friday: 'Worship Lakshmi with white flowers; wear pastel pink to attract Venus\'s grace.',
    Saturday: 'Feed crows and donate black sesame seeds; light a mustard oil lamp for Shani.',
  },
  Cancer: {
    Sunday: 'Offer water to the Sun; respect your father to strengthen solar influence.',
    Monday: 'Worship Shivling with milk; wear a pearl ring to honor your ruling Moon.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to calm Mars-triggered emotions.',
    Wednesday: 'Donate green vegetables; greet elders with folded hands to strengthen Mercury.',
    Thursday: 'Apply saffron tilak; donate bananas and yellow items for Guru\'s blessings.',
    Friday: 'Worship Lakshmi with white lotus; use jasmine perfume to enhance Venus.',
    Saturday: 'Light a mustard oil lamp under Peepal; donate black items to soften Saturn\'s pressure.',
  },
  Leo: {
    Sunday: 'Worship the rising Sun; offer red flowers and Arghya to honor your ruler.',
    Monday: 'Offer milk to Shivling; donate white rice to calm the Sun-Moon interplay.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils for courage and Mars\'s grace.',
    Wednesday: 'Chant Ganesha mantra; donate green moong dal for smooth Mercury transit.',
    Thursday: 'Apply saffron tilak and donate bananas; call upon Jupiter for wisdom.',
    Friday: 'Worship Lakshmi with pink lotus; offer white sweets to honor Venus.',
    Saturday: 'Light sesame oil lamp; feed crows and donate black sesame to honor Shani.',
  },
  Virgo: {
    Sunday: 'Offer water to the Sun; wear orange on Sundays for balanced solar energy.',
    Monday: 'Donate milk and rice; keep a silver item near your bed to steady the Moon.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to channelize Mars energy.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green moong dal to honor Mercury.',
    Thursday: 'Apply saffron tilak; donate bananas and yellow items for Guru\'s blessings.',
    Friday: 'Worship Lakshmi with white flowers; use sandalwood perfume to please Venus.',
    Saturday: 'Offer mustard oil to Shani; donate black sesame seeds for karmic balance.',
  },
  Libra: {
    Sunday: 'Offer Arghya to the Sun; wear orange or gold to invite solar warmth.',
    Monday: 'Donate milk and rice to a temple; wear a pearl ring to balance Venus-Moon.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils for Mars-driven balance.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to honor Mercury.',
    Thursday: 'Apply saffron tilak; donate yellow chana dal on Thursday.',
    Friday: 'Worship Lakshmi with pink lotus; light an incense stick to strengthen Venus.',
    Saturday: 'Light a mustard oil lamp; feed crows and donate black items for Shani.',
  },
  Scorpio: {
    Sunday: 'Offer water to the Sun; give wheat and jaggery on Sundays.',
    Monday: 'Worship Shivling with milk; wear a pearl in silver to steady the Moon.',
    Tuesday: 'Worship Lord Hanuman; recite Hanuman Chalisa to honor your ruling Mars.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green vegetables to honor Mercury.',
    Thursday: 'Apply saffron tilak and donate yellow lentils; honor Jupiter for expansion.',
    Friday: 'Worship Lakshmi with pink flowers; use jasmine perfume to enhance Venus.',
    Saturday: 'Light sesame oil lamp under Peepal; donate black items to appease Saturn.',
  },
  Sagittarius: {
    Sunday: 'Offer water to the Sun; wear orange on Sunday to attract solar blessings.',
    Monday: 'Donate milk to a needy person; wear silver to steady Jupiter-Moon energy.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to channel Mars constructively.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to strengthen Mercury.',
    Thursday: 'Apply saffron tilak; donate bananas and yellow items to honor your ruler Jupiter.',
    Friday: 'Worship Lakshmi with white flowers; use sandalwood perfume for Venus\'s grace.',
    Saturday: 'Light a mustard oil lamp; feed crows and donate black sesame for Shani.',
  },
  Capricorn: {
    Sunday: 'Offer water to the Sun; donate wheat and jaggery on Sundays.',
    Monday: 'Donate milk and rice; wear silver to balance Saturn-Moon axis.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to soften Mars friction.',
    Wednesday: 'Chant Ganesha mantra; donate green moong dal for Mercury\'s blessings.',
    Thursday: 'Apply saffron tilak; donate yellow chana dal on Thursdays for Guru\'s grace.',
    Friday: 'Worship Goddess Lakshmi with pink lotus; light incense to honor Venus.',
    Saturday: 'Light a mustard oil lamp under Peepal; donate black sesame to appease Saturn.',
  },
  Aquarius: {
    Sunday: 'Offer Arghya to the Sun; wear orange on Sunday for solar vitality.',
    Monday: 'Donate milk and rice; wear silver to steady Saturn-Moon friction.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to channelize Mars.',
    Wednesday: 'Chant "Om Budhaya Namah"; donate green vegetables to strengthen Mercury.',
    Thursday: 'Apply saffron tilak; donate yellow items on Thursday for Jupiter\'s grace.',
    Friday: 'Worship Lakshmi with white flowers; use sandalwood perfume to please Venus.',
    Saturday: 'Light sesame oil lamp; feed crows and donate black sesame to honor Shani.',
  },
  Pisces: {
    Sunday: 'Offer water to the Sun; wear orange on Sunday for steady vitality.',
    Monday: 'Donate milk and rice; wear a pearl ring to honor Moon\'s gentle influence.',
    Tuesday: 'Recite Hanuman Chalisa; donate red lentils to calm Mars-driven anxiety.',
    Wednesday: 'Chant Ganesha mantra; donate green vegetables to strengthen Mercury.',
    Thursday: 'Apply saffron tilak; donate bananas and yellow items for your ruler Jupiter.',
    Friday: 'Worship Lakshmi with white flowers; use jasmine perfume to enhance Venus.',
    Saturday: 'Light a mustard oil lamp; donate black sesame seeds to soften Saturn\'s lessons.',
  },
};

// Sign traits
const SIGN_TRAITS = {
  Aries: { element: 'Fire', modality: 'Cardinal', nature: 'bold, pioneering, impulsive', ruler: 'Mars' },
  Taurus: { element: 'Earth', modality: 'Fixed', nature: 'steady, sensual, patient', ruler: 'Venus' },
  Gemini: { element: 'Air', modality: 'Dual', nature: 'curious, communicative, versatile', ruler: 'Mercury' },
  Cancer: { element: 'Water', modality: 'Cardinal', nature: 'nurturing, intuitive, protective', ruler: 'Moon' },
  Leo: { element: 'Fire', modality: 'Fixed', nature: 'regal, generous, expressive', ruler: 'Sun' },
  Virgo: { element: 'Earth', modality: 'Dual', nature: 'analytical, precise, service-minded', ruler: 'Mercury' },
  Libra: { element: 'Air', modality: 'Cardinal', nature: 'diplomatic, aesthetic, balancing', ruler: 'Venus' },
  Scorpio: { element: 'Water', modality: 'Fixed', nature: 'intense, transformative, secretive', ruler: 'Mars' },
  Sagittarius: { element: 'Fire', modality: 'Dual', nature: 'philosophical, optimistic, freedom-loving', ruler: 'Jupiter' },
  Capricorn: { element: 'Earth', modality: 'Cardinal', nature: 'disciplined, ambitious, pragmatic', ruler: 'Saturn' },
  Aquarius: { element: 'Air', modality: 'Fixed', nature: 'humanitarian, original, detached', ruler: 'Saturn' },
  Pisces: { element: 'Water', modality: 'Dual', nature: 'compassionate, imaginative, spiritual', ruler: 'Jupiter' },
};

// Zodiac encyclopedia — one seed entry per sign (admin can extend with more sections)
const ZODIAC_ENCYCLOPEDIA = {
  Aries: {
    physicalAppearance: 'Middle stature, lean muscular body, ruddy complexion, long neck, wiry hair (dark to sandy), broad head, narrow chin, bushy eyebrows, sharp eyesight.',
    characteristics: ['Believe in own decisions, do not take others\' advice', 'Natural leaders who dislike subordinate roles', 'Quick responders and learners', 'Do not wait for opportunities — create them', 'Ready to take risks', 'Tenacious and purposeful throughout life'],
    health: 'Generally good physique. Fond of sports. Prone to headaches, burns, high fever, migraine, insomnia. Take care while driving.',
    career: 'Military, defence, surgery, police, sports, engineering, entrepreneurship, firefighting, mechanics.',
    luckyDay: 'Tuesday, Saturday, Friday',
    luckyNumber: [9, 8, 6],
    luckyStone: 'Red Coral',
  },
  Taurus: {
    physicalAppearance: 'Middle stature, plumpy body, broad forehead, thick neck, bright eyes, dark hair, clear complexion, big shoulders.',
    characteristics: ['Patient and enduring', 'Conservative with energy', 'Strong will, determined and dogmatic', 'Fond of beauty, comfort, and wealth', 'Diplomatic and ever-smiling', 'Loyal in love, artistic'],
    health: 'Robust, superhuman strength, but prone to throat issues, tonsils, constipation.',
    career: 'Banking, luxury goods, real estate, music, arts, agriculture, jewellery.',
    luckyDay: 'Friday, Wednesday, Saturday',
    luckyNumber: [6, 5, 8],
    luckyStone: 'Diamond, Emerald',
  },
  Gemini: {
    physicalAppearance: 'Tall, upright, long hands, thin legs, moderate complexion, hazel eyes, long nose.',
    characteristics: ['Dual and versatile', 'Curious, quick learner', 'Communicative and intellectual', 'Restless, adaptable', 'Cannot stick to one task'],
    health: 'Prone to nervous tension, respiratory issues, anxiety.',
    career: 'Writing, journalism, teaching, marketing, media, communication, commerce.',
    luckyDay: 'Wednesday, Thursday',
    luckyNumber: [5, 3],
    luckyStone: 'Emerald, Yellow Sapphire',
  },
  Cancer: {
    physicalAppearance: 'Clumsy body, slender limbs, large upper body, wide face, pale complexion, brown hair.',
    characteristics: ['Emotional, sensitive, sympathetic', 'Family-oriented', 'Changeable temper', 'Magnetic, impressive', 'Loyal, devoted'],
    health: 'Fragile in youth, better with age. Prone to chest, stomach, digestion issues.',
    career: 'Catering, nursing, hotels, real estate, history, archaeology, dairy.',
    luckyDay: 'Tuesday, Friday',
    luckyNumber: [2, 7, 9],
    luckyStone: 'Pearl, Diamond',
  },
  Leo: {
    physicalAppearance: 'Tall, muscular, broad shoulders, commanding presence, dignified appearance, red or golden hair.',
    characteristics: ['Noble, generous, magnanimous', 'Natural leader, loves attention', 'Silent but decisive', 'Loyal to friends', 'Dramatic, ambitious'],
    health: 'Splendid constitution, quick recovery. Prone to heart issues, spine problems.',
    career: 'Leadership, entertainment, government, executive roles, speculation, theatre.',
    luckyDay: 'Sunday, Tuesday, Friday',
    luckyNumber: [1, 4, 5, 9],
    luckyStone: 'Ruby, Emerald',
  },
  Virgo: {
    physicalAppearance: 'Tall, slender, dark hair and eyes, curved eyebrows, straight nose, honest expression.',
    characteristics: ['Analytical, methodical', 'Detail-oriented', 'Critical, precise', 'Hardworking, conscientious', 'Reserved, nervous'],
    health: 'Good health but prone to digestive issues, nervousness.',
    career: 'Accounting, editing, healthcare, research, teaching, writing, inspection.',
    luckyDay: 'Wednesday, Friday',
    luckyNumber: [5, 2, 7, 6, 3],
    luckyStone: 'Emerald, Pearl',
  },
  Libra: {
    physicalAppearance: 'Tall, well-proportioned, graceful smile, attractive face, parrot-like nose.',
    characteristics: ['Diplomatic, charming', 'Seeks balance and harmony', 'Best judges', 'Fond of beauty, art', 'Moves frequently'],
    health: 'Good build but poor immunity. Kidney and lower back sensitive.',
    career: 'Law, diplomacy, business, arts, fashion, consultancy, writing.',
    luckyDay: 'Sunday, Monday, Saturday',
    luckyNumber: [1, 4, 2, 7],
    luckyStone: 'Diamond, Blue Sapphire',
  },
  Scorpio: {
    physicalAppearance: 'Average stature, well-proportioned, broad face, commanding appearance, short curly hair.',
    characteristics: ['Intense, determined', 'Never gives up', 'Fierce loyalty', 'Sharp intelligence', 'Secretive, mystical'],
    health: 'Generally good health. Prone to reproductive and excretory issues.',
    career: 'Research, medicine, military, investigation, occult, engineering.',
    luckyDay: 'Sunday, Monday, Tuesday, Thursday',
    luckyNumber: [3, 9, 4, 1, 2, 7],
    luckyStone: 'Red Coral, Yellow Sapphire',
  },
  Sagittarius: {
    physicalAppearance: 'Tall, well-developed body, large forehead, bushy eyebrows, long nose, fair complexion.',
    characteristics: ['Philosophical, optimistic', 'Truth-seeker', 'Freedom-loving', 'Direct and honest', 'Athletic and adventurous'],
    health: 'Generally strong. Prone to hip, thigh, liver issues.',
    career: 'Teaching, law, philosophy, publishing, travel, spirituality.',
    luckyDay: 'Wednesday, Friday',
    luckyNumber: [6, 5, 3, 8],
    luckyStone: 'Yellow Sapphire, Ruby',
  },
  Capricorn: {
    physicalAppearance: 'Emaciated, weak in youth, strong later. Thin oval face, long nose, deep eyes, coarse hair.',
    characteristics: ['Disciplined, ambitious', 'Patient, practical', 'Hardworking', 'Reserved, cautious', 'Tactful, diplomatic'],
    health: 'Weak in youth, strong in age. Prone to knee, bone, joint issues.',
    career: 'Administration, engineering, government, business, construction, real estate.',
    luckyDay: 'Friday, Tuesday, Saturday',
    luckyNumber: [6, 9, 8],
    luckyStone: 'Blue Sapphire, Diamond',
  },
  Aquarius: {
    physicalAppearance: 'Tall, strong physique, oval face, fair complexion, handsome, brown shaded hair, mole on calf.',
    characteristics: ['Humanitarian, original', 'Independent, unconventional', 'Intelligent, intuitive', 'Silent worker', 'Stubborn but not foolish'],
    health: 'Prone to ankle, calf, circulation issues.',
    career: 'Science, research, invention, technology, social work, engineering.',
    luckyDay: 'Thursday, Friday, Tuesday, Monday',
    luckyNumber: [3, 9, 2, 7],
    luckyStone: 'Blue Sapphire',
  },
  Pisces: {
    physicalAppearance: 'Short, plumpy, muscular spherical shoulders, big eyes, soft silky hair.',
    characteristics: ['Compassionate, spiritual', 'Imaginative, dreamy', 'Honest, helpful', 'Forgiving', 'Restless, sensitive'],
    health: 'Prone to foot, lymphatic, immunity issues.',
    career: 'Arts, healing, spirituality, music, counselling, navy, films.',
    luckyDay: 'Thursday, Tuesday, Sunday',
    luckyNumber: [1, 4, 3, 9],
    luckyStone: 'Yellow Sapphire, Pearl',
  },
};

// Tarot deck — 22 cards (abbreviated for seed; full data in tarot.controller.js)
const TAROT_DECK = [
  { id: 1, name: 'The Fool', hindiName: 'निष्पाप पथिक', type: 'Major Arcana', keywords: ['New Beginnings', 'Innocence', 'Leap of Faith'] },
  { id: 2, name: 'The Magician', hindiName: 'संकल्प शक्ति', type: 'Major Arcana', keywords: ['Manifestation', 'Resourcefulness', 'Willpower'] },
  { id: 3, name: 'The High Priestess', hindiName: 'दिव्य अंतर्दृष्टि', type: 'Major Arcana', keywords: ['Intuition', 'Sacred Knowledge'] },
  { id: 4, name: 'The Empress', hindiName: 'सृजन एवं समृद्धि', type: 'Major Arcana', keywords: ['Abundance', 'Nurturing', 'Creativity'] },
  { id: 5, name: 'The Emperor', hindiName: 'अनुशासन एवं सत्ता', type: 'Major Arcana', keywords: ['Authority', 'Structure'] },
  { id: 6, name: 'The Hierophant', hindiName: 'गुरु कृपा', type: 'Major Arcana', keywords: ['Spiritual Wisdom', 'Tradition'] },
  { id: 7, name: 'The Lovers', hindiName: 'सामंजस्य एवं प्रेम', type: 'Major Arcana', keywords: ['Love', 'Harmony'] },
  { id: 8, name: 'The Chariot', hindiName: 'विजयी सारथी', type: 'Major Arcana', keywords: ['Willpower', 'Triumph'] },
  { id: 9, name: 'Strength', hindiName: 'आत्मबल एवं करुणा', type: 'Major Arcana', keywords: ['Inner Strength', 'Compassion'] },
  { id: 10, name: 'The Hermit', hindiName: 'तपस्वी एवं आत्ममंथन', type: 'Major Arcana', keywords: ['Soul Searching', 'Inner Light'] },
  { id: 11, name: 'Wheel of Fortune', hindiName: 'भाग्य चक्र', type: 'Major Arcana', keywords: ['Good Luck', 'Karma', 'Destiny'] },
  { id: 12, name: 'Justice', hindiName: 'सत्य एवं न्याय', type: 'Major Arcana', keywords: ['Truth', 'Fairness'] },
  { id: 13, name: 'The Hanged Man', hindiName: 'समर्पण एवं नया दृष्टिकोण', type: 'Major Arcana', keywords: ['Surrender', 'New Perspective'] },
  { id: 14, name: 'Death & Rebirth', hindiName: 'नवजीवन एवं कायाकल्प', type: 'Major Arcana', keywords: ['Transformation', 'Rebirth'] },
  { id: 15, name: 'Temperance', hindiName: 'संयम एवं संतुलन', type: 'Major Arcana', keywords: ['Balance', 'Moderation'] },
  { id: 16, name: 'The Devil', hindiName: 'बंधन मुक्ति', type: 'Major Arcana', keywords: ['Overcoming Temptation', 'Breaking Chains'] },
  { id: 17, name: 'The Tower', hindiName: 'आकस्मिक जागृति', type: 'Major Arcana', keywords: ['Breakthrough', 'Truth Revealed'] },
  { id: 18, name: 'The Star', hindiName: 'आशा का तारा', type: 'Major Arcana', keywords: ['Hope', 'Inspiration', 'Faith'] },
  { id: 19, name: 'The Moon', hindiName: 'चंद्र प्रभा', type: 'Major Arcana', keywords: ['Subconscious Mind', 'Vivid Dreams'] },
  { id: 20, name: 'The Sun', hindiName: 'सूर्य सिद्धि', type: 'Major Arcana', keywords: ['Success', 'Joy', 'Vitality'] },
  { id: 21, name: 'Judgement', hindiName: 'आत्मबोध एवं पुनर्जागरण', type: 'Major Arcana', keywords: ['Awakening', 'Life Calling'] },
  { id: 22, name: 'The World', hindiName: 'ब्रह्मांडीय सिद्धि', type: 'Major Arcana', keywords: ['Completion', 'Wholeness'] },
];

// Missing number remedies (9)
const MISSING_NUMBER_REMEDIES = {
  1: { planet: 'Sun (सूर्य)', element: 'Water (उत्तर दिशा)', impact: 'करियर में दिशाहीनता, आत्मविश्वास की कमी', upay: ['तांबे के लोटे से सूर्य को जल अर्पित करें', 'उत्तर दिशा में जल का फव्वारा लगाएं', 'रूबी या सूर्य यंत्र धारण करें'] },
  2: { planet: 'Moon (चंद्र)', element: 'Earth (दक्षिण-पश्चिम)', impact: 'भावनात्मक अस्थिरता, रिश्तों में कड़वाहट', upay: ['पूर्णिमा पर चंद्र दर्शन करें', 'माता का आशीर्वाद लें', 'दक्षिण-पश्चिम में क्रिस्टल बॉल रखें'] },
  3: { planet: 'Jupiter (गुरु)', element: 'Wood (पूर्व)', impact: 'ज्ञान में कमी, बड़ों का मार्गदर्शन न मिलना', upay: ['तुलसी की माला धारण करें', 'गुरुवार को पीले वस्त्र पहनें', 'पूर्व दिशा में हरे पौधे लगाएं'] },
  4: { planet: 'Rahu (राहु)', element: 'Wood (दक्षिण-पूर्व)', impact: 'वित्तीय अनुशासन की कमी', upay: ['हरे रंग का पेन रखें', 'बांस का पौधा लगाएं', 'भैरव की आराधना करें'] },
  5: { planet: 'Mercury (बुध)', element: 'Earth (ब्रह्मस्थान)', impact: 'जीवन में असंतुलन, व्यापार में हानि', upay: ['ब्रह्मस्थान स्वच्छ रखें', 'सिट्रीन ब्रेसलेट धारण करें', 'गाय को हरा चारा खिलाएं'] },
  6: { planet: 'Venus (शुक्र)', element: 'Metal (उत्तर-पश्चिम)', impact: 'सुख-सुविधाओं में कमी', upay: ['सुनहरी धातु की घड़ी पहनें', 'विंड चाइम लगाएं', 'शुक्रवार को सफेद वस्तुओं का दान करें'] },
  7: { planet: 'Ketu (केतु)', element: 'Metal (पश्चिम)', impact: 'संतान संबंधी चिंताएं', upay: ['सफेद-काले तिल बहते जल में प्रवाहित करें', 'कुत्तों को रोटी खिलाएं', 'पश्चिम में चांदी का सिक्का रखें'] },
  8: { planet: 'Saturn (शनि)', element: 'Earth (उत्तर-पूर्व)', impact: 'निर्णय में जल्दबाजी, धैर्य की कमी', upay: ['पीपल के नीचे तेल का दीपक जलाएं', 'ईशान कोण को क्रिस्टल लोटस से सजाएं', 'एमेथिस्ट धारण करें'] },
  9: { planet: 'Mars (मंगल)', element: 'Fire (दक्षिण)', impact: 'उत्साह की कमी, क्रोध', upay: ['हनुमान चालीसा पढ़ें', 'दक्षिण में लाल बल्ब लगाएं', 'लाल मोली धारण करें'] },
};

// ============================================================================
// SEED FUNCTION
// ============================================================================
async function seed() {
  await connectDB();

  const blocks = [];

  // 1. Remedies (84)
  for (const [sign, days] of Object.entries(REMEDIES_BY_SIGN_WEEKDAY)) {
    for (const [day, text] of Object.entries(days)) {
      blocks.push({
        key: `remedy_${sign.toLowerCase()}_${day.toLowerCase()}`,
        category: 'remedy',
        subCategory: day.toLowerCase(),
        label: sign,
        content: { text },
      });
    }
  }

  // 2. Sign traits (12)
  for (const [sign, traits] of Object.entries(SIGN_TRAITS)) {
    blocks.push({
      key: `sign_traits_${sign.toLowerCase()}`,
      category: 'zodiac_encyclopedia',
      subCategory: 'traits',
      label: sign,
      content: traits,
    });
  }

  // 3. Zodiac encyclopedia (12)
  for (const [sign, content] of Object.entries(ZODIAC_ENCYCLOPEDIA)) {
    blocks.push({
      key: `zodiac_encyclopedia_${sign.toLowerCase()}`,
      category: 'zodiac_encyclopedia',
      subCategory: 'full_profile',
      label: sign,
      content,
    });
  }

  // 4. Tarot deck (22)
  for (const card of TAROT_DECK) {
    blocks.push({
      key: `tarot_card_${card.id}`,
      category: 'tarot_deck',
      subCategory: 'major_arcana',
      label: card.name,
      content: card,
    });
  }

  // 5. Missing number remedies (9)
  for (const [num, content] of Object.entries(MISSING_NUMBER_REMEDIES)) {
    blocks.push({
      key: `missing_number_${num}`,
      category: 'missing_number',
      subCategory: 'remedy',
      label: `Number ${num}`,
      content: { number: parseInt(num, 10), ...content },
    });
  }

  // Insert (skip duplicates)
  let inserted = 0;
  let skipped = 0;

  for (const block of blocks) {
    const exists = await ContentBlock.findOne({ key: block.key });
    if (exists) {
      skipped++;
      continue;
    }
    await ContentBlock.create(block);
    inserted++;
  }

  console.log(`\n✅ CMS seed complete:`);
  console.log(`   Inserted: ${inserted}`);
  console.log(`   Skipped (already exists): ${skipped}`);
  console.log(`   Total blocks: ${blocks.length}`);

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});