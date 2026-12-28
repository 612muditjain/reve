// src/controllers/advancedAstrology.controller.js (Stateless, Token-Free, Quota-Free, No MongoDB)
const { calculateCompleteAdvancedAstrology } = require('../services/advancedAstrology.service');
const { calculateKundli, parseTimeTo24Hour } = require('../services/astrology.service');
const { generateKundliPDF } = require('../services/pdf.service');

// In-Memory High Performance Cache for 25-Module Vedic Reports
const fullReportCache = new Map();
const MAX_FULL_REPORTS_CACHE = 300;
const FULL_REPORT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours TTL

function getFullReportFromCache(key) {
  const item = fullReportCache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > FULL_REPORT_TTL_MS) {
    fullReportCache.delete(key);
    return null;
  }
  return item.data;
}

function setFullReportInCache(key, data) {
  if (fullReportCache.size >= MAX_FULL_REPORTS_CACHE) {
    const oldestKey = fullReportCache.keys().next().value;
    fullReportCache.delete(oldestKey);
  }
  fullReportCache.set(key, { timestamp: Date.now(), data });
}

function createKundliSummaryReport(report) {
  const modules = report.advancedModules || {};
  const dasha = modules['6_vimshottariDashaTimeline'] || {};
  const timeline = dasha.timeline || [];
  const manglik = modules['11_manglikDoshReport'] || {};
  const sadeSati = modules['12_sadeSatiReport'] || {};
  const kalsarpa = modules['13_kalsarpaDoshReport'] || {};

  return {
    personName: report.personName,
    dateOfBirth: report.dateOfBirth,
    timeOfBirth: report.timeOfBirth,
    placeOfBirth: report.placeOfBirth,
    lagna: report.lagna,
    moonSign: report.moonSign,
    nakshatra: report.nakshatra,
    pada: report.pada,
    planetaryPositions: (report.planetaryPositions || []).map(({ planet, sign }) => ({ planet, sign })),
    divisionalCharts: {
      chandra: {
        lagnaSign: report.divisionalCharts?.chandra?.lagnaSign,
        planets: (report.divisionalCharts?.chandra?.planets || []).map(({ planet, sign }) => ({ planet, sign })),
      },
      navamsha: {
        lagnaSign: report.divisionalCharts?.navamsha?.lagnaSign,
        planets: (report.divisionalCharts?.navamsha?.planets || []).map(({ planet, sign }) => ({ planet, sign })),
      },
    },
    advancedModules: {
      '1_avakahadaChakra': modules['1_avakahadaChakra'],
      '2_favourablePoints': modules['2_favourablePoints'],
      '3_ghatakChakra': modules['3_ghatakChakra'],
      '6_vimshottariDashaTimeline': {
        current: dasha.current,
        timeline,
      },
      '8_chalitTable': modules['8_chalitTable'],
      '10_lifePredictions': modules['10_lifePredictions'],
      '11_manglikDoshReport': {
        isManglik: manglik.isManglik,
        verdictSentence: manglik.verdictSentence,
        report: manglik.report,
        detailedAnalysis: manglik.detailedAnalysis,
      },
      '12_sadeSatiReport': {
        isSadeSati: sadeSati.isSadeSati,
        currentPhase: sadeSati.currentPhase,
        statusReport: sadeSati.statusReport,
        phaseExplanations: sadeSati.phaseExplanations,
      },
      '13_kalsarpaDoshReport': {
        isKaalSarpPresent: kalsarpa.isKaalSarpPresent,
        doshType: kalsarpa.doshType,
        resultSummary: kalsarpa.resultSummary,
      },
    },
  };
}

function extractBirthParams(req) {
  const params = { ...req.query, ...req.body };
  const personName = params.personName || params.name || 'User';
  const gender = params.gender || 'male';
  const dateOfBirth = params.dateOfBirth || params.dob || null;
  const timeOfBirth = params.timeOfBirth || params.tob || null;
  const placeOfBirth = params.placeOfBirth || params.pob || 'New Delhi, India';
  const lat = params.latitude !== undefined ? parseFloat(params.latitude)
    : params.lat !== undefined ? parseFloat(params.lat) : 28.6139;
  const lng = params.longitude !== undefined ? parseFloat(params.longitude)
    : params.lng !== undefined ? parseFloat(params.lng) : 77.2090;
  const forceRefresh = params.refresh === 'true' || params.refresh === true || params.forceRefresh === 'true';

  return { personName, gender, dateOfBirth, timeOfBirth, placeOfBirth, lat, lng, forceRefresh };
}

function computeFullReportData({ personName, gender, dateOfBirth, timeOfBirth, placeOfBirth, lat, lng, forceRefresh }) {
  const cacheKey = `full_${dateOfBirth}_${timeOfBirth}_${lat.toFixed(4)}_${lng.toFixed(4)}`;
  if (!forceRefresh) {
    const cached = getFullReportFromCache(cacheKey);
    if (cached) return { report: cached, fromCache: true };
  }

  const dob = new Date(dateOfBirth);
  const { hour, minute } = parseTimeTo24Hour(timeOfBirth);
  const baseKundli = calculateKundli({ year: dob.getFullYear(), month: dob.getMonth() + 1, day: dob.getDate(), hour, minute, lat, lng });
  const advancedModules = calculateCompleteAdvancedAstrology({ personName, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude: lat, longitude: lng });
  const report = { personName, dateOfBirth, timeOfBirth, placeOfBirth, gender, latitude: lat, longitude: lng, ...baseKundli, advancedModules };
  setFullReportInCache(cacheKey, report);
  return { report, fromCache: false };
}

// 1. GET FULL VEDIC REPORT (JSON)
exports.getFullVedicReport = async (req, res, next) => {
  try {
    const p = extractBirthParams(req);
    if (!p.dateOfBirth || !p.timeOfBirth) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'dateOfBirth and timeOfBirth are required to generate the full Vedic report.' });
    }

    const { report, fromCache } = computeFullReportData(p);
    res.set('X-Cache', fromCache ? 'HIT' : 'MISS');
    res.set('Cache-Control', 'public, max-age=86400');
    res.status(200).json({
      success: true,
      fromCache,
      message: 'Comprehensive 25-Module Vedic Astrology Report generated successfully.',
      data: report,
    });
  } catch (error) { next(error); }
};

// 2. GET MY FULL VEDIC REPORT (JSON, Stateless)
exports.getMyFullVedicReport = exports.getFullVedicReport;

// 3. DOWNLOAD FULL VEDIC REPORT AS PDF (Quota-Free)
exports.downloadMyFullVedicReportPDF = async (req, res, next) => {
  const requestStartedAt = Date.now();
  try {
    const p = extractBirthParams(req);
    if (!p.dateOfBirth || !p.timeOfBirth) {
      return res.status(400).json({ success: false, message: 'dateOfBirth and timeOfBirth are required to generate PDF.' });
    }

    const { report } = computeFullReportData(p);
    const pdfResult = await generateKundliPDF(report, { includeMetadata: true });
    const pdfBuffer = pdfResult.buffer;

    if (!pdfBuffer || pdfBuffer.length === 0) throw new Error('Generated PDF buffer is empty.');

    const safeName = p.personName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `my_vedic_report_${safeName}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.setHeader('X-PDF-Cache', pdfResult.cacheHit ? 'HIT' : 'MISS');
    res.setHeader('X-PDF-Generation-Ms', Math.round(pdfResult.generationMs));
    res.setHeader('X-PDF-Request-Ms', Date.now() - requestStartedAt);
    res.end(pdfBuffer);
  } catch (error) {
    console.error('[PDF] Full Report Generation Failed:', error.message);
    if (res.headersSent) return next(error);
    res.status(500).json({ success: false, message: 'Failed to generate PDF report. Please try again.' });
  }
};

// 4. DOWNLOAD KUNDLI REPORT AS PDF (Quota-Free)
async function handleKundliPDF(req, res, next, isMyKundliRequest) {
  try {
    const p = extractBirthParams(req);
    if (!p.dateOfBirth || !p.timeOfBirth) {
      return res.status(400).json({ success: false, message: 'dateOfBirth and timeOfBirth are required to generate Kundli PDF.' });
    }

    const dob = new Date(p.dateOfBirth);
    const { hour, minute } = parseTimeTo24Hour(p.timeOfBirth);
    const baseKundli = calculateKundli({ year: dob.getFullYear(), month: dob.getMonth() + 1, day: dob.getDate(), hour, minute, lat: p.lat, lng: p.lng });

    const report = {
      personName: p.personName,
      dateOfBirth: p.dateOfBirth,
      timeOfBirth: p.timeOfBirth,
      placeOfBirth: p.placeOfBirth,
      gender: p.gender,
      latitude: p.lat,
      longitude: p.lng,
      ...baseKundli,
    };

    if (isMyKundliRequest) {
      report.advancedModules = calculateCompleteAdvancedAstrology({
        personName: p.personName,
        dateOfBirth: p.dateOfBirth,
        timeOfBirth: p.timeOfBirth,
        placeOfBirth: p.placeOfBirth,
        latitude: p.lat,
        longitude: p.lng,
      });
    }

    const pdfReport = isMyKundliRequest ? createKundliSummaryReport(report) : report;
    const pdfBuffer = await generateKundliPDF(pdfReport, isMyKundliRequest ? { templateName: 'kundliSummaryReport.html' } : undefined);

    if (!pdfBuffer || pdfBuffer.length === 0) throw new Error('Generated PDF buffer is empty.');

    const safeName = p.personName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `kundli_${safeName}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.end(pdfBuffer);
  } catch (error) {
    console.error('[PDF] Kundli PDF Generation Failed:', error.message);
    if (res.headersSent) return next(error);
    res.status(500).json({ success: false, message: 'Failed to generate Kundli PDF. Please try again.' });
  }
}

exports.downloadKundliPDF = (req, res, next) => handleKundliPDF(req, res, next, false);
exports.downloadMyKundliPDF = (req, res, next) => handleKundliPDF(req, res, next, true);
exports.downloadSavedChartPDF = (req, res, next) => handleKundliPDF(req, res, next, true);
exports.downloadSavedChartFullReportPDF = exports.downloadMyFullVedicReportPDF;

// 5. MODULE CONTROLLERS
exports.getAvakahadaChakra = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { avakahadaChakra: report['1_avakahadaChakra'], favourablePoints: report['2_favourablePoints'], ghatakChakra: report['3_ghatakChakra'] } }); } catch (error) { next(error); }
};
exports.getNavamshaChart = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { lagnaChart: report['4_lagnaChart'], navamshaChart: report['5_navamshaChart'], shodashvargaTable: report['21_shodasvargaTable'] } }); } catch (error) { next(error); }
};
exports.getDashaReport = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { vimshottariDasha: report['6_vimshottariDashaTimeline'], yoginiDasha: report['15_yoginiDasha'], charDashaSystem: report['17_charDashaSystem'] } }); } catch (error) { next(error); }
};
exports.getAshtakvargaReport = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { ashtakvargaTable: report['7_ashtakvargaTable'], prastharashtakvargaTable: report['25_prastharashtakvargaTable'] } }); } catch (error) { next(error); }
};
exports.getDoshaReports = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { manglikDoshReport: report['11_manglikDoshReport'], sadeSatiReport: report['12_sadeSatiReport'], kalsarpaDoshReport: report['13_kalsarpaDoshReport'], lalKitabReport: report['19_lalKitabReport'] } }); } catch (error) { next(error); }
};
exports.getJaiminiReport = async (req, res, next) => {
  try { const report = calculateCompleteAdvancedAstrology(req.body); res.status(200).json({ success: true, data: { jaminiSystemKarakas: report['16_jaminiSystemKarakas'], charDashaSystem: report['17_charDashaSystem'] } }); } catch (error) { next(error); }
};
exports.getMySavedVedicReports = async (req, res) => {
  res.status(200).json({ success: true, count: 0, data: [] });
};
exports.getSavedVedicReportById = async (req, res) => {
  res.status(404).json({ success: false, message: 'Saved Vedic reports are stored locally on device.' });
};
exports.deleteSavedVedicReportById = async (req, res) => {
  res.status(200).json({ success: true, message: 'Deleted.' });
};
