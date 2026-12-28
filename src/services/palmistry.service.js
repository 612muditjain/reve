// src/services/palmistry.service.js
const sweph = require('sweph');

// Swiss Ephemeris Planet Constants
const SE_SUN = 0;
const SE_MOON = 1;
const SE_MERCURY = 2;
const SE_VENUS = 3;
const SE_MARS = 4;
const SE_JUPITER = 5;
const SE_SATURN = 6;
const SEFLG_SPEED = 2;
const SEFLG_SIDEREAL = 64 * 1024;
const SE_SIDM_LAHIRI = 1;

const ZODIAC_SIGNS = [
  'Aries (मेष)', 'Taurus (वृषभ)', 'Gemini (मिथुन)', 'Cancer (कर्क)',
  'Leo (सिंह)', 'Virgo (कन्या)', 'Libra (तुला)', 'Scorpio (वृश्चिक)',
  'Sagittarius (धनु)', 'Capricorn (मकर)', 'Aquarius (कुंभ)', 'Pisces (मीन)'
];

// Retryable = transient capacity/rate errors. 404 = model gone, 400/401/403 = real config errors.
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
const REQUEST_TIMEOUT_MS = 15000; // per attempt — a model that hasn't answered in 15s won't answer
const TOTAL_BUDGET_MS = 45000;    // hard ceiling for the whole scan — then fall back

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1.5s, 3s, 6s — each plus jitter; overridden by Google's Retry-After header when present.
function backoffMs(attempt, retryAfterHeader) {
  const serverDelay = Number(retryAfterHeader);
  if (Number.isFinite(serverDelay) && serverDelay > 0) {
    return Math.min(serverDelay * 1000, 15000);
  }
  return 1500 * 2 ** (attempt - 1) + Math.random() * 750;
}

function getSwephTransitAlignments() {
  try {
    const now = new Date();
    let jd = 2460000;
    if (typeof sweph.julday === 'function') {
      const res = sweph.julday(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), now.getUTCHours() + now.getUTCMinutes() / 60.0, 1);
      jd = typeof res === 'object' && res.julianDayUT ? res.julianDayUT : res;
    }
    if (typeof sweph.set_sid_mode === 'function') sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);

    const flags = SEFLG_SPEED | SEFLG_SIDEREAL;
    const planets = [
      { id: SE_JUPITER, mount: 'Guru Parvat (Mount of Jupiter)' },
      { id: SE_SATURN, mount: 'Shani Parvat (Mount of Saturn)' },
      { id: SE_SUN, mount: 'Surya Parvat (Mount of Sun)' },
      { id: SE_MERCURY, mount: 'Budh Parvat (Mount of Mercury)' },
      { id: SE_VENUS, mount: 'Shukra Parvat (Mount of Venus)' },
      { id: SE_MARS, mount: 'Mangal Parvat (Mount of Mars)' },
      { id: SE_MOON, mount: 'Chandra Parvat (Mount of Moon)' },
    ];

    return planets.map(p => {
      let lon = 0;
      if (typeof sweph.calc_ut === 'function') {
        const calc = sweph.calc_ut(jd, p.id, flags);
        lon = calc.longitude || (calc.data ? calc.data[0] : 0);
      }
      const signIndex = Math.floor(lon / 30) % 12;
      return {
        mount: p.mount,
        sign: ZODIAC_SIGNS[signIndex],
        degree: `${(lon % 30).toFixed(1)}°`,
      };
    });
  } catch (err) {
    return [
      { mount: 'Guru Parvat (Mount of Jupiter)', sign: 'Taurus (वृषभ)', degree: '24.2°' },
      { mount: 'Shani Parvat (Mount of Saturn)', sign: 'Aquarius (कुंभ)', degree: '18.6°' },
      { mount: 'Shukra Parvat (Mount of Venus)', sign: 'Libra (तुला)', degree: '12.4°' }
    ];
  }
}

/**
 * Calls one Gemini model with retry + exponential backoff + jitter.
 * - HTTP 429/5xx: retried on the SAME model with backoff (these respond fast).
 * - Timeout: NOT retried — a hanging model is abandoned so the next model gets the budget.
 * - 400/401/403: not retried and does not advance (config error — other models fail too).
 * Returns parsed JSON on success; throws Error { statusCode, retryable, advanceToNext }.
 */
async function callGeminiWithRetry({ model, apiKey, requestBody, deadline }) {
  let lastError = null;
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 500) break; // no meaningful time left for another attempt

    const attemptTimeout = Math.min(REQUEST_TIMEOUT_MS, remaining);

    let response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(attemptTimeout),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        }
      );
    } catch (networkErr) {
      const isTimeout =
        networkErr?.name === 'TimeoutError' || /timeout|aborted/i.test(networkErr?.message || '');

      if (isTimeout) {
        // Hanging endpoint — abandon this model, hand the remaining budget to the next one.
        console.warn(`⏱️ Gemini ${model} attempt ${attempt}/${maxAttempts} timed out after ${attemptTimeout}ms — switching models.`);
        const err = new Error(`Timeout calling ${model} after ${attemptTimeout}ms`);
        err.statusCode = 0;
        err.retryable = true;
        err.advanceToNext = true;
        throw err;
      }

      lastError = { message: networkErr.message, statusCode: 0, retryable: true, advanceToNext: false };
      console.warn(`⚠️ Gemini ${model} attempt ${attempt}/${maxAttempts} network error: ${networkErr.message}`);
      if (attempt < maxAttempts) {
        const wait = Math.min(backoffMs(attempt, null), deadline - Date.now());
        if (wait > 0) await sleep(wait);
      }
      continue;
    }

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        const err = new Error('Unexpected Gemini response format');
        err.statusCode = response.status;
        err.retryable = false;
        err.advanceToNext = true; // malformed from one model — worth one shot on another
        throw err;
      }
      const cleaned = text
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/, '')
        .replace(/[\u0000-\u001F]+/g, ' ')
        .trim();
      try {
        return JSON.parse(cleaned);
      } catch (parseErr) {
        const err = new Error(`Gemini returned invalid JSON: ${parseErr.message}`);
        err.statusCode = 200;
        err.retryable = false;
        err.advanceToNext = true;
        throw err;
      }
    }

    const status = response.status;
    const message = data.error?.message || `Gemini API failed (${status})`;
    const retryable = RETRYABLE_STATUS.has(status);
    lastError = { message, statusCode: status, retryable, advanceToNext: false };
    console.error(`🚨 GEMINI ${model} attempt ${attempt}/${maxAttempts} → ${status}: ${message}`);

    if (!retryable) break; // 400/401/404 — retrying won't help
    if (attempt < maxAttempts && deadline - Date.now() > 0) {
      const wait = Math.min(backoffMs(attempt, response.headers.get('retry-after')), deadline - Date.now());
      if (wait > 0) await sleep(wait);
    }
  }

  const err = new Error(lastError?.message || 'Gemini API failed');
  err.statusCode = lastError?.statusCode;
  err.retryable = lastError?.retryable;
  err.advanceToNext = lastError?.advanceToNext;
  throw err;
}

/**
 * Tries each model in the chain within a global time budget.
 * Primary first: gemini-3.6-flash (proven fastest for this payload),
 * then gemini-3.5-flash-lite, then gemini-3.8-flash (slow/hangs — last resort).
 * 503/timeout/malformed → advance to the next model; 400/401/403 → abort the chain.
 */
async function callGemini({ apiKey, requestBody }) {
  const models = (process.env.GEMINI_MODELS || 'gemini-3.5-flash-lite,gemini-3.6-flash,gemini-3.8-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let lastErr = null;

  for (const model of models) {
    if (Date.now() > deadline) {
      console.warn(`⏱️ Gemini global budget (${TOTAL_BUDGET_MS}ms) exhausted, skipping remaining models.`);
      break;
    }
    try {
      const result = await callGeminiWithRetry({ model, apiKey, requestBody, deadline });
      return { result, model };
    } catch (err) {
      lastErr = err;
      console.error(`❌ Model ${model} failed: ${err.message} (status=${err.statusCode})`);
      if (err.retryable || err.advanceToNext || err.statusCode === 404) continue;
      break; // real config error (400/401/403) — other models would fail the same way
    }
  }
  throw lastErr || new Error('Gemini API failed');
}

async function analyzePalmWithGemini({ imageBase64, mimeType = 'image/jpeg' }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY missing.');
    const err = new Error('Gemini API key is not configured.');
    err.statusCode = 500;
    throw err;
  }

  const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

  const prompt = `You are a Master of Vedic Palmistry (Samudrik Shastra) and an expert in Western Palmistry based on wikiHow guidelines.
Analyze ONLY the PROVIDED IMAGE of the palm. Anyone's hand can be scanned, so DO NOT mention or assume any person's name or birth details — base 100% of your reading strictly on the physical lines, mounts, finger proportions, and signs visible in this specific palm image.
Write EVERY text description (overallSummary, majorLines quality & significance, mounts significance, specialSigns meaning, remedies upay, and conclusion) in BOTH English and Hindi (हिंदी) cleanly so the reader can read in either language.

--- STRICT ANALYSIS RULES ---
1. HEART LINE (Red): Check where it starts (under index, middle, or pinky). Is it curved, straight, long, short, wavy, or broken? (Affects emotional stability).
2. HEAD LINE (Blue): Is it straight (practical), curved/sloping (creative), short, wavy, or deep? Does it touch the life line at the start? (Affects intellect).
3. LIFE LINE (Green): Is it long, short, deep, curved, or broken? Does it run close to the thumb? (Affects vitality, NOT lifespan).
4. FATE LINE (Yellow/Orange): Does it start at the wrist, mid-palm, or base of thumb? Is it deep, broken, or wavy? (Affects career & destiny).
5. SUN LINE: Is it prominent, short, or missing? (Affects fame & success).
6. MOUNTS (Planetary): Check Mount of Jupiter, Saturn, Sun, Mercury, Venus, Moon, Mars. Are they highly elevated, flat, or normal?
7. SPECIAL SIGNS: Look for Trident, Fish, Triangles, Crosses, or Stars on the lines.
8. MONEY LINE (Cyan): Look for a short VERTICAL line beneath the pinky finger (Mount of Mercury / line of Mercury). Judge: long+deep = steady long-term wealth; short/shallow = financial frustration; straight = stable income/investments; wavy = unstable finances/career changes; broken = financial setbacks. Also check for a MONEY TRIANGLE (closed triangle formed by the Head line, Fate line and Mercury line) — a closed one means strong wealth retention, an open one means unstable finances. A trident or star at the end of the Fate line also signals financial success.
9. WEALTH SCORING: Base "wealthCurrent" and "wealthPotential" on the Money line, Money Triangle, Mount of Mercury, Mount of Venus and Fate line. "wealthCurrent" (0-100) = the person's PRESENT financial stability (deep unbroken money line + closed triangle = high; short/broken/wavy line = low). "wealthPotential" (0-100) = FUTURE wealth capacity (long money line rising toward the pinky, closed money triangle, trident or star on the Fate line, raised Mount of Jupiter = high). Remember: the RIGHT hand predicts future earnings, the LEFT hand reflects innate/past financial patterns — weight accordingly.

Respond ONLY with valid JSON matching this structure exactly:
{
  "palmElement": "Fire / Earth / Air / Water Hand (based on palm shape and finger length)",
  "overallSummary": "Write a clear 3-4 sentence bilingual summary in BOTH English and Hindi (हिंदी + English) summarizing the specific physical features observed in this palm image and what they mean for the person.",
  "conclusion": "Write a warm, insightful 3-4 sentence final conclusion in BOTH English and Hindi (हिंदी + English) as if an experienced palmist personally examined their hand and gave their final verdict and life advice.",
  "scores": { "vitality": 88, "careerFortune": 85, "emotionalHarmony": 78, "intellect": 92, "wealthCurrent": 74, "wealthPotential": 91 },
  "majorLines": [
    { "name": "Life Line", "hindiName": "जीवन रेखा", "status": "Deep & Long Arc", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Strong vitality in 20s-40s.", "significance": "English meaning | हिंदी अर्थ", "element": "Earth", "path": [{"x": 0.0, "y": 0.0}] },
    { "name": "Head Line", "hindiName": "मस्तिष्क रेखा", "status": "Clear & Curved", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Mental clarity peaks in 30s.", "significance": "English meaning | हिंदी अर्थ", "element": "Air", "path": [{"x": 0.0, "y": 0.0}] },
    { "name": "Heart Line", "hindiName": "हृदय रेखा", "status": "Smooth", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Emotional maturity around 28.", "significance": "English meaning | हिंदी अर्थ", "element": "Water", "path": [{"x": 0.0, "y": 0.0}] },
    { "name": "Fate Line", "hindiName": "भाग्य रेखा", "status": "Strong Ascent", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Financial lift-off around 27-30.", "significance": "English meaning | हिंदी अर्थ", "element": "Saturn", "path": [{"x": 0.0, "y": 0.0}] },
    { "name": "Sun Line", "hindiName": "सूर्य रेखा", "status": "Faint", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Recognition post 33.", "significance": "English meaning | हिंदी अर्थ", "element": "Sun", "path": [{"x": 0.0, "y": 0.0}] },
    { "name": "Money Line", "hindiName": "धन रेखा", "status": "Long & Deep", "quality": "English observation... | हिंदी: हिंदी विवरण...", "ageMilestones": "Steady financial growth through the 30s.", "significance": "English meaning | हिंदी अर्थ", "element": "Mercury", "path": [{"x": 0.0, "y": 0.0}] }
  ],
  "palmRegion": {
    "thumbSide": "left or right (which side of the photo the thumb is on)",
    "palmTopY": 0.48,
    "palmBottomY": 0.85,
    "thumbEdgeX": 0.68,
    "pinkyEdgeX": 0.28
  },
  "IMPORTANT_PATH_RULE": "FIRST measure palmRegion on THIS photo: palmTopY = where the fingers meet the palm (knuckle line, NOT finger tips!), palmBottomY = wrist crease, thumbEdgeX = inner edge near thumb base, pinkyEdgeX = outer edge under pinky finger. ALL 6 line paths MUST stay strictly inside [palmTopY..palmBottomY] and between thumbEdgeX and pinkyEdgeX (NEVER on fingers, NEVER on background). (1) Life Line: starts near thumb-index web, curves around thumbEdgeX down to wrist. (2) Head Line: starts near thumb-index web, goes across mid-palm toward pinkyEdgeX. (3) Heart Line: starts near pinkyEdgeX just below palmTopY, curves toward index/middle finger. (4) Fate Line: vertical line up center of palm from palmBottomY toward middle finger base. (5) Sun Line: vertical line strictly INSIDE palm below ring finger (between center and pinkyEdgeX, below palmTopY). (6) Money Line: vertical line strictly INSIDE palm below pinky finger near pinkyEdgeX (OPPOSITE side from thumb!).",
  "mounts": [
    { "name": "Mount of Jupiter", "hindiName": "गुरु पर्वत", "status": "Elevated & Full", "strength": 88, "significance": "Leadership & ambition | नेतृत्व और महत्वाकांक्षा" },
    { "name": "Mount of Venus", "hindiName": "शुक्र पर्वत", "status": "Prominent", "strength": 86, "significance": "Passion & vitality | प्रेम, कला और जीवन ऊर्जा" },
    { "name": "Mount of Saturn", "hindiName": "शनि पर्वत", "status": "Normal", "strength": 75, "significance": "Discipline & responsibility | अनुशासन और जिम्मेदारी" },
    { "name": "Mount of Mercury", "hindiName": "बुध पर्वत", "status": "Active", "strength": 80, "significance": "Communication & business | वाणी, बुद्धि और व्यापार" },
    { "name": "Mount of Moon", "hindiName": "चंद्र पर्वत", "status": "Expansive", "strength": 82, "significance": "Intuition & creativity | कल्पनाशक्ति और अंतर्ज्ञान" }
  ],
  "specialSigns": [
    { "name": "Trident", "hindiName": "त्रिशूल", "location": "On Saturn Mount", "meaning": "English meaning | हिंदी अर्थ", "auspicious": true },
    { "name": "Money Triangle", "hindiName": "धन त्रिभुज", "location": "Between Head, Fate and Mercury lines", "meaning": "English meaning | हिंदी अर्थ", "auspicious": true }
  ],
  "swephPlanetaryCorrelation": { "activePlanetTransit": "Jupiter in Taurus", "impact": "Empowers career | करियर में उन्नति", "harmonyScore": 91 },
  "remedies": [
    { "title": "Enhance Jupiter", "hindiTitle": "गुरु उपाय", "upay": "English remedy... | हिंदी: हिंदी उपाय...", "mantra": "Om Gram Grim Graum Sah Gurave Namah" }
  ]
}`;

  try {
    const { result, model } = await callGemini({
      apiKey,
      requestBody: {
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: cleanBase64 } }] }],
        generationConfig: { response_mime_type: 'application/json', temperature: 0.2 },
      },
    });
    console.log(`✅ Palm analysis generated via ${model}`);

    // Clamp & validate line paths inside detected palmRegion so lines never stray onto fingers or wrong side
    if (result.palmRegion && Array.isArray(result.majorLines)) {
      const pr = result.palmRegion;
      const topY = Number(pr.palmTopY) || 0.45;
      const botY = Number(pr.palmBottomY) || 0.85;
      const thumbX = Number(pr.thumbEdgeX) || 0.65;
      const pinkyX = Number(pr.pinkyEdgeX) || 0.30;
      const minX = Math.min(thumbX, pinkyX);
      const maxX = Math.max(thumbX, pinkyX);

      for (const line of result.majorLines) {
        if (!Array.isArray(line.path) || line.path.length < 2) continue;
        line.path = line.path.map((pt) => ({
          x: Math.min(maxX, Math.max(minX, Number(pt.x) || 0.5)),
          y: Math.min(botY, Math.max(topY, Number(pt.y) || 0.6)),
        }));
      }
    }

    console.log('📜 [GEMINI PALM RAW RESPONSE]:\n', JSON.stringify(result, null, 2));

    /*
    // Uncomment when Gemini API key has billing enabled for image generation:
    const imageModels = (process.env.GEMINI_IMAGE_MODELS || 'gemini-2.5-flash-image,gemini-3.1-flash-lite-image,gemini-3.1-flash-image')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    for (const imgModel of imageModels) {
      try {
        const imgRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${imgModel}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            signal: AbortSignal.timeout(20000),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [
                  {
                    text: 'Trace the visible palm lines (Life Line in green, Head Line in blue, Heart Line in red, Fate Line in gold, Sun Line in orange, Money Line in cyan) directly on this exact palm photo with clean glowing lines and keep the hand natural.',
                  },
                  { inline_data: { mime_type: mimeType, data: cleanBase64 } },
                ],
              }],
              generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
            }),
          }
        );

        if (imgRes.ok) {
          const imgJson = await imgRes.json();
          const parts = imgJson.candidates?.[0]?.content?.parts || [];
          const imgPart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
          const b64 = imgPart?.inlineData?.data || imgPart?.inline_data?.data;
          if (b64) {
            result.regeneratedImage = b64;
            console.log(`🖼️ [GEMINI PALM IMAGE REGENERATED] via ${imgModel}`);
            break;
          }
        } else {
          const errBody = await imgRes.json().catch(() => ({}));
          console.warn(`⚠️ [Gemini Image ${imgModel}] ${imgRes.status}: ${errBody.error?.message?.split('\n')[0] || 'failed'}`);
          if (imgRes.status === 400 || imgRes.status === 401 || imgRes.status === 403) break;
        }
      } catch (imgErr) {
        console.warn(`⚠️ [Gemini Image ${imgModel}] error:`, imgErr.message);
      }
    }
    */

    return result;
  } catch (err) {
    console.error('❌ Gemini analysis failed after retries:', err.message);
    const busyErr = new Error(
      'Too many people are scanning their palm right now. Please wait a moment and try again.'
    );
    busyErr.statusCode = 503;
    throw busyErr;
  }
}

function buildFallbackHastarekhaAnalysis({ handType = 'right', gender = 'male' }) {
  const isRight = handType.toLowerCase() === 'right';
  return {
    handType: isRight ? 'right' : 'left',
    handLabel: isRight ? 'Right Hand (Active Karma)' : 'Left Hand (Prarabdha)',
    palmElement: isRight ? 'Fire Hand' : 'Water Hand',
    overallSummary: 'Your palm shows strong vitality and intellect.',
    scores: { vitality: 89, careerFortune: 86, emotionalHarmony: 82, intellect: 94, wealthCurrent: 76, wealthPotential: 90 },
    majorLines: [
      { name: 'Life Line', hindiName: 'जीवन रेखा', status: 'Deep Arc', quality: 'Clear sweep.', ageMilestones: 'Age 32', significance: 'Vitality', element: 'Earth' },
      { name: 'Head Line', hindiName: 'मस्तिष्क रेखा', status: 'Clear', quality: 'Strategic.', ageMilestones: 'Age 28', significance: 'Intellect', element: 'Air' },
      { name: 'Heart Line', hindiName: 'हृदय रेखा', status: 'Smooth', quality: 'Benevolent.', ageMilestones: 'Age 25', significance: 'Emotions', element: 'Water' },
      { name: 'Fate Line', hindiName: 'भाग्य रेखा', status: 'Strong', quality: 'Ascending.', ageMilestones: 'Age 36', significance: 'Career', element: 'Saturn' },
      { name: 'Sun Line', hindiName: 'सूर्य रेखा', status: 'Visible', quality: 'Fame.', ageMilestones: 'Age 33', significance: 'Fame', element: 'Sun' },
      { name: 'Money Line', hindiName: 'धन रेखा', status: 'Deep', quality: 'Steady wealth line under pinky.', ageMilestones: 'Age 34', significance: 'Wealth potential', element: 'Mercury' }
    ],
    mounts: [
      { name: 'Mount of Jupiter', hindiName: 'गुरु पर्वत', status: 'Elevated', strength: 88, significance: 'Leadership' },
      { name: 'Mount of Venus', hindiName: 'शुक्र पर्वत', status: 'Radiant', strength: 86, significance: 'Creativity' },
      { name: 'Mount of Saturn', hindiName: 'शनि पर्वत', status: 'Steady', strength: 82, significance: 'Discipline' },
      { name: 'Mount of Mercury', hindiName: 'बुध पर्वत', status: 'Active', strength: 84, significance: 'Communication' },
      { name: 'Mount of Moon', hindiName: 'चंद्र पर्वत', status: 'Expansive', strength: 80, significance: 'Intuition' }
    ],
    specialSigns: [
      { name: 'Trident', hindiName: 'त्रिशूल', location: 'Saturn Mount', meaning: 'Protection', auspicious: true },
      { name: 'Money Triangle', hindiName: 'धन त्रिभुज', location: 'Center Palm', meaning: 'Wealth retention', auspicious: true }
    ],
    swephPlanetaryCorrelation: { activePlanetTransit: 'Jupiter in Taurus', impact: 'Harmonious', harmonyScore: 92 },
    remedies: [{ title: 'Enhance Jupiter', hindiTitle: 'गुरु उपाय', upay: 'Apply saffron tilak', mantra: 'Om Brim Brihaspataye Namah' }]
  };
}

module.exports = { analyzePalmWithGemini, getSwephTransitAlignments, buildFallbackHastarekhaAnalysis };