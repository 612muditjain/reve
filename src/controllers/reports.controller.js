// Stateless Reports Controller (No MongoDB)
const STATIC_REPORTS = [
  {
    _id: 'kundli_full',
    title: '25-Module Full Vedic Kundli',
    category: 'Kundli',
    description: 'Complete Swiss Ephemeris birth chart, Dasha, Dosha, Ashtakvarga, Jaimini & Lal Kitab analysis.',
    isFree: true,
  },
  {
    _id: 'numerology_report',
    title: 'Vedic & Lo Shu Numerology',
    category: 'Numerology',
    description: 'Life Path, Destiny Number, Lo Shu Grid, missing numbers & remedies.',
    isFree: true,
  },
  {
    _id: 'matchmaking_report',
    title: '36 Gunas Ashta Koota Matchmaking',
    category: 'Matchmaking',
    description: 'Relationship, business, friends & family compatibility analysis.',
    isFree: true,
  },
  {
    _id: 'palmistry_report',
    title: 'AI Palmistry Analysis',
    category: 'Palmistry',
    description: 'Palm line reading and cosmic insights.',
    isFree: true,
  },
];

// @desc Get All Reports List
// @route GET /api/v1/reports
const getReportsList = async (req, res) => {
  res.json({
    success: true,
    count: STATIC_REPORTS.length,
    data: STATIC_REPORTS,
  });
};

// @desc Get Single Report Detail
// @route GET /api/v1/reports/:id
const getReportById = async (req, res) => {
  const report = STATIC_REPORTS.find((r) => r._id === req.params.id) || STATIC_REPORTS[0];
  res.json({
    success: true,
    data: report,
  });
};

module.exports = {
  getReportsList,
  getReportById,
};
