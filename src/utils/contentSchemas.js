// src/utils/contentSchemas.js

/**
 * Content Schema Registry
 * 
 * This dictionary defines the structure of the `content` object for every 
 * category in the ContentBlock model. 
 * 
 * The admin frontend dynamically builds forms based on this schema.
 * 
 * Supported field types:
 *   - text          : Single-line text input
 *   - longtext      : Multi-line textarea
 *   - number        : Numeric input
 *   - boolean       : Toggle switch
 *   - select        : Dropdown (requires `options` array)
 *   - array-string  : Editable list of strings (e.g., keywords, tags)
 */

const contentSchemas = {
  // ── 1. Remedies ────────────────────────────────────────────────────────
  remedy: [
    { key: 'text', label: 'Remedy Text', type: 'longtext', required: true, helper: 'The actual remedy, mantra, or charity instruction' },
    { key: 'planet', label: 'Associated Planet', type: 'text', required: true },
    { key: 'day', label: 'Weekday', type: 'select', options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] }
  ],

  // ── 2. Daily Horoscope ─────────────────────────────────────────────────
  daily_horoscope: [
    { key: 'prediction', label: 'General Prediction', type: 'longtext', required: true },
    { key: 'career', label: 'Career Advice', type: 'longtext' },
    { key: 'love', label: 'Love & Relationship Advice', type: 'longtext' },
    { key: 'mood', label: 'Mood', type: 'text' },
    { key: 'luckyColor', label: 'Lucky Color', type: 'text' },
    { key: 'luckyNumber', label: 'Lucky Number', type: 'number' }
  ],

  // ── 3. Zodiac Encyclopedia ─────────────────────────────────────────────
  zodiac_encyclopedia: [
    { key: 'physicalAppearance', label: 'Physical Appearance', type: 'longtext' },
    { key: 'characteristics', label: 'Key Characteristics', type: 'array-string', helper: 'Add traits as separate items' },
    { key: 'health', label: 'Health Tendencies', type: 'longtext' },
    { key: 'career', label: 'Career Paths', type: 'longtext' },
    { key: 'luckyDay', label: 'Lucky Days', type: 'array-string' },
    { key: 'luckyNumber', label: 'Lucky Numbers', type: 'array-string' },
    { key: 'luckyStone', label: 'Lucky Stone', type: 'text' }
  ],

  // ── 4. Tarot Deck ──────────────────────────────────────────────────────
  tarot_deck: [
    { key: 'name', label: 'Card Name', type: 'text', required: true },
    { key: 'hindiName', label: 'Hindi Name', type: 'text' },
    { key: 'keywords', label: 'Keywords', type: 'array-string', helper: 'Add keyword tags' },
    { key: 'meaning', label: 'Core Meaning', type: 'longtext', required: true },
    { key: 'insightText', label: 'Dynamic Insight Text', type: 'longtext' },
    { key: 'advice', label: 'Actionable Advice', type: 'longtext' },
    { key: 'affirmation', label: 'Affirmation', type: 'text' },
    { key: 'luckyColor', label: 'Lucky Color', type: 'text' },
    { key: 'luckyNumber', label: 'Lucky Number', type: 'number' },
    { key: 'cosmicEnergyScore', label: 'Energy Score (0-100)', type: 'number' }
  ],

  // ── 5. Nakshatra ───────────────────────────────────────────────────────
  nakshatra: [
    { key: 'prediction', label: 'General Prediction', type: 'longtext', required: true },
    { key: 'education', label: 'Education Insights', type: 'longtext' },
    { key: 'family', label: 'Family Life', type: 'longtext' }
  ],

  // ── 6. Ascendant (Lagna) ───────────────────────────────────────────────
  ascendant: [
    { key: 'health', label: 'Health & Body', type: 'longtext', required: true },
    { key: 'personality', label: 'Personality', type: 'longtext', required: true },
    { key: 'appearance', label: 'Physical Appearance', type: 'longtext' }
  ],

  // ── 7. Life Predictions ────────────────────────────────────────────────
  life_prediction: [
    { key: 'character', label: 'Character', type: 'longtext' },
    { key: 'happiness', label: 'Happiness', type: 'longtext' },
    { key: 'lifestyle', label: 'Lifestyle', type: 'longtext' },
    { key: 'career', label: 'Career', type: 'longtext' },
    { key: 'occupation', label: 'Occupation', type: 'longtext' },
    { key: 'health', label: 'Health', type: 'longtext' },
    { key: 'hobbies', label: 'Hobbies', type: 'longtext' },
    { key: 'love', label: 'Love', type: 'longtext' },
    { key: 'finance', label: 'Finance', type: 'longtext' },
    { key: 'education', label: 'Education', type: 'longtext' }
  ],

  // ── 8. Lo Shu Plane ────────────────────────────────────────────────────
  lo_shu_plane: [
    { key: 'id', label: 'Plane ID', type: 'text', required: true },
    { key: 'name', label: 'Plane Name', type: 'text', required: true },
    { key: 'hindiName', label: 'Hindi Name', type: 'text' },
    { key: 'numbers', label: 'Associated Numbers', type: 'array-string' },
    { key: 'type', label: 'Type', type: 'text' },
    { key: 'area', label: 'Life Area', type: 'text' },
    { key: 'meaning', label: 'Meaning', type: 'longtext' }
  ],

  // ── 9. Missing Number ──────────────────────────────────────────────────
  missing_number: [
    { key: 'number', label: 'Number', type: 'number', required: true },
    { key: 'planet', label: 'Ruling Planet', type: 'text' },
    { key: 'element', label: 'Element / Direction', type: 'text' },
    { key: 'impact', label: 'Negative Impact', type: 'longtext' },
    { key: 'remedyTitle', label: 'Remedy Title', type: 'text' },
    { key: 'upay', label: 'Remedies (Upay)', type: 'array-string', helper: 'Add each remedy as a bullet point' }
  ],

  // ── 10. Number Planet ──────────────────────────────────────────────────
  number_planet: [
    { key: 'number', label: 'Number', type: 'number', required: true },
    { key: 'planet', label: 'Ruling Planet', type: 'text', required: true },
    { key: 'element', label: 'Element', type: 'text' },
    { key: 'nature', label: 'Nature / Qualities', type: 'text' }
  ],

  // ── 11. Compatibility ──────────────────────────────────────────────────
  compatibility: [
    { key: 'number', label: 'Number', type: 'number', required: true },
    { key: 'friendly', label: 'Friendly Numbers', type: 'array-string' },
    { key: 'neutral', label: 'Neutral Numbers', type: 'array-string' },
    { key: 'enemy', label: 'Enemy Numbers', type: 'array-string' },
    { key: 'color', label: 'Lucky Colors', type: 'text' },
    { key: 'direction', label: 'Lucky Direction', type: 'text' }
  ],

  // ── 12. General (Fallback) ─────────────────────────────────────────────
  general: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'text', label: 'Content Text', type: 'longtext' },
    { key: 'notes', label: 'Admin Notes', type: 'text' }
  ]
};

module.exports = contentSchemas;