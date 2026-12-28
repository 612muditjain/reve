const { getNumerologyReport } = require('../services/numerology.service');

function extractDateString(rawDate) {
  if (!rawDate) return null;
  if (rawDate instanceof Date) {
    return rawDate.toISOString().split('T')[0];
  }
  const str = String(rawDate).trim();
  if (str.includes('T')) {
    return str.split('T')[0];
  }
  return str;
}

// @desc Calculate Numerology via POST
// @route POST /api/v1/numerology/calculate
const getNumerology = async (req, res, next) => {
  try {
    const userDob = extractDateString(req.user?.dateOfBirth || req.user?.dob);
    const userName = req.user?.name;
    const userGender = req.user?.gender || 'male';

    const bodyDob = extractDateString(req.body.dateOfBirth || req.body.dob);
    const bodyName = req.body.name;
    const bodyGender = req.body.gender;

    const targetDob = bodyDob || userDob;
    if (!targetDob) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Missing required field: dateOfBirth (dob). Please provide your date of birth.',
      });
    }
    const targetName = (bodyName && bodyName !== 'Seeker') ? bodyName : (userName || 'Seeker');
    const targetGender = bodyGender || userGender || 'male';

    const report = await getNumerologyReport(targetName, targetDob, targetGender);

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Daily Numerology via GET
// @route GET /api/v1/numerology/daily
const getDailyNumerology = async (req, res, next) => {
  try {
    const userDob = extractDateString(req.user?.dateOfBirth || req.user?.dob);
    const userName = req.user?.name;
    const userGender = req.user?.gender || 'male';

    const qDob = extractDateString(req.query.dob || req.query.dateOfBirth);
    const qName = req.query.name;
    const qGender = req.query.gender;

    const targetDob = qDob || userDob;
    if (!targetDob) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Missing required field: dateOfBirth (dob). Please provide your date of birth as a query param.',
      });
    }
    const targetName = (qName && qName !== 'Seeker') ? qName : (userName || 'Seeker');
    const targetGender = qGender || userGender || 'male';

    const report = await getNumerologyReport(targetName, targetDob, targetGender);

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNumerology, getDailyNumerology };