// const dotenv = require('dotenv');
// dotenv.config();

// const connectDB = require('../config/db');
// const TarotCard = require('../models/TarotCard.model');

// const DEFAULT_DECK = [
//   {
//     id: 1,
//     name: 'The Fool',
//     hindiName: 'निष्पाप पथिक (The Fool)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Air',
//     keywords: ['New Beginnings', 'Innocence', 'Leap of Faith', 'Spontaneity', 'Divine Trust'],
//     meaning: 'The Fool represents fresh beginnings, pure potential, and the courage to take a leap of faith into the unknown. Leave past baggage behind and step forward with an open heart.',
//     insightText: 'A divine opportunity is waiting to unfold today. Do not fear taking the first step; the universe is guiding your footsteps with gentle grace.',
//     advice: "Embrace a beginner's mindset today. Release overthinking, trust divine timing, and welcome spontaneous positive decisions.",
//     affirmation: 'I trust the journey of life with an open heart and fearless faith.',
//     luckyColor: 'Golden Yellow',
//     luckyNumber: 0,
//     luckyTime: '06:00 AM - 08:30 AM',
//     cosmicEnergyScore: 92,
//     displayOrder: 1,
//   },
//   {
//     id: 2,
//     name: 'The Magician',
//     hindiName: 'संकल्प शक्ति (The Magician)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Air',
//     keywords: ['Manifestation', 'Resourcefulness', 'Willpower', 'Creative Power', 'Focus'],
//     meaning: 'The Magician channels cosmic energy from the heavens down into the earthly realm. All the four elements (Earth, Air, Fire, Water) are within your grasp to turn thoughts into reality.',
//     insightText: 'You possess every skill and resource required to succeed today. Align your intent with focused action and watch obstacles dissolve.',
//     advice: 'Channel your energy toward one clear priority today. Speak words of power and execute tasks with unwavering confidence.',
//     affirmation: 'As above, so below; I have the cosmic power to manifest my destiny.',
//     luckyColor: 'Royal Red',
//     luckyNumber: 1,
//     luckyTime: '09:00 AM - 11:30 AM',
//     cosmicEnergyScore: 96,
//     displayOrder: 2,
//   },
//   {
//     id: 3,
//     name: 'The High Priestess',
//     hindiName: 'दिव्य अंतर्दृष्टि (The High Priestess)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Water',
//     keywords: ['Intuition', 'Sacred Knowledge', 'Divine Feminine', 'Subconscious Mind', 'Serenity'],
//     meaning: 'The High Priestess sits between the pillars of darkness and light, guarding the veil of hidden mysteries. She calls upon you to listen to your quiet inner voice.',
//     insightText: "Logic alone will not solve today's dilemma. Sit in silent contemplation; your gut feeling holds the exact answer you seek.",
//     advice: 'Trust your dreams, premonitions, and quiet inner promptings. Avoid hasty decisions until inner peace is fully restored.',
//     affirmation: 'My intuition is a direct bridge to the divine cosmic wisdom.',
//     luckyColor: 'Silver Blue',
//     luckyNumber: 2,
//     luckyTime: '07:30 PM - 09:30 PM',
//     cosmicEnergyScore: 94,
//     displayOrder: 3,
//   },
//   {
//     id: 4,
//     name: 'The Empress',
//     hindiName: 'सृजन एवं समृद्धि (The Empress)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Earth',
//     keywords: ['Abundance', 'Nurturing', 'Creativity', 'Feminine Grace', 'Nature'],
//     meaning: 'The Empress is the universal mother of harvest, beauty, and abundant life. Her presence brings peace, nourishment, and creative fruition to all endeavors.',
//     insightText: 'A wave of warmth, creative inspiration, and material harmony surrounds your day. Seeds planted earlier are starting to blossom beautifully.',
//     advice: 'Nurture yourself and those around you. Express gratitude for simple pleasures, family bonds, and the gifts of mother nature.',
//     affirmation: 'Abundance flows freely into my life in all forms.',
//     luckyColor: 'Emerald Green',
//     luckyNumber: 3,
//     luckyTime: '10:00 AM - 12:30 PM',
//     cosmicEnergyScore: 98,
//     displayOrder: 4,
//   },
//   {
//     id: 5,
//     name: 'The Emperor',
//     hindiName: 'अनुशासन एवं सत्ता (The Emperor)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Authority', 'Structure', 'Protection', 'Discipline', 'Leadership'],
//     meaning: 'The Emperor embodies structural order, protective strength, and wise governance. He establishes solid foundations where chaos once ruled.',
//     insightText: 'Today requires strategic clarity, discipline, and emotional firmness. Lead by example and do not waver on your core principles.',
//     advice: 'Bring structured order to your workspace, finances, or family plans. Clear boundaries and disciplined execution guarantee success.',
//     affirmation: 'I stand firm in my authority and build lasting stability with wisdom.',
//     luckyColor: 'Crimson Orange',
//     luckyNumber: 4,
//     luckyTime: '08:00 AM - 10:30 AM',
//     cosmicEnergyScore: 91,
//     displayOrder: 5,
//   },
//   {
//     id: 6,
//     name: 'The Hierophant',
//     hindiName: 'गुरु कृपा (The Hierophant)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Earth',
//     keywords: ['Spiritual Wisdom', 'Tradition', 'Mentorship', 'Dharma', 'Moral Guidance'],
//     meaning: 'The Hierophant represents the sacred bridge between ancestral spiritual tradition and personal duty (Dharma). He invites learning from wise masters.',
//     insightText: 'Seek council from an experienced elder, mentor, or classical spiritual text today. Ground your actions in timeless dharmic ethics.',
//     advice: 'Do not rush to reinvent the wheel. Follow proven protocols, show respect to teachers and elders, and honor your inner moral compass.',
//     affirmation: 'I walk the path of truth, wisdom, and ancestral grace.',
//     luckyColor: 'Saffron Gold',
//     luckyNumber: 5,
//     luckyTime: '07:00 AM - 09:00 AM',
//     cosmicEnergyScore: 93,
//     displayOrder: 6,
//   },
//   {
//     id: 7,
//     name: 'The Lovers',
//     hindiName: 'सामंजस्य एवं प्रेम (The Lovers)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Air',
//     keywords: ['Love', 'Harmony', 'Soul Alignment', 'Relationships', 'Conscious Choices'],
//     meaning: 'The Lovers card signifies divine love, emotional harmony, and values alignment. It points to a meaningful union of hearts and an important ethical choice.',
//     insightText: 'Your relationships are bathed in cosmic healing today. Open, heart-centered communication will melt misunderstandings effortlessly.',
//     advice: 'Choose love over ego. When making decisions, align with what truly feels authentic to your core values and soul purpose.',
//     affirmation: 'I attract loving, harmonious, and uplifting energy in every connection.',
//     luckyColor: 'Rose Pink',
//     luckyNumber: 6,
//     luckyTime: '05:00 PM - 07:30 PM',
//     cosmicEnergyScore: 97,
//     displayOrder: 7,
//   },
//   {
//     id: 8,
//     name: 'The Chariot',
//     hindiName: 'विजयी सारथी (The Chariot)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Water',
//     keywords: ['Willpower', 'Triumph', 'Focus', 'Overcoming Obstacles', 'Determination'],
//     meaning: 'The Chariot is the symbol of unshakeable willpower conquering conflicting forces. It heralds breakthrough victory achieved through focused resolve.',
//     insightText: 'No matter what friction or cross-winds attempt to derail you today, keep your hands steady on the reins. Triumph is at hand.',
//     advice: 'Harness contradictory emotions into a single laser-focused direction. Maintain relentless discipline and push projects past the finish line.',
//     affirmation: 'I am the captain of my fate; with willpower, I overcome every hurdle.',
//     luckyColor: 'Steel Blue',
//     luckyNumber: 7,
//     luckyTime: '11:00 AM - 01:30 PM',
//     cosmicEnergyScore: 95,
//     displayOrder: 8,
//   },
//   {
//     id: 9,
//     name: 'Strength',
//     hindiName: 'आत्मबल एवं करुणा (Strength)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Inner Strength', 'Compassion', 'Patience', 'Courage', 'Grace Under Pressure'],
//     meaning: 'Strength is not raw physical force, but gentle mastery over the lower instincts of fear and anger through patience, love, and serene confidence.',
//     insightText: 'You have immense spiritual fortitude within you. Tame challenging situations with kindness, calm diplomacy, and quiet composure.',
//     advice: 'Do not react impulsively to provocation today. Gentle persistence and emotional grace will disarm any hostility.',
//     affirmation: 'My gentle spirit holds supreme power and calm resilience.',
//     luckyColor: 'Amber Gold',
//     luckyNumber: 8,
//     luckyTime: '02:00 PM - 04:30 PM',
//     cosmicEnergyScore: 94,
//     displayOrder: 9,
//   },
//   {
//     id: 10,
//     name: 'The Hermit',
//     hindiName: 'तपस्वी एवं आत्ममंथन (The Hermit)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Earth',
//     keywords: ['Soul Searching', 'Inner Light', 'Solitude', 'Introspection', 'Wisdom'],
//     meaning: 'The Hermit carries a lantern of truth upon the snowy mountaintop, inviting you into sacred solitude to illuminate the authentic path ahead.',
//     insightText: 'Step back momentarily from outer noise and social chaos. The quiet sanctuary of your own mind contains deep clarity.',
//     advice: 'Dedicate 15 minutes today to silent meditation, journaling, or self-reflection. Trust the wisdom that speaks in whispers.',
//     affirmation: 'In the stillness of my soul, divine truth shines brightly.',
//     luckyColor: 'Slate Gray',
//     luckyNumber: 9,
//     luckyTime: '08:00 PM - 10:00 PM',
//     cosmicEnergyScore: 89,
//     displayOrder: 10,
//   },
//   {
//     id: 11,
//     name: 'Wheel of Fortune',
//     hindiName: 'भाग्य चक्र (Wheel of Fortune)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Good Luck', 'Karma', 'Cycles of Life', 'Destiny', 'Positive Breakthrough'],
//     meaning: 'The cosmic wheel turns in your favor. What seemed delayed or difficult is shifting rapidly toward good fortune and auspicious synchronicity.',
//     insightText: 'Unexpected positive news or lucky encounters are likely today. Welcome sudden turns of events; the universe is rearranging for your highest good.',
//     advice: 'Stay optimistic, flexible, and ready to seize sudden opportunities. Remember that karma generously rewards sincere effort.',
//     affirmation: 'The cosmic wheel turns in my favor; I welcome divine luck and abundance.',
//     luckyColor: 'Bright Purple',
//     luckyNumber: 10,
//     luckyTime: '01:00 PM - 03:00 PM',
//     cosmicEnergyScore: 99,
//     displayOrder: 11,
//   },
//   {
//     id: 12,
//     name: 'Justice',
//     hindiName: 'सत्य एवं न्याय (Justice)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Air',
//     keywords: ['Truth', 'Fairness', 'Karmic Balance', 'Integrity', 'Clarity'],
//     meaning: 'Justice holds the double-edged sword of truth and the balanced scales of equity. Cause and effect are aligned; righteousness prevails.',
//     insightText: 'Legal, financial, or personal disputes are resolving toward equitable harmony. Act with total transparency and honesty today.',
//     advice: 'Weigh all pros and cons before signing agreements or giving commitments. Uphold impeccable integrity; the scales will favor you.',
//     affirmation: 'I act with truth and honor, trusting that divine justice protects me.',
//     luckyColor: 'Navy Blue',
//     luckyNumber: 11,
//     luckyTime: '10:30 AM - 12:30 PM',
//     cosmicEnergyScore: 90,
//     displayOrder: 12,
//   },
//   {
//     id: 13,
//     name: 'The Hanged Man',
//     hindiName: 'समर्पण एवं नया दृष्टिकोण (The Hanged Man)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Water',
//     keywords: ['Surrender', 'New Perspective', 'Patience', 'Letting Go', 'Enlightenment'],
//     meaning: 'The Hanged Man suspends himself willingly by one foot with a halo around his head. By pausing resistance and letting go, profound insight is gained.',
//     insightText: 'If a project or situation feels temporarily paused, do not force it. This sacred pause allows you to see things from a revolutionary new angle.',
//     advice: 'Release the need to control the uncontrollable today. Surrender anxiety to the divine and look at challenges as blessings in disguise.',
//     affirmation: 'I surrender to the natural flow of life and gain divine clarity.',
//     luckyColor: 'Aqua Cyan',
//     luckyNumber: 12,
//     luckyTime: '03:30 PM - 05:30 PM',
//     cosmicEnergyScore: 88,
//     displayOrder: 13,
//   },
//   {
//     id: 14,
//     name: 'Death & Rebirth',
//     hindiName: 'नवजीवन एवं कायाकल्प (Death & Rebirth)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Water',
//     keywords: ['Transformation', 'Rebirth', 'New Chapter', 'Clearing Old Energy', 'Liberation'],
//     meaning: 'Not physical death, but the sacred death of obsolete habits, worn-out patterns, and past baggage. It makes room for an extraordinary rebirth.',
//     insightText: 'An old chapter is closing to make space for a far brighter tomorrow. Do not mourn what must fall away; celebrate the dawn of the new.',
//     advice: 'Cleanse your living space, let go of outdated grudges, and warmly embrace the transformation underway in your life.',
//     affirmation: 'I release what no longer serves me and step into my rebirth with joy.',
//     luckyColor: 'Charcoal Black & White',
//     luckyNumber: 13,
//     luckyTime: '06:00 PM - 08:00 PM',
//     cosmicEnergyScore: 92,
//     displayOrder: 14,
//   },
//   {
//     id: 15,
//     name: 'Temperance',
//     hindiName: 'संयम एवं संतुलन (Temperance)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Balance', 'Moderation', 'Patience', 'Harmony', 'Inner Peace'],
//     meaning: 'An angel pours liquid between two golden vessels without spilling a drop, synthesizing opposites into perfect spiritual harmony.',
//     insightText: 'Maintain calm composure in all interactions today. The middle path of balance and temperance is your safest highway to success.',
//     advice: 'Avoid extremes in diet, speech, spending, or work hours. Harmonize conflicting viewpoints with empathetic diplomacy.',
//     affirmation: 'I am centered, calm, and gracefully balanced in all aspects of my life.',
//     luckyColor: 'Pastel Lavender',
//     luckyNumber: 14,
//     luckyTime: '09:00 AM - 11:00 AM',
//     cosmicEnergyScore: 93,
//     displayOrder: 15,
//   },
//   {
//     id: 16,
//     name: 'The Devil',
//     hindiName: 'बंधन मुक्ति (The Devil / Liberation)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Earth',
//     keywords: ['Overcoming Temptation', 'Breaking Chains', 'Self-Awareness', 'Reclaiming Power'],
//     meaning: 'The Devil represents self-imposed chains of fear, unhealthy dependencies, or limiting mental illusions. Recognizing them dissolves their power completely.',
//     insightText: 'You hold the key to unlock your own cage. Today offers profound liberation from doubts, addictions, or toxic thought patterns.',
//     advice: 'Identify where you feel constrained or powerless, and realize the power was always yours. Break free and reclaim your sovereignty.',
//     affirmation: 'I break all limiting chains and claim my true spiritual freedom.',
//     luckyColor: 'Deep Maroon',
//     luckyNumber: 15,
//     luckyTime: '04:00 PM - 06:00 PM',
//     cosmicEnergyScore: 87,
//     displayOrder: 16,
//   },
//   {
//     id: 17,
//     name: 'The Tower',
//     hindiName: 'आकस्मिक जागृति (The Tower)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Breakthrough', 'Truth Revealed', 'Awakening', 'Liberating Change', 'New Foundation'],
//     meaning: 'Lightning strikes false structures built on illusions, shattering facades to uncover solid bedrock. It is a liberating lightning bolt of truth.',
//     insightText: 'Sudden realizations or rapid shifts today are cosmic blessings in disguise. They sweep away false illusions to protect your real growth.',
//     advice: 'Do not panic if routines get disrupted. Welcome truth, ground yourself, and begin building upon unshakeable foundations.',
//     affirmation: 'Through every sudden change, divine light guides me to stronger ground.',
//     luckyColor: 'Bright Coral',
//     luckyNumber: 16,
//     luckyTime: '12:00 PM - 02:00 PM',
//     cosmicEnergyScore: 89,
//     displayOrder: 17,
//   },
//   {
//     id: 18,
//     name: 'The Star',
//     hindiName: 'आशा का तारा (The Star)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Air',
//     keywords: ['Hope', 'Inspiration', 'Faith', 'Healing', 'Divine Blessings'],
//     meaning: 'The Star shines radiant light after the storm, pouring pure waters of renewal and serene faith into the thirsty earth and human spirit.',
//     insightText: 'A deeply peaceful, healing, and inspiring energy fills your aura today. Dreams that felt distant are aligning within your reach.',
//     advice: 'Keep your hope high and express your creative wishes to the universe. Share your light and uplift someone in need.',
//     affirmation: 'I am filled with luminous hope, peace, and eternal divine grace.',
//     luckyColor: 'Aquamarine',
//     luckyNumber: 17,
//     luckyTime: '07:00 PM - 09:30 PM',
//     cosmicEnergyScore: 99,
//     displayOrder: 18,
//   },
//   {
//     id: 19,
//     name: 'The Moon',
//     hindiName: 'चंद्र प्रभा एवं अंतःचेतना (The Moon)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Water',
//     keywords: ['Subconscious Mind', 'Vivid Dreams', 'Emotional Clarity', 'Clairvoyance', 'Mystery'],
//     meaning: 'The Moon illuminates the mystical landscape of the subconscious, urging you through the shadows of uncertainty toward emotional enlightenment.',
//     insightText: 'Pay close attention to subtle hunches, nocturnal dreams, and emotional undercurrents today. Not everything is as it appears on the surface.',
//     advice: 'Postpone major financial gambles if facts remain murky. Clarify unspoken assumptions and trust what your sixth sense detects.',
//     affirmation: 'I navigate through all uncertainties with calm inner vision and intuition.',
//     luckyColor: 'Pearl White',
//     luckyNumber: 18,
//     luckyTime: '08:30 PM - 11:00 PM',
//     cosmicEnergyScore: 91,
//     displayOrder: 19,
//   },
//   {
//     id: 20,
//     name: 'The Sun',
//     hindiName: 'सूर्य सिद्धि एवं आनंद (The Sun)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Success', 'Joy', 'Vitality', 'Celebration', 'Radiant Clarity'],
//     meaning: 'The Sun is the most auspicious card in the Tarot. It brings blazing joy, vitality, success, warm friendships, and total spiritual liberation.',
//     insightText: 'Brilliant success and contagious joy accompany you today! Whatever you touch is infused with radiant vitality and warm appreciation.',
//     advice: 'Step boldly into the spotlight! Share your happiness with family and colleagues, celebrate your achievements, and radiate warmth.',
//     affirmation: 'I am radiant, joyful, and completely aligned with cosmic abundance.',
//     luckyColor: 'Pure Gold',
//     luckyNumber: 19,
//     luckyTime: '07:30 AM - 10:30 AM',
//     cosmicEnergyScore: 100,
//     displayOrder: 20,
//   },
//   {
//     id: 21,
//     name: 'Judgement',
//     hindiName: 'आत्मबोध एवं पुनर्जागरण (Judgement)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Fire',
//     keywords: ['Awakening', 'Life Calling', 'Clear Judgment', 'Forgiveness', 'Renewal'],
//     meaning: 'The archangel blows the cosmic horn, awakening souls to their higher purpose and inviting complete forgiveness of the past.',
//     insightText: 'You are called to rise into a higher version of yourself today. Past karma is settled; a profound spiritual awakening is taking place.',
//     advice: "Forgive yourself and others completely. Answer your soul's inner calling without hesitation or regret.",
//     affirmation: 'I rise above past limitations to answer my sacred soul calling.',
//     luckyColor: 'Sky Blue',
//     luckyNumber: 20,
//     luckyTime: '06:30 AM - 09:00 AM',
//     cosmicEnergyScore: 96,
//     displayOrder: 21,
//   },
//   {
//     id: 22,
//     name: 'The World',
//     hindiName: 'ब्रह्मांडीय सिद्धि एवं पूर्णता (The World)',
//     type: 'Major Arcana',
//     suit: 'Trumps',
//     element: 'Earth',
//     keywords: ['Completion', 'Wholeness', 'Fulfillment', 'Cosmic Harmony', 'Triumph'],
//     meaning: 'The final triumph of the Tarot journey: the dancing soul encircled in a golden wreath, in perfect harmony with the four cosmic realms.',
//     insightText: 'A major cycle of effort reaches fulfilling completion today. The universe salutes your perseverance with deep peace and triumph.',
//     advice: 'Acknowledge how far you have journeyed. Celebrate your wholeness, step into the global arena, and welcome the next glorious horizon.',
//     affirmation: 'I am one with the universe; my life is whole, blessed, and complete.',
//     luckyColor: 'Royal Indigo',
//     luckyNumber: 21,
//     luckyTime: '11:00 AM - 02:00 PM',
//     cosmicEnergyScore: 100,
//     displayOrder: 22,
//   },
// ];

// async function seed() {
//   await connectDB();

//   let inserted = 0;
//   let skipped = 0;

//   for (const card of DEFAULT_DECK) {
//     const exists = await TarotCard.findOne({ id: card.id });
//     if (exists) {
//       skipped++;
//       continue;
//     }
//     await TarotCard.create(card);
//     inserted++;
//   }

//   console.log(`\n✅ Tarot deck seeded:`);
//   console.log(`   Inserted: ${inserted}`);
//   console.log(`   Skipped (already exist): ${skipped}`);
//   console.log(`   Total: ${DEFAULT_DECK.length}`);

//   process.exit(0);
// }

// seed().catch((err) => {
//   console.error('Seed error:', err);
//   process.exit(1);
// });

/**
 * Tarot Seed Script — v2 (upsert mode)
 *
 * Behavior:
 *   - If card does NOT exist → create with all fields
 *   - If card EXISTS but has empty fields → fill only those empty fields
 *   - Preserves: imageUrl, backImageUrl, stats, isActive, displayOrder,
 *                createdAt, createdBy, updatedBy
 *
 * Sources merged:
 *   1. ./tarotSeedData.js      — base 22 cards (upright)
 *   2. ./tarotReversals.js     — reversed meanings
 *   3. ./tarotCategories.js    — category overlays (love/career/...)
 *
 * Run: npm run seed:tarot
 */

/**
 * Tarot Seed Script — v3 (FIXED for nested categories)
 *
 * FIX: `updateOne` silently ignored `uprightCategories` /
 * `reversedCategories` due to Mongoose sub-schema strict mode.
 * Now uses document fetch + direct mutation + markModified + save()
 * which persists nested sub-documents correctly.
 *
 * Behavior:
 *   - New card → create with full data
 *   - Existing card → fill ONLY empty fields (preserves images/stats)
 *   - Never overwrites: imageUrl, backImageUrl, isActive, displayOrder,
 *     stats (totalDraws, selectedCount, etc.), createdAt, createdBy, updatedBy
 *
 * Sources:
 *   1. ./tarotSeedData.js      — base 22 cards (upright)
 *   2. ./tarotReversals.js     — reversed meanings
 *   3. ./tarotCategories.js    — category overlays (love/career/...)
 *
 * Run: npm run seed:tarot
 */

const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const TarotCard = require('../models/TarotCard.model');
const DEFAULT_DECK = require('./tarotSeedData');
const TAROT_REVERSALS = require('./tarotReversals');
const TAROT_CATEGORIES = require('./tarotCategories');

const CATEGORIES = ['general', 'love', 'career', 'health', 'finance', 'spiritual'];

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────
function isBlank(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.values(value).every(isBlank);
  return false;
}

function buildFullCard(baseCard) {
  const reversal = TAROT_REVERSALS[baseCard.id] || {};
  const categories = TAROT_CATEGORIES[baseCard.id] || {};

  // Upright categories — merge base → global fallback
  const uprightCategories = {};
  for (const cat of CATEGORIES) {
    uprightCategories[cat] =
      baseCard.uprightCategories?.[cat] || categories[cat] || '';
  }

  // Reversed categories — base only (no global fallback)
  const reversedCategories = {};
  for (const cat of CATEGORIES) {
    reversedCategories[cat] = baseCard.reversedCategories?.[cat] || '';
  }

  return {
    ...baseCard,
    reversedMeaning: baseCard.reversedMeaning || reversal.meaning || '',
    reversedInsightText: baseCard.reversedInsightText || reversal.insightText || '',
    reversedAdvice: baseCard.reversedAdvice || reversal.advice || '',
    reversedAffirmation: baseCard.reversedAffirmation || reversal.affirmation || '',
    uprightCategories,
    reversedCategories,
    rulingPlanet: baseCard.rulingPlanet || '',
    zodiacSign: baseCard.zodiacSign || '',
    element2: baseCard.element2 || '',
    symbol: baseCard.symbol || '',
    imageUrl: baseCard.imageUrl || '',
    backImageUrl: baseCard.backImageUrl || '',
  };
}

// ─────────────────────────────────────────────────────────────────
// Main seed
// ─────────────────────────────────────────────────────────────────
async function seed() {
  await connectDB();

  let created = 0;
  let updated = 0;
  let untouched = 0;

  // Sanity check — ensure source files are loaded
  console.log('🔍 Source files check:');
  console.log(`   tarotSeedData  : ${DEFAULT_DECK.length} cards`);
  console.log(`   tarotReversals : ${Object.keys(TAROT_REVERSALS).length} cards`);
  console.log(`   tarotCategories: ${Object.keys(TAROT_CATEGORIES).length} cards\n`);

  if (Object.keys(TAROT_CATEGORIES).length === 0) {
    console.error('❌ tarotCategories.js is EMPTY. Fill it and rerun.');
    process.exit(1);
  }
  if (Object.keys(TAROT_REVERSALS).length === 0) {
    console.error('❌ tarotReversals.js is EMPTY. Fill it and rerun.');
    process.exit(1);
  }

  for (const baseCard of DEFAULT_DECK) {
    const full = buildFullCard(baseCard);
    const existing = await TarotCard.findOne({ id: full.id });

    // ═══════════════════════════════════════════════════════════
    // Case 1: New card → insert everything
    // ═══════════════════════════════════════════════════════════
    if (!existing) {
      await TarotCard.create(full);
      created++;
      console.log(`➕ Created #${full.id} — ${full.name}`);
      continue;
    }

    // ═══════════════════════════════════════════════════════════
    // Case 2: Existing card → fill missing fields on document
    //         (mutate + markModified + save = correct persistence)
    // ═══════════════════════════════════════════════════════════
    let changed = false;
    const changedFields = [];

    // ── Top-level string fields ──────────────────────────────
    const stringFields = [
      'name', 'hindiName', 'type', 'suit', 'element', 'symbol',
      'meaning', 'insightText', 'advice', 'affirmation',
      'reversedMeaning', 'reversedInsightText',
      'reversedAdvice', 'reversedAffirmation',
      'rulingPlanet', 'zodiacSign', 'element2',
      'luckyColor', 'luckyTime',
    ];

    for (const field of stringFields) {
      if (isBlank(existing[field]) && !isBlank(full[field])) {
        existing[field] = full[field];
        changed = true;
        changedFields.push(field);
      }
    }

    // ── Numeric fields (special case: 0 is valid, not blank) ─
    if (
      (existing.luckyNumber === undefined || existing.luckyNumber === null) &&
      full.luckyNumber != null
    ) {
      existing.luckyNumber = full.luckyNumber;
      changed = true;
      changedFields.push('luckyNumber');
    }
    if (
      (existing.cosmicEnergyScore === undefined || existing.cosmicEnergyScore === null) &&
      full.cosmicEnergyScore != null
    ) {
      existing.cosmicEnergyScore = full.cosmicEnergyScore;
      changed = true;
      changedFields.push('cosmicEnergyScore');
    }

    // ── Keywords array ──────────────────────────────────────
    if (
      (!existing.keywords || existing.keywords.length === 0) &&
      full.keywords?.length > 0
    ) {
      existing.keywords = full.keywords;
      changed = true;
      changedFields.push('keywords');
    }

    // ── Upright categories (nested sub-doc) ─────────────────
    // KEY FIX: mutate field + markModified('uprightCategories')
    if (!existing.uprightCategories) {
      existing.uprightCategories = {};
    }
    let upChanged = false;
    for (const cat of CATEGORIES) {
      const current = (existing.uprightCategories[cat] || '').trim();
      const desired = (full.uprightCategories[cat] || '').trim();
      if (!current && desired) {
        existing.uprightCategories[cat] = desired;
        upChanged = true;
      }
    }
    if (upChanged) {
      existing.markModified('uprightCategories');
      changed = true;
      changedFields.push('uprightCategories');
    }

    // ── Reversed categories (nested sub-doc) ────────────────
    if (!existing.reversedCategories) {
      existing.reversedCategories = {};
    }
    let revChanged = false;
    for (const cat of CATEGORIES) {
      const current = (existing.reversedCategories[cat] || '').trim();
      const desired = (full.reversedCategories[cat] || '').trim();
      if (!current && desired) {
        existing.reversedCategories[cat] = desired;
        revChanged = true;
      }
    }
    if (revChanged) {
      existing.markModified('reversedCategories');
      changed = true;
      changedFields.push('reversedCategories');
    }

    // ═══════════════════════════════════════════════════════════
    // Persist — save() correctly handles nested sub-documents
    // ═══════════════════════════════════════════════════════════
    if (!changed) {
      untouched++;
      console.log(`✔️  #${full.id} already complete — ${full.name}`);
      continue;
    }

    await existing.save();
    updated++;
    console.log(
      `🛠️  Updated #${full.id} — ${full.name} (${changedFields.join(', ')})`
    );
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`✅ Tarot seed complete`);
  console.log(`   ➕ Created  : ${created}`);
  console.log(`   🛠️  Updated  : ${updated}`);
  console.log(`   ✔️  Untouched: ${untouched}`);
  console.log(`   📦 Total    : ${DEFAULT_DECK.length}`);
  console.log('═══════════════════════════════════════════════════\n');

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});