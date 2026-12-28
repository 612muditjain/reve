const { calculateKundli, parseTimeTo24Hour } = require('../services/astrology.service');

async function callGeminiChat({ prompt }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const models = (process.env.GEMINI_MODELS || 'gemini-3.5-flash-lite,gemini-3.6-flash,gemini-3.8-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.6, maxOutputTokens: 600 },
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        console.warn(`[AskAstro Gemini] ${model} failed (${response.status}): ${errData.error?.message || ''}`);
        continue;
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    } catch (err) {
      console.warn(`[AskAstro Gemini] ${model} error:`, err.message);
    }
  }
  return null;
}

// @desc Submit a question & Generate Vedic Astrological Gemini AI Response (Stateless)
// @route POST /api/v1/questions/ask
const askQuestion = async (req, res, next) => {
  try {
    const {
      questionText,
      category,
      history,
      name,
      gender,
      dateOfBirth,
      dob,
      timeOfBirth,
      tob,
      placeOfBirth,
      pob,
      latitude,
      lat,
      longitude,
      lng,
    } = req.body;

    if (!questionText || !questionText.trim()) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Question Error: Missing required field(s): questionText.',
      });
    }

    let kundliSummary = 'Swiss Ephemeris Jupiter aspect brings positive cosmic alignment.';
    const now = new Date();
    const todayFormatted = now.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    let exactAgeStr = '';
    const rawDob = dateOfBirth || dob;
    const rawTob = timeOfBirth || tob;

    if (rawDob && rawTob) {
      const dobObj = new Date(rawDob);
      const { hour, minute } = parseTimeTo24Hour(rawTob);
      if (!isNaN(dobObj.getTime()) && !isNaN(hour) && !isNaN(minute)) {
        // Compute exact age relative to today
        let years = now.getFullYear() - dobObj.getFullYear();
        let months = now.getMonth() - dobObj.getMonth();
        let days = now.getDate() - dobObj.getDate();
        if (days < 0) {
          months -= 1;
          days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) {
          years -= 1;
          months += 12;
        }
        exactAgeStr = `${years} years, ${months} months, ${days} days (running in ${years + 1}th year)`;

        const kundli = calculateKundli({
          year: dobObj.getFullYear(),
          month: dobObj.getMonth() + 1,
          day: dobObj.getDate(),
          hour,
          minute,
          lat: parseFloat(latitude ?? lat) || 28.6139,
          lng: parseFloat(longitude ?? lng) || 77.2090,
        });
        kundliSummary = `${name || 'Seeker'} (${gender || 'male'}, DOB: ${rawDob}, Exact Age Today: ${exactAgeStr}, TOB: ${rawTob}, POB: ${placeOfBirth || pob || 'India'}) has ${kundli.lagna} Lagna, ${kundli.moonSign} Moon Sign (Rashi), ${kundli.nakshatra} Nakshatra (Pada ${kundli.pada}), Manglik: ${kundli.isManglik}.`;
      }
    }

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-5)
          .map((h) => `User: ${h.question || ''}\nAstrologer: ${h.answer || ''}`)
          .join('\n')
      : '';

    const prompt = `You are Acharya Vikramaditya, an empathetic, wise Vedic Astrologer.
RULES:
1. TODAY'S EXACT DATE IS: ${todayFormatted}. Always use this exact date for all age, year, and transit calculations (never guess the current year).
2. Reply in the EXACT SAME LANGUAGE the user used in their question (if Hindi Devanagari -> reply in clean Hindi; if Hinglish -> reply in Hinglish; if English -> reply in English).
3. Base your answer directly on their Swiss Ephemeris Birth Chart and exact age below.
4. Keep it warm, practical, and clear in 3-5 sentences, and include 1 simple Vedic remedy at the end.

USER BIRTH CHART CONTEXT:
${kundliSummary}
CATEGORY: ${category || 'General Guidance'}
${recentHistory ? `RECENT CHAT HISTORY:\n${recentHistory}\n` : ''}USER QUESTION: "${questionText.trim()}"`;

    const geminiAnswer = await callGeminiChat({ prompt });
    if (geminiAnswer) {
      console.log(`💬 [GEMINI ASK ASTRO] Answered for ${name || 'Seeker'}`);
    }
    const astrologerAnswer =
      geminiAnswer ||
      `Vedic Analysis: ${kundliSummary} Based on current planetary transits, the alignment indicates favorable timing ahead. Stay focused and chant Om Namah Shivaya daily for clarity and peace.`;

    const responseObj = {
      _id: `q_${Date.now()}`,
      questionText: questionText.trim(),
      category: category || 'General Astrological Advice',
      status: 'Answered',
      astrologerName: 'Acharya Vikramaditya (Gemini Vedic AI)',
      astrologerAnswer,
      createdAt: new Date().toISOString(),
    };

    res.status(201).json({
      success: true,
      message: 'Your question has been analyzed and answered successfully!',
      data: responseObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get questions (stateless — client stores Q&A locally)
// @route GET /api/v1/questions/my-questions
const getMyQuestions = async (req, res) => {
  res.json({
    success: true,
    count: 0,
    data: [],
  });
};

module.exports = {
  askQuestion,
  getMyQuestions,
};
