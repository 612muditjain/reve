/**
 * Tarot Seed Data — 22 Major Arcana cards
 * Used by:
 *   - seedTarotDeck.js (initial DB seed)
 *   - adminTarot.controller.js (reset to default)
 *   - tarot.controller.js (fallback if DB empty)
 */

// module.exports = [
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

/**
 * Tarot Seed Data — 22 Major Arcana cards
 *
 * Used by:
 *   - src/scripts/seedTarotDeck.js       (initial DB seed)
 *   - src/controllers/admin/adminTarot.controller.js (reset to default)
 *   - src/services/tarot.service.js      (fallback if DB empty)
 *
 * Structure per card:
 *   - Base fields (id, name, hindiName, type, suit, element, keywords, etc.)
 *   - Upright: meaning, insightText, advice, affirmation
 *   - Reversed: reversedMeaning, reversedInsightText, reversedAdvice, reversedAffirmation
 *   - Categories: uprightCategories { general, love, career, health, finance, spiritual }
 *   - reversedCategories (same shape)
 *   - Metadata: luckyColor, luckyNumber, luckyTime, cosmicEnergyScore, displayOrder, imageUrl
 */

module.exports = [
  // ────────────────────────────────────────────────────────────────
  // 1. THE FOOL
  // ────────────────────────────────────────────────────────────────
  {
    id: 1,
    name: 'The Fool',
    hindiName: 'निष्पाप पथिक (The Fool)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Air',
    keywords: ['New Beginnings', 'Innocence', 'Leap of Faith', 'Spontaneity', 'Divine Trust'],
    symbol: '🌄',
    meaning:
      'The Fool represents fresh beginnings, pure potential, and the courage to take a leap of faith into the unknown. Leave past baggage behind and step forward with an open heart.',
    insightText:
      'A divine opportunity is waiting to unfold today. Do not fear taking the first step; the universe is guiding your footsteps with gentle grace.',
    advice:
      "Embrace a beginner's mindset today. Release overthinking, trust divine timing, and welcome spontaneous positive decisions.",
    affirmation: 'I trust the journey of life with an open heart and fearless faith.',
    reversedMeaning:
      'The reversed Fool warns of recklessness, hesitation, and fear of stepping into the unknown. You may be holding back from a necessary leap of faith.',
    reversedInsightText:
      'Fear of the unknown is paralyzing your forward movement. The universe is asking you to trust even when the path is not fully visible.',
    reversedAdvice:
      'Acknowledge what you are avoiding. Take one small brave step today rather than waiting for perfect certainty.',
    reversedAffirmation:
      'I release fear and trust that every step forward is divinely guided.',
    uprightCategories: {
      general: 'New beginnings are calling.',
      love: 'Be open to new connections; first meetings could spark something meaningful.',
      career: 'A new project or role is approaching — say yes to the unfamiliar.',
      finance: 'A fresh financial opportunity is opening doors.',
      health: 'Start a gentle new wellness routine.',
      spiritual: 'Your spiritual journey is entering a new chapter.',
    },
    reversedCategories: {
      general: 'Fear of change is blocking you.',
      love: 'Hesitation in love is causing missed chances.',
      career: 'Procrastination delays your progress.',
      finance: 'Reckless spending needs attention.',
      health: 'Nervous energy disrupts wellness.',
      spiritual: 'Disconnection from your path needs healing.',
    },
    rulingPlanet: 'Uranus',
    zodiacSign: 'Aries',
    element2: 'Air',
    luckyColor: 'Golden Yellow',
    luckyNumber: 0,
    luckyTime: '06:00 AM - 08:30 AM',
    cosmicEnergyScore: 92,
    displayOrder: 1,
    imageUrl: '/tarot/major/01-the-fool.png',
    backImageUrl: '/tarot/back/symmetrical.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 2. THE MAGICIAN
  // ────────────────────────────────────────────────────────────────
  {
    id: 2,
    name: 'The Magician',
    hindiName: 'संकल्प शक्ति (The Magician)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Air',
    keywords: ['Manifestation', 'Resourcefulness', 'Willpower', 'Creative Power', 'Focus'],
    symbol: '✨',
    meaning:
      'The Magician channels cosmic energy from the heavens down into the earthly realm. All the four elements are within your grasp to turn thoughts into reality.',
    insightText:
      'You possess every skill and resource required to succeed today. Align your intent with focused action and watch obstacles dissolve.',
    advice:
      'Channel your energy toward one clear priority today. Speak words of power and execute tasks with unwavering confidence.',
    affirmation:
      'As above, so below; I have the cosmic power to manifest my destiny.',
    reversedMeaning:
      'The reversed Magician points to untapped potential, scattered focus, or manipulation. Your power is being wasted on distractions.',
    reversedInsightText:
      'You have all the tools but are misusing them. Scattered energy cannot manifest anything.',
    reversedAdvice:
      'Pick one single priority and channel all resources into it. Stop spreading yourself thin.',
    reversedAffirmation:
      'I focus my power with clarity and manifest only what serves my highest good.',
    uprightCategories: {
      general: 'Your willpower is aligned with opportunity.',
      love: 'Communication and intention will manifest the relationship you want.',
      career: 'Your skills and focus are about to produce tangible results.',
      finance: 'Now is the time to invest skill into income.',
      health: 'Focus your willpower on one healthy habit.',
      spiritual: 'Your manifestation power is at its peak.',
    },
    reversedCategories: {
      general: 'Scattered focus is blocking manifestation.',
      love: 'Miscommunication creates friction.',
      career: 'Wasted talent needs redirection.',
      finance: 'Financial manipulation or shortcuts backfire.',
      health: 'Mental chatter disturbs rest.',
      spiritual: 'Ego blocks spiritual growth.',
    },
    rulingPlanet: 'Mercury',
    zodiacSign: 'Gemini',
    element2: 'Air',
    luckyColor: 'Royal Red',
    luckyNumber: 1,
    luckyTime: '09:00 AM - 11:30 AM',
    cosmicEnergyScore: 96,
    displayOrder: 2,
    imageUrl: '/tarot/major/02-the-magician.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 3. THE HIGH PRIESTESS
  // ────────────────────────────────────────────────────────────────
  {
    id: 3,
    name: 'The High Priestess',
    hindiName: 'दिव्य अंतर्दृष्टि (The High Priestess)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Water',
    keywords: ['Intuition', 'Sacred Knowledge', 'Divine Feminine', 'Subconscious Mind', 'Serenity'],
    symbol: '🌙',
    meaning:
      'The High Priestess sits between the pillars of darkness and light, guarding the veil of hidden mysteries. She calls upon you to listen to your quiet inner voice.',
    insightText:
      "Logic alone will not solve today's dilemma. Sit in silent contemplation; your gut feeling holds the exact answer you seek.",
    advice:
      'Trust your dreams, premonitions, and quiet inner promptings. Avoid hasty decisions until inner peace is fully restored.',
    affirmation:
      'My intuition is a direct bridge to the divine cosmic wisdom.',
    reversedMeaning:
      'The reversed High Priestess suggests ignoring your intuition, hidden secrets surfacing, or disconnection from inner wisdom.',
    reversedInsightText:
      'You already know the answer but are refusing to listen to your own inner voice.',
    reversedAdvice:
      'Silence the external noise today. Journal, meditate, or sit quietly until the truth becomes loud.',
    reversedAffirmation:
      'I honor my inner voice above all outer opinions.',
    uprightCategories: {
      general: 'Trust your inner voice above all.',
      love: 'Trust your gut about a partner — your intuition is accurate.',
      career: 'A hidden opportunity will reveal itself if you stay observant.',
      finance: 'Delay large financial decisions until intuition settles.',
      health: 'Your body is signaling something — listen closely.',
      spiritual: 'Deep inner wisdom is available today.',
    },
    reversedCategories: {
      general: 'Ignoring intuition creates confusion.',
      love: 'Hidden truths in a relationship surface.',
      career: 'Ignoring red flags causes setbacks.',
      finance: 'Unclear financial motives need scrutiny.',
      health: 'Unaddressed symptoms worsen.',
      spiritual: 'Disconnection from inner knowing.',
    },
    rulingPlanet: 'Moon',
    zodiacSign: 'Cancer',
    element2: 'Water',
    luckyColor: 'Silver Blue',
    luckyNumber: 2,
    luckyTime: '07:30 PM - 09:30 PM',
    cosmicEnergyScore: 94,
    displayOrder: 3,
    imageUrl: '/tarot/major/03-the-high-priestess.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 4. THE EMPRESS
  // ────────────────────────────────────────────────────────────────
  {
    id: 4,
    name: 'The Empress',
    hindiName: 'सृजन एवं समृद्धि (The Empress)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Earth',
    keywords: ['Abundance', 'Nurturing', 'Creativity', 'Feminine Grace', 'Nature'],
    symbol: '🌺',
    meaning:
      'The Empress is the universal mother of harvest, beauty, and abundant life. Her presence brings peace, nourishment, and creative fruition to all endeavors.',
    insightText:
      'A wave of warmth, creative inspiration, and material harmony surrounds your day. Seeds planted earlier are starting to blossom beautifully.',
    advice:
      'Nurture yourself and those around you. Express gratitude for simple pleasures, family bonds, and the gifts of mother nature.',
    affirmation:
      'Abundance flows freely into my life in all forms.',
    reversedMeaning:
      'The reversed Empress signals creative block, neglect of self-care, or feeling disconnected from nature and abundance.',
    reversedInsightText:
      'You are giving to others at the cost of your own nourishment.',
    reversedAdvice:
      'Replenish yourself first. Rest, eat well, and do something that brings you joy.',
    reversedAffirmation:
      'I nourish myself so that I can nurture others from a full cup.',
    uprightCategories: {
      general: 'Abundance is ripening.',
      love: 'Nurture and be nurtured — warm relationship energy surrounds you.',
      career: 'Creativity and abundance are flowing into your work.',
      finance: 'Financial abundance is ripening.',
      health: 'Nature, nourishment, and rest heal.',
      spiritual: 'Mother energy surrounds you.',
    },
    reversedCategories: {
      general: 'Self-neglect blocks abundance.',
      love: 'Overgiving in love depletes you.',
      career: 'Creative block needs rest.',
      finance: 'Financial strain from lack of self-care.',
      health: 'Neglected wellbeing demands attention.',
      spiritual: 'Disconnection from nurturing energy.',
    },
    rulingPlanet: 'Venus',
    zodiacSign: 'Taurus',
    element2: 'Earth',
    luckyColor: 'Emerald Green',
    luckyNumber: 3,
    luckyTime: '10:00 AM - 12:30 PM',
    cosmicEnergyScore: 98,
    displayOrder: 4,
    imageUrl: '/tarot/major/04-the-empress.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 5. THE EMPEROR
  // ────────────────────────────────────────────────────────────────
  {
    id: 5,
    name: 'The Emperor',
    hindiName: 'अनुशासन एवं सत्ता (The Emperor)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Authority', 'Structure', 'Protection', 'Discipline', 'Leadership'],
    symbol: '👑',
    meaning:
      'The Emperor embodies structural order, protective strength, and wise governance. He establishes solid foundations where chaos once ruled.',
    insightText:
      'Today requires strategic clarity, discipline, and emotional firmness. Lead by example and do not waver on your core principles.',
    advice:
      'Bring structured order to your workspace, finances, or family plans. Clear boundaries and disciplined execution guarantee success.',
    affirmation:
      'I stand firm in my authority and build lasting stability with wisdom.',
    reversedMeaning:
      'The reversed Emperor indicates loss of control, weak boundaries, or rebellion against structure.',
    reversedInsightText:
      'Lack of discipline or over-control — both are imbalances. True authority is balanced.',
    reversedAdvice:
      'Reassert healthy boundaries gently but firmly. Structure today will prevent tomorrow\'s chaos.',
    reversedAffirmation:
      'I lead with wisdom, not rigidity.',
    uprightCategories: {
      general: 'Structure brings freedom.',
      love: 'Structure and commitment bring stability.',
      career: 'Lead with authority — your discipline pays off.',
      finance: 'Build structure around spending and saving.',
      health: 'Discipline in routine heals.',
      spiritual: 'Honor sacred structure.',
    },
    reversedCategories: {
      general: 'Loss of structure creates chaos.',
      love: 'Over-controlling behavior strains love.',
      career: 'Weak leadership causes confusion.',
      finance: 'Financial chaos needs a plan.',
      health: 'Routine collapse weakens health.',
      spiritual: 'Rebellion against discipline.',
    },
    rulingPlanet: 'Mars',
    zodiacSign: 'Aries',
    element2: 'Fire',
    luckyColor: 'Crimson Orange',
    luckyNumber: 4,
    luckyTime: '08:00 AM - 10:30 AM',
    cosmicEnergyScore: 91,
    displayOrder: 5,
    imageUrl: '/tarot/major/05-the-emperor.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 6. THE HIEROPHANT
  // ────────────────────────────────────────────────────────────────
  {
    id: 6,
    name: 'The Hierophant',
    hindiName: 'गुरु कृपा (The Hierophant)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Earth',
    keywords: ['Spiritual Wisdom', 'Tradition', 'Mentorship', 'Dharma', 'Moral Guidance'],
    symbol: '🔑',
    meaning:
      'The Hierophant represents the sacred bridge between ancestral spiritual tradition and personal duty (Dharma). He invites learning from wise masters.',
    insightText:
      'Seek council from an experienced elder, mentor, or classical spiritual text today. Ground your actions in timeless dharmic ethics.',
    advice:
      'Do not rush to reinvent the wheel. Follow proven protocols, show respect to teachers and elders, and honor your inner moral compass.',
    affirmation:
      'I walk the path of truth, wisdom, and ancestral grace.',
    reversedMeaning:
      'The reversed Hierophant suggests questioning traditions, breaking free from dogma, or spiritual rebellion.',
    reversedInsightText:
      'Outdated rules are choking your growth. It is safe to forge your own path now.',
    reversedAdvice:
      'Distinguish between wisdom worth keeping and tradition worth releasing.',
    reversedAffirmation:
      'I honor the past while walking my own truth.',
    uprightCategories: {
      general: 'Seek guidance — it is available.',
      love: 'A mentor or elder\'s advice on love matters brings clarity.',
      career: 'Seek guidance from a senior who has walked the path.',
      finance: 'Consult a financial elder before decisions.',
      health: 'Follow time-tested health protocols.',
      spiritual: 'Ancient wisdom is knocking.',
    },
    reversedCategories: {
      general: 'Rebellion against outdated rules.',
      love: 'Breaking tradition in love brings freedom.',
      career: 'Questioning corporate norms.',
      finance: 'Financial advice from the past no longer fits.',
      health: 'Traditional health advice needs updating.',
      spiritual: 'Spiritual independence beckons.',
    },
    rulingPlanet: 'Venus',
    zodiacSign: 'Taurus',
    element2: 'Earth',
    luckyColor: 'Saffron Gold',
    luckyNumber: 5,
    luckyTime: '07:00 AM - 09:00 AM',
    cosmicEnergyScore: 93,
    displayOrder: 6,
    imageUrl: '/tarot/major/06-the-hierophant.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 7. THE LOVERS
  // ────────────────────────────────────────────────────────────────
  {
    id: 7,
    name: 'The Lovers',
    hindiName: 'सामंजस्य एवं प्रेम (The Lovers)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Air',
    keywords: ['Love', 'Harmony', 'Soul Alignment', 'Relationships', 'Conscious Choices'],
    symbol: '💞',
    meaning:
      'The Lovers card signifies divine love, emotional harmony, and values alignment. It points to a meaningful union of hearts and an important ethical choice.',
    insightText:
      'Your relationships are bathed in cosmic healing today. Open, heart-centered communication will melt misunderstandings effortlessly.',
    advice:
      'Choose love over ego. When making decisions, align with what truly feels authentic to your core values and soul purpose.',
    affirmation:
      'I attract loving, harmonious, and uplifting energy in every connection.',
    reversedMeaning:
      'The reversed Lovers signals misalignment, broken communication, or a values conflict in relationships.',
    reversedInsightText:
      'A relationship or choice is out of harmony with who you truly are.',
    reversedAdvice:
      'Have the honest conversation you have been avoiding. Alignment matters more than comfort.',
    reversedAffirmation:
      'I choose alignment with my soul over temporary peace.',
    uprightCategories: {
      general: 'Choose with your heart.',
      love: 'Love is in the air — a powerful connection may form or deepen.',
      career: 'A partnership or ethical choice determines your path.',
      finance: 'A financial partnership requires honest alignment.',
      health: 'Harmony of body, mind, and spirit.',
      spiritual: 'The universe is uniting what belongs together.',
    },
    reversedCategories: {
      general: 'Misalignment causes inner conflict.',
      love: 'A relationship is out of harmony.',
      career: 'A misaligned partnership needs honest evaluation.',
      finance: 'Financial partnerships under strain.',
      health: 'Mind-body disconnect demands attention.',
      spiritual: 'Values misalignment blocks growth.',
    },
    rulingPlanet: 'Venus',
    zodiacSign: 'Gemini',
    element2: 'Air',
    luckyColor: 'Rose Pink',
    luckyNumber: 6,
    luckyTime: '05:00 PM - 07:30 PM',
    cosmicEnergyScore: 97,
    displayOrder: 7,
    imageUrl: '/tarot/major/07-the-lovers.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 8. THE CHARIOT
  // ────────────────────────────────────────────────────────────────
  {
    id: 8,
    name: 'The Chariot',
    hindiName: 'विजयी सारथी (The Chariot)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Water',
    keywords: ['Willpower', 'Triumph', 'Focus', 'Overcoming Obstacles', 'Determination'],
    symbol: '🏇',
    meaning:
      'The Chariot is the symbol of unshakeable willpower conquering conflicting forces. It heralds breakthrough victory achieved through focused resolve.',
    insightText:
      'No matter what friction or cross-winds attempt to derail you today, keep your hands steady on the reins. Triumph is at hand.',
    advice:
      'Harness contradictory emotions into a single laser-focused direction. Maintain relentless discipline and push projects past the finish line.',
    affirmation:
      'I am the captain of my fate; with willpower, I overcome every hurdle.',
    reversedMeaning:
      'The reversed Chariot indicates lack of direction, scattered willpower, or giving up before the finish line.',
    reversedInsightText:
      'You have the strength but have lost your bearings. Recover your focus.',
    reversedAdvice:
      'Pause, re-evaluate your goal, then re-commit with fresh determination.',
    reversedAffirmation:
      'I reclaim my direction and move forward with steady resolve.',
    uprightCategories: {
      general: 'Victory is near.',
      love: 'Determined focus resolves relationship hurdles.',
      career: 'Unstoppable momentum is yours today.',
      finance: 'Discipline overrides obstacles.',
      health: 'Your willpower will heal.',
      spiritual: 'Victory through persistence.',
    },
    reversedCategories: {
      general: 'Loss of direction needs realignment.',
      love: 'Relationship drifting without focus.',
      career: 'Scattered energy wastes potential.',
      finance: 'Financial drift requires a plan.',
      health: 'Inconsistency weakens progress.',
      spiritual: 'Lost sense of purpose.',
    },
    rulingPlanet: 'Moon',
    zodiacSign: 'Cancer',
    element2: 'Water',
    luckyColor: 'Steel Blue',
    luckyNumber: 7,
    luckyTime: '11:00 AM - 01:30 PM',
    cosmicEnergyScore: 95,
    displayOrder: 8,
    imageUrl: '/tarot/major/08-the-chariot.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 9. STRENGTH
  // ────────────────────────────────────────────────────────────────
  {
    id: 9,
    name: 'Strength',
    hindiName: 'आत्मबल एवं करुणा (Strength)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Inner Strength', 'Compassion', 'Patience', 'Courage', 'Grace Under Pressure'],
    symbol: '🦁',
    meaning:
      'Strength is not raw physical force, but gentle mastery over the lower instincts of fear and anger through patience, love, and serene confidence.',
    insightText:
      'You have immense spiritual fortitude within you. Tame challenging situations with kindness, calm diplomacy, and quiet composure.',
    advice:
      'Do not react impulsively to provocation today. Gentle persistence and emotional grace will disarm any hostility.',
    affirmation:
      'My gentle spirit holds supreme power and calm resilience.',
    reversedMeaning:
      'The reversed Strength points to self-doubt, low confidence, or giving in to fear and anger.',
    reversedInsightText:
      'Your inner lion is wounded but not defeated. It needs compassion, not force.',
    reversedAdvice:
      'Speak gently to yourself. Confidence returns through small brave acts.',
    reversedAffirmation:
      'My quiet courage is mightier than any outer storm.',
    uprightCategories: {
      general: 'Gentle power prevails.',
      love: 'Gentle courage softens a partner\'s heart.',
      career: 'Compassionate leadership wins respect.',
      finance: 'Patience preserves wealth.',
      health: 'Quiet confidence promotes healing.',
      spiritual: 'Inner strength is your superpower.',
    },
    reversedCategories: {
      general: 'Self-doubt weakens resolve.',
      love: 'Fear blocks vulnerability in love.',
      career: 'Lack of confidence stalls progress.',
      finance: 'Fear-based financial decisions.',
      health: 'Stress weakens immunity.',
      spiritual: 'Faith in self needs rebuilding.',
    },
    rulingPlanet: 'Sun',
    zodiacSign: 'Leo',
    element2: 'Fire',
    luckyColor: 'Amber Gold',
    luckyNumber: 8,
    luckyTime: '02:00 PM - 04:30 PM',
    cosmicEnergyScore: 94,
    displayOrder: 9,
    imageUrl: '/tarot/major/09-strength.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 10. THE HERMIT
  // ────────────────────────────────────────────────────────────────
  {
    id: 10,
    name: 'The Hermit',
    hindiName: 'तपस्वी एवं आत्ममंथन (The Hermit)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Earth',
    keywords: ['Soul Searching', 'Inner Light', 'Solitude', 'Introspection', 'Wisdom'],
    symbol: '🏔️',
    meaning:
      'The Hermit carries a lantern of truth upon the snowy mountaintop, inviting you into sacred solitude to illuminate the authentic path ahead.',
    insightText:
      'Step back momentarily from outer noise and social chaos. The quiet sanctuary of your own mind contains deep clarity.',
    advice:
      'Dedicate 15 minutes today to silent meditation, journaling, or self-reflection. Trust the wisdom that speaks in whispers.',
    affirmation:
      'In the stillness of my soul, divine truth shines brightly.',
    reversedMeaning:
      'The reversed Hermit suggests isolation becoming loneliness, or avoiding needed introspection.',
    reversedInsightText:
      'Solitude has turned into withdrawal. Balance inner work with human connection.',
    reversedAdvice:
      'Reach out to someone today. You are not meant to carry this alone.',
    reversedAffirmation:
      'I am both contemplative and connected.',
    uprightCategories: {
      general: 'In silence, answers arise.',
      love: 'A pause for introspection clarifies your true feelings.',
      career: 'Solitude brings breakthrough insights.',
      finance: 'Review your finances alone before acting.',
      health: 'Rest and reflection restore.',
      spiritual: 'Seek the light within.',
    },
    reversedCategories: {
      general: 'Isolation harms more than helps.',
      love: 'Withdrawal strains relationships.',
      career: 'Avoiding teamwork costs opportunities.',
      finance: 'Ignoring advice creates blind spots.',
      health: 'Loneliness impacts wellbeing.',
      spiritual: 'Avoidance of inner work.',
    },
    rulingPlanet: 'Mercury',
    zodiacSign: 'Virgo',
    element2: 'Earth',
    luckyColor: 'Slate Gray',
    luckyNumber: 9,
    luckyTime: '08:00 PM - 10:00 PM',
    cosmicEnergyScore: 89,
    displayOrder: 10,
    imageUrl: '/tarot/major/10-the-hermit.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 11. WHEEL OF FORTUNE
  // ────────────────────────────────────────────────────────────────
  {
    id: 11,
    name: 'Wheel of Fortune',
    hindiName: 'भाग्य चक्र (Wheel of Fortune)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Good Luck', 'Karma', 'Cycles of Life', 'Destiny', 'Positive Breakthrough'],
    symbol: '🎡',
    meaning:
      'The cosmic wheel turns in your favor. What seemed delayed or difficult is shifting rapidly toward good fortune and auspicious synchronicity.',
    insightText:
      'Unexpected positive news or lucky encounters are likely today. Welcome sudden turns of events; the universe is rearranging for your highest good.',
    advice:
      'Stay optimistic, flexible, and ready to seize sudden opportunities. Remember that karma generously rewards sincere effort.',
    affirmation:
      'The cosmic wheel turns in my favor; I welcome divine luck and abundance.',
    reversedMeaning:
      'The reversed Wheel of Fortune signals bad timing, resistance to change, or a karmic cycle stuck.',
    reversedInsightText:
      'You are fighting the turning of the wheel instead of riding it.',
    reversedAdvice:
      'Let go of control. What feels like a downturn is repositioning you for the next rise.',
    reversedAffirmation:
      'I release resistance and trust the cosmic timing.',
    uprightCategories: {
      general: 'Destiny is turning.',
      love: 'A serendipitous turn is coming in love.',
      career: 'Fortune favors your career today.',
      finance: 'A financial cycle turns favorably.',
      health: 'Unexpected wellness improvements.',
      spiritual: 'Destiny is moving on your behalf.',
    },
    reversedCategories: {
      general: 'Bad timing — pause and reassess.',
      love: 'Relationship timing feels off.',
      career: 'A cycle of setbacks needs patience.',
      finance: 'Financial timing requires caution.',
      health: 'Healing is delayed — stay patient.',
      spiritual: 'Trust the cosmic timing.',
    },
    rulingPlanet: 'Jupiter',
    zodiacSign: 'Sagittarius',
    element2: 'Fire',
    luckyColor: 'Bright Purple',
    luckyNumber: 10,
    luckyTime: '01:00 PM - 03:00 PM',
    cosmicEnergyScore: 99,
    displayOrder: 11,
    imageUrl: '/tarot/major/11-wheel-of-fortune.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 12. JUSTICE
  // ────────────────────────────────────────────────────────────────
  {
    id: 12,
    name: 'Justice',
    hindiName: 'सत्य एवं न्याय (Justice)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Air',
    keywords: ['Truth', 'Fairness', 'Karmic Balance', 'Integrity', 'Clarity'],
    symbol: '⚖️',
    meaning:
      'Justice holds the double-edged sword of truth and the balanced scales of equity. Cause and effect are aligned; righteousness prevails.',
    insightText:
      'Legal, financial, or personal disputes are resolving toward equitable harmony. Act with total transparency and honesty today.',
    advice:
      'Weigh all pros and cons before signing agreements or giving commitments. Uphold impeccable integrity; the scales will favor you.',
    affirmation:
      'I act with truth and honor, trusting that divine justice protects me.',
    reversedMeaning:
      'The reversed Justice warns of unfairness, dishonesty, or avoiding accountability.',
    reversedInsightText:
      'A situation is out of balance — either you are being unfair or being treated unfairly.',
    reversedAdvice:
      'Tell the truth even when it is uncomfortable. Integrity restores balance.',
    reversedAffirmation:
      'I stand in truth and accept what I have sown.',
    uprightCategories: {
      general: 'Truth restores balance.',
      love: 'Honesty with a partner restores harmony.',
      career: 'Legal or ethical matters resolve favorably.',
      finance: 'Fairness in financial dealings pays.',
      health: 'Balance restores health.',
      spiritual: 'Karma balances itself.',
    },
    reversedCategories: {
      general: 'Injustice demands accountability.',
      love: 'Dishonesty in love must be addressed.',
      career: 'Unfair treatment needs addressing.',
      finance: 'Financial imbalance requires correction.',
      health: 'Imbalances need honest review.',
      spiritual: 'Karmic debts must be faced.',
    },
    rulingPlanet: 'Venus',
    zodiacSign: 'Libra',
    element2: 'Air',
    luckyColor: 'Navy Blue',
    luckyNumber: 11,
    luckyTime: '10:30 AM - 12:30 PM',
    cosmicEnergyScore: 90,
    displayOrder: 12,
    imageUrl: '/tarot/major/12-justice.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 13. THE HANGED MAN
  // ────────────────────────────────────────────────────────────────
  {
    id: 13,
    name: 'The Hanged Man',
    hindiName: 'समर्पण एवं नया दृष्टिकोण (The Hanged Man)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Water',
    keywords: ['Surrender', 'New Perspective', 'Patience', 'Letting Go', 'Enlightenment'],
    symbol: '🙃',
    meaning:
      'The Hanged Man suspends himself willingly by one foot with a halo around his head. By pausing resistance and letting go, profound insight is gained.',
    insightText:
      'If a project or situation feels temporarily paused, do not force it. This sacred pause allows you to see things from a revolutionary new angle.',
    advice:
      'Release the need to control the uncontrollable today. Surrender anxiety to the divine and look at challenges as blessings in disguise.',
    affirmation:
      'I surrender to the natural flow of life and gain divine clarity.',
    reversedMeaning:
      'The reversed Hanged Man indicates stalling, needless sacrifice, or refusing to see a new perspective.',
    reversedInsightText:
      'You are stuck in a delay that has no purpose. A shift in perspective is required.',
    reversedAdvice:
      'Stop waiting passively. Take one decisive action to break the stagnation.',
    reversedAffirmation:
      'I release what no longer serves and see clearly.',
    uprightCategories: {
      general: 'Wisdom comes from pausing.',
      love: 'Pause, do not force connection — new perspective on love emerges.',
      career: 'A suspended project will resume at the right time.',
      finance: 'Delay financial action — a new angle will emerge.',
      health: 'Rest is medicine.',
      spiritual: 'Surrender to divine timing.',
    },
    reversedCategories: {
      general: 'Stagnation needs a decisive push.',
      love: 'Prolonged delay in love needs action.',
      career: 'Stalled projects require breakthrough.',
      finance: 'Financial paralysis must end.',
      health: 'Passivity worsens health.',
      spiritual: 'Resistance to awakening.',
    },
    rulingPlanet: 'Neptune',
    zodiacSign: 'Pisces',
    element2: 'Water',
    luckyColor: 'Aqua Cyan',
    luckyNumber: 12,
    luckyTime: '03:30 PM - 05:30 PM',
    cosmicEnergyScore: 88,
    displayOrder: 13,
    imageUrl: '/tarot/major/13-the-hanged-man.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 14. DEATH & REBIRTH
  // ────────────────────────────────────────────────────────────────
  {
    id: 14,
    name: 'Death & Rebirth',
    hindiName: 'नवजीवन एवं कायाकल्प (Death & Rebirth)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Water',
    keywords: ['Transformation', 'Rebirth', 'New Chapter', 'Clearing Old Energy', 'Liberation'],
    symbol: '🦋',
    meaning:
      'Not physical death, but the sacred death of obsolete habits, worn-out patterns, and past baggage. It makes room for an extraordinary rebirth.',
    insightText:
      'An old chapter is closing to make space for a far brighter tomorrow. Do not mourn what must fall away; celebrate the dawn of the new.',
    advice:
      'Cleanse your living space, let go of outdated grudges, and warmly embrace the transformation underway in your life.',
    affirmation:
      'I release what no longer serves me and step into my rebirth with joy.',
    reversedMeaning:
      'The reversed Death & Rebirth signals resistance to necessary endings, or a transformation dragging out.',
    reversedInsightText:
      'You are clinging to something that has already served its purpose.',
    reversedAdvice:
      'Let the ending happen. Grieve if you must, but do not block the rebirth.',
    reversedAffirmation:
      'I surrender to the natural cycle of endings and beginnings.',
    uprightCategories: {
      general: 'Transformation — let it happen.',
      love: 'A relationship chapter ends so a brighter one can begin.',
      career: 'Transition opens doors you couldn\'t see.',
      finance: 'Let go of old financial patterns.',
      health: 'Renewal through release.',
      spiritual: 'Rebirth is here.',
    },
    reversedCategories: {
      general: 'Resistance to change prolongs pain.',
      love: 'Holding onto a dead relationship.',
      career: 'Fear of transition stalls growth.',
      finance: 'Clinging to outdated financial habits.',
      health: 'Refusing to release unhealthy patterns.',
      spiritual: 'Blocking spiritual rebirth.',
    },
    rulingPlanet: 'Pluto',
    zodiacSign: 'Scorpio',
    element2: 'Water',
    luckyColor: 'Charcoal Black & White',
    luckyNumber: 13,
    luckyTime: '06:00 PM - 08:00 PM',
    cosmicEnergyScore: 92,
    displayOrder: 14,
    imageUrl: '/tarot/major/14-death-rebirth.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 15. TEMPERANCE
  // ────────────────────────────────────────────────────────────────
  {
    id: 15,
    name: 'Temperance',
    hindiName: 'संयम एवं संतुलन (Temperance)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Balance', 'Moderation', 'Patience', 'Harmony', 'Inner Peace'],
    symbol: '🏺',
    meaning:
      'An angel pours liquid between two golden vessels without spilling a drop, synthesizing opposites into perfect spiritual harmony.',
    insightText:
      'Maintain calm composure in all interactions today. The middle path of balance and temperance is your safest highway to success.',
    advice:
      'Avoid extremes in diet, speech, spending, or work hours. Harmonize conflicting viewpoints with empathetic diplomacy.',
    affirmation:
      'I am centered, calm, and gracefully balanced in all aspects of my life.',
    reversedMeaning:
      'The reversed Temperance points to imbalance, excess, or impatience disrupting harmony.',
    reversedInsightText:
      'You are rushing or overindulging. Moderation is being abandoned.',
    reversedAdvice:
      'Return to the middle path. Small, measured steps restore harmony.',
    reversedAffirmation:
      'I restore balance through patience and moderation.',
    uprightCategories: {
      general: 'Balance brings peace.',
      love: 'Balance patience and passion in relationships.',
      career: 'Moderate ambition; avoid burnout.',
      finance: 'Moderation in spending heals.',
      health: 'Balance is healing.',
      spiritual: 'Union of opposites.',
    },
    reversedCategories: {
      general: 'Excess disrupts balance.',
      love: 'Extremes in love destabilize.',
      career: 'Burnout from overwork.',
      finance: 'Financial extremes hurt.',
      health: 'Imbalance weakens health.',
      spiritual: 'Impatience blocks growth.',
    },
    rulingPlanet: 'Jupiter',
    zodiacSign: 'Sagittarius',
    element2: 'Fire',
    luckyColor: 'Pastel Lavender',
    luckyNumber: 14,
    luckyTime: '09:00 AM - 11:00 AM',
    cosmicEnergyScore: 93,
    displayOrder: 15,
    imageUrl: '/tarot/major/15-temperance.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 16. THE DEVIL
  // ────────────────────────────────────────────────────────────────
  {
    id: 16,
    name: 'The Devil',
    hindiName: 'बंधन मुक्ति (The Devil / Liberation)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Earth',
    keywords: ['Overcoming Temptation', 'Breaking Chains', 'Self-Awareness', 'Reclaiming Power'],
    symbol: '⛓️',
    meaning:
      'The Devil represents self-imposed chains of fear, unhealthy dependencies, or limiting mental illusions. Recognizing them dissolves their power completely.',
    insightText:
      'You hold the key to unlock your own cage. Today offers profound liberation from doubts, addictions, or toxic thought patterns.',
    advice:
      'Identify where you feel constrained or powerless, and realize the power was always yours. Break free and reclaim your sovereignty.',
    affirmation:
      'I break all limiting chains and claim my true spiritual freedom.',
    reversedMeaning:
      'The reversed Devil signals liberation — breaking free from chains, recovering power from addiction or fear.',
    reversedInsightText:
      'The chains are loosening. You are finally seeing the illusion that bound you.',
    reversedAdvice:
      'Continue stepping into freedom. Keep going — you are nearly free.',
    reversedAffirmation:
      'I reclaim my full power and step into freedom.',
    uprightCategories: {
      general: 'Freedom is near.',
      love: 'Break free from a toxic pattern in love.',
      career: 'Release limiting beliefs holding your career back.',
      finance: 'Facing money fears frees you.',
      health: 'Address the addictive pattern — healing awaits.',
      spiritual: 'Chains are breaking.',
    },
    reversedCategories: {
      general: 'Liberation from old chains.',
      love: 'Escaping a toxic relationship.',
      career: 'Breaking free of toxic work.',
      finance: 'Overcoming financial fear.',
      health: 'Overcoming addiction.',
      spiritual: 'Spiritual freedom returns.',
    },
    rulingPlanet: 'Saturn',
    zodiacSign: 'Capricorn',
    element2: 'Earth',
    luckyColor: 'Deep Maroon',
    luckyNumber: 15,
    luckyTime: '04:00 PM - 06:00 PM',
    cosmicEnergyScore: 87,
    displayOrder: 16,
    imageUrl: '/tarot/major/16-the-devil.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 17. THE TOWER
  // ────────────────────────────────────────────────────────────────
  {
    id: 17,
    name: 'The Tower',
    hindiName: 'आकस्मिक जागृति (The Tower)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Breakthrough', 'Truth Revealed', 'Awakening', 'Liberating Change', 'New Foundation'],
    symbol: '⚡',
    meaning:
      'Lightning strikes false structures built on illusions, shattering facades to uncover solid bedrock. It is a liberating lightning bolt of truth.',
    insightText:
      'Sudden realizations or rapid shifts today are cosmic blessings in disguise. They sweep away false illusions to protect your real growth.',
    advice:
      'Do not panic if routines get disrupted. Welcome truth, ground yourself, and begin building upon unshakeable foundations.',
    affirmation:
      'Through every sudden change, divine light guides me to stronger ground.',
    reversedMeaning:
      'The reversed Tower indicates a disaster narrowly avoided, or resistance to necessary change causing more pain.',
    reversedInsightText:
      'The collapse you fear has been postponed, but only if you change now.',
    reversedAdvice:
      'Address the unstable foundation before it collapses on its own terms.',
    reversedAffirmation:
      'I welcome truth even when it is uncomfortable.',
    uprightCategories: {
      general: 'Truth liberates.',
      love: 'A necessary truth shakes — but frees — your relationship.',
      career: 'A sudden clarity transforms your work.',
      finance: 'An illusion about money shatters — good.',
      health: 'Truth about health surfaces — act on it.',
      spiritual: 'Awakening is striking.',
    },
    reversedCategories: {
      general: 'Avoided change causes more pain.',
      love: 'Avoiding the truth hurts love.',
      career: 'Ignoring red flags costs you.',
      finance: 'Denial worsens financial issues.',
      health: 'Ignoring symptoms harms health.',
      spiritual: 'Resisting awakening prolongs struggle.',
    },
    rulingPlanet: 'Mars',
    zodiacSign: 'Aries',
    element2: 'Fire',
    luckyColor: 'Bright Coral',
    luckyNumber: 16,
    luckyTime: '12:00 PM - 02:00 PM',
    cosmicEnergyScore: 89,
    displayOrder: 17,
    imageUrl: '/tarot/major/17-the-tower.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 18. THE STAR
  // ────────────────────────────────────────────────────────────────
  {
    id: 18,
    name: 'The Star',
    hindiName: 'आशा का तारा (The Star)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Air',
    keywords: ['Hope', 'Inspiration', 'Faith', 'Healing', 'Divine Blessings'],
    symbol: '⭐',
    meaning:
      'The Star shines radiant light after the storm, pouring pure waters of renewal and serene faith into the thirsty earth and human spirit.',
    insightText:
      'A deeply peaceful, healing, and inspiring energy fills your aura today. Dreams that felt distant are aligning within your reach.',
    advice:
      'Keep your hope high and express your creative wishes to the universe. Share your light and uplift someone in need.',
    affirmation:
      'I am filled with luminous hope, peace, and eternal divine grace.',
    reversedMeaning:
      'The reversed Star signals loss of hope, discouragement, or disconnection from faith.',
    reversedInsightText:
      'The light feels distant, but it has not gone out. Your faith is being tested.',
    reversedAdvice:
      'Do one small act of self-care today. Hope returns through tiny consistent steps.',
    reversedAffirmation:
      'Even in darkness, I trust the dawn.',
    uprightCategories: {
      general: 'Keep believing — it is working.',
      love: 'Hope and faith restore your romantic outlook.',
      career: 'Your career dreams are aligning.',
      finance: 'Renewed financial hope.',
      health: 'Healing is underway.',
      spiritual: 'Faith is your medicine.',
    },
    reversedCategories: {
      general: 'Faith is being tested.',
      love: 'Discouragement in love needs healing.',
      career: 'Career hopes dim — reconnect with purpose.',
      finance: 'Financial hope needs replenishing.',
      health: 'Healing feels slow — stay patient.',
      spiritual: 'Reconnect with faith.',
    },
    rulingPlanet: 'Uranus',
    zodiacSign: 'Aquarius',
    element2: 'Air',
    luckyColor: 'Aquamarine',
    luckyNumber: 17,
    luckyTime: '07:00 PM - 09:30 PM',
    cosmicEnergyScore: 99,
    displayOrder: 18,
    imageUrl: '/tarot/major/18-the-star.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 19. THE MOON
  // ────────────────────────────────────────────────────────────────
  {
    id: 19,
    name: 'The Moon',
    hindiName: 'चंद्र प्रभा एवं अंतःचेतना (The Moon)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Water',
    keywords: ['Subconscious Mind', 'Vivid Dreams', 'Emotional Clarity', 'Clairvoyance', 'Mystery'],
    symbol: '🌕',
    meaning:
      'The Moon illuminates the mystical landscape of the subconscious, urging you through the shadows of uncertainty toward emotional enlightenment.',
    insightText:
      'Pay close attention to subtle hunches, nocturnal dreams, and emotional undercurrents today. Not everything is as it appears on the surface.',
    advice:
      'Postpone major financial gambles if facts remain murky. Clarify unspoken assumptions and trust what your sixth sense detects.',
    affirmation:
      'I navigate through all uncertainties with calm inner vision and intuition.',
    reversedMeaning:
      'The reversed Moon points to confusion clearing, or deception being exposed.',
    reversedInsightText:
      'Fog is lifting — but first you will see the things you didn\'t want to see.',
    reversedAdvice:
      'Trust facts, not fears. Clarity is on its way.',
    reversedAffirmation:
      'I see clearly and act with truth.',
    uprightCategories: {
      general: 'Look beneath the surface.',
      love: 'Emotions and dreams carry messages — pay attention.',
      career: 'Hidden factors influence decisions — investigate.',
      finance: 'Beware unclear financial offers.',
      health: 'Emotional and physical health are linked.',
      spiritual: 'The subconscious is speaking.',
    },
    reversedCategories: {
      general: 'Clarity is returning after confusion.',
      love: 'Truth surfaces in relationships.',
      career: 'Hidden facts reveal themselves.',
      finance: 'Financial fog clears.',
      health: 'Root causes of illness emerge.',
      spiritual: 'Illusions dissolve.',
    },
    rulingPlanet: 'Neptune',
    zodiacSign: 'Pisces',
    element2: 'Water',
    luckyColor: 'Pearl White',
    luckyNumber: 18,
    luckyTime: '08:30 PM - 11:00 PM',
    cosmicEnergyScore: 91,
    displayOrder: 19,
    imageUrl: '/tarot/major/19-the-moon.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 20. THE SUN
  // ────────────────────────────────────────────────────────────────
  {
    id: 20,
    name: 'The Sun',
    hindiName: 'सूर्य सिद्धि एवं आनंद (The Sun)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Success', 'Joy', 'Vitality', 'Celebration', 'Radiant Clarity'],
    symbol: '☀️',
    meaning:
      'The Sun is the most auspicious card in the Tarot. It brings blazing joy, vitality, success, warm friendships, and total spiritual liberation.',
    insightText:
      'Brilliant success and contagious joy accompany you today! Whatever you touch is infused with radiant vitality and warm appreciation.',
    advice:
      'Step boldly into the spotlight! Share your happiness with family and colleagues, celebrate your achievements, and radiate warmth.',
    affirmation:
      'I am radiant, joyful, and completely aligned with cosmic abundance.',
    reversedMeaning:
      'The reversed Sun signals temporary depression, delayed success, or inner-child wounds.',
    reversedInsightText:
      'Joy is temporarily blocked by unmet inner needs.',
    reversedAdvice:
      'Do something playful. Connect with what made you happy as a child.',
    reversedAffirmation:
      'I let joy back in.',
    uprightCategories: {
      general: 'Everything is shining.',
      love: 'Radiant, joyful love surrounds you.',
      career: 'Success is shining on you today.',
      finance: 'Financial vitality blossoms.',
      health: 'Vibrant energy returns.',
      spiritual: 'Bright blessings flow.',
    },
    reversedCategories: {
      general: 'Joy is temporarily blocked.',
      love: 'Reconnect with playfulness in love.',
      career: 'Delayed success — keep going.',
      finance: 'Financial joy returns with patience.',
      health: 'Inner child needs healing.',
      spiritual: 'Reconnect with inner light.',
    },
    rulingPlanet: 'Sun',
    zodiacSign: 'Leo',
    element2: 'Fire',
    luckyColor: 'Pure Gold',
    luckyNumber: 19,
    luckyTime: '07:30 AM - 10:30 AM',
    cosmicEnergyScore: 100,
    displayOrder: 20,
    imageUrl: '/tarot/major/20-the-sun.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 21. JUDGEMENT
  // ────────────────────────────────────────────────────────────────
  {
    id: 21,
    name: 'Judgement',
    hindiName: 'आत्मबोध एवं पुनर्जागरण (Judgement)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Fire',
    keywords: ['Awakening', 'Life Calling', 'Clear Judgment', 'Forgiveness', 'Renewal'],
    symbol: '📯',
    meaning:
      'The archangel blows the cosmic horn, awakening souls to their higher purpose and inviting complete forgiveness of the past.',
    insightText:
      'You are called to rise into a higher version of yourself today. Past karma is settled; a profound spiritual awakening is taking place.',
    advice:
      "Forgive yourself and others completely. Answer your soul's inner calling without hesitation or regret.",
    affirmation:
      'I rise above past limitations to answer my sacred soul calling.',
    reversedMeaning:
      'The reversed Judgement suggests self-doubt, ignoring a calling, or harsh self-judgment.',
    reversedInsightText:
      'You are judging yourself too harshly or refusing a calling out of fear.',
    reversedAdvice:
      'Forgive yourself. Answer the call — even if your voice shakes.',
    reversedAffirmation:
      'I forgive myself and answer my soul\'s call.',
    uprightCategories: {
      general: 'Rise up.',
      love: 'A calling toward commitment or closure.',
      career: 'Your soul is calling you to level up.',
      finance: 'A financial awakening shifts your path.',
      health: 'Renewal is calling.',
      spiritual: 'Answer your higher call.',
    },
    reversedCategories: {
      general: 'Self-judgment blocks growth.',
      love: 'Forgive yourself in love.',
      career: 'Answer your calling despite fear.',
      finance: 'Release financial shame.',
      health: 'Self-judgment delays healing.',
      spiritual: 'Answer the call — even afraid.',
    },
    rulingPlanet: 'Pluto',
    zodiacSign: 'Scorpio',
    element2: 'Fire',
    luckyColor: 'Sky Blue',
    luckyNumber: 20,
    luckyTime: '06:30 AM - 09:00 AM',
    cosmicEnergyScore: 96,
    displayOrder: 21,
    imageUrl: '/tarot/major/21-judgement.png',
  },

  // ────────────────────────────────────────────────────────────────
  // 22. THE WORLD
  // ────────────────────────────────────────────────────────────────
  {
    id: 22,
    name: 'The World',
    hindiName: 'ब्रह्मांडीय सिद्धि एवं पूर्णता (The World)',
    type: 'Major Arcana',
    suit: 'Trumps',
    element: 'Earth',
    keywords: ['Completion', 'Wholeness', 'Fulfillment', 'Cosmic Harmony', 'Triumph'],
    symbol: '🌍',
    meaning:
      'The final triumph of the Tarot journey: the dancing soul encircled in a golden wreath, in perfect harmony with the four cosmic realms.',
    insightText:
      'A major cycle of effort reaches fulfilling completion today. The universe salutes your perseverance with deep peace and triumph.',
    advice:
      'Acknowledge how far you have journeyed. Celebrate your wholeness, step into the global arena, and welcome the next glorious horizon.',
    affirmation:
      'I am one with the universe; my life is whole, blessed, and complete.',
    reversedMeaning:
      'The reversed World signals incompletion, unfinished business, or hesitation at the final step.',
    reversedInsightText:
      'You are almost there. One loose end or unresolved feeling is holding back the celebration.',
    reversedAdvice:
      'Close the final chapter. Do not leave the loop open.',
    reversedAffirmation:
      'I complete what I started, with grace.',
    uprightCategories: {
      general: 'A glorious cycle completes.',
      love: 'Wholeness and completion in love are yours.',
      career: 'A major cycle completes triumphantly.',
      finance: 'Completion in a financial journey.',
      health: 'Total wellbeing is within reach.',
      spiritual: 'You are whole.',
    },
    reversedCategories: {
      general: 'One loose end blocks completion.',
      love: 'Close unresolved feelings in love.',
      career: 'Finish the final project.',
      finance: 'Complete a pending financial matter.',
      health: 'One last healing step remains.',
      spiritual: 'Finish what you started.',
    },
    rulingPlanet: 'Saturn',
    zodiacSign: 'Capricorn',
    element2: 'Earth',
    luckyColor: 'Royal Indigo',
    luckyNumber: 21,
    luckyTime: '11:00 AM - 02:00 PM',
    cosmicEnergyScore: 100,
    displayOrder: 22,
    imageUrl: '/tarot/major/22-the-world.png',
  },
];