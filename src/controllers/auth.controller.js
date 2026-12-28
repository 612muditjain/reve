// src/controllers/auth.controller.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const https = require('https');

const User = require('../models/User.model');
const VedicReport = require('../models/VedicReport.model');
const { calculateKundli, parseTimeTo24Hour } = require('../services/astrology.service');
const { calculateCompleteAdvancedAstrology } = require('../services/advancedAstrology.service');
const {
  sendPasswordResetOtpEmail,
  sendAccountRestoreOtpEmail,
} = require('../utils/mailer');
const { hasCompleteBirthProfile } = require('../utils/profile');
const { verifyFirebaseToken } = require('../config/firebase');
const {
  checkAndConsumeKundliQuota,
  markRecordDeleted,
  getNormalizedQuotas,
} = require('../services/quota.service');

// ─── Reset flow constants ─────────────────────────────────────────────
const OTP_TTL_MIN = 10;
const MAX_OTP_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const ACCOUNT_DELETION_GRACE_DAYS = 30;

// ============================================================================
// Helpers
// ============================================================================
async function fetchCoordinatesFromOSM(placeStr) {
  if (!placeStr) return { lat: 28.6139, lng: 77.2090 };
  return new Promise((resolve) => {
    const encodedQuery = encodeURIComponent(placeStr);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1`;
    const options = {
      headers: { 'User-Agent': 'YumantraVedicAstrologyApp/1.0 (contact@yumantra.com)' },
    };
    https.get(nominatimUrl, options, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const results = JSON.parse(data);
          if (Array.isArray(results) && results.length > 0) {
            resolve({ lat: parseFloat(results[0].lat), lng: parseFloat(results[0].lon) });
          } else {
            resolve({ lat: 28.6139, lng: 77.2090 });
          }
        } catch { resolve({ lat: 28.6139, lng: 77.2090 }); }
      });
    }).on('error', () => { resolve({ lat: 28.6139, lng: 77.2090 }); });
  });
}

function parseAndFormatDob(dateInput) {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const yearStr = String(year).padStart(4, '0');
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  const dateStr = `${yearStr}-${monthStr}-${dayStr}`;
  const safeDateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return { dateObj: safeDateObj, dateStr, year, month, day };
}

const generateToken = (id, tokenVersion = 0) => {
  return jwt.sign(
    { id, tokenVersion },
    process.env.JWT_SECRET || 'yumantra_super_secret_cosmic_key_2026',
    { expiresIn: '30d' }
  );
};

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(otp) {
  return crypto.createHmac('sha256', process.env.JWT_SECRET || 'dev-only').update(otp).digest('hex');
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

async function issueAccountRestoreOtp(user, res) {
  const now = Date.now();
  if (
    user.accountRestoreOtpSentAt
    && now - user.accountRestoreOtpSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
  ) {
    return res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'A reactivation code was just sent. Please check your email.',
      needsAccountRestoreOtp: true,
    });
  }

  const otp = generateOtp();
  user.accountRestoreOtpHash = hashOtp(otp);
  user.accountRestoreOtpExpiry = new Date(now + OTP_TTL_MIN * 60 * 1000);
  user.accountRestoreOtpAttempts = 0;
  user.accountRestoreOtpSentAt = new Date(now);
  await user.save();

  try {
    await sendAccountRestoreOtpEmail(user.email, user.name, otp, OTP_TTL_MIN);
  } catch (mailError) {
    user.accountRestoreOtpHash = undefined;
    user.accountRestoreOtpExpiry = undefined;
    user.accountRestoreOtpAttempts = 0;
    user.accountRestoreOtpSentAt = undefined;
    await user.save();
    console.error('[AccountDeletion] Reactivation email failed:', mailError.message);
    return res.status(502).json({
      success: false,
      statusCode: 502,
      message: 'Could not send the reactivation email. Please try again shortly.',
    });
  }

  return res.status(200).json({
    success: true,
    needsAccountRestoreOtp: true,
    message: 'A reactivation code has been sent to your registered email address.',
    data: {
      email: user.email,
      deletionScheduledAt: user.accountDeletionScheduledAt,
      otpExpiresInMinutes: OTP_TTL_MIN,
    },
  });
}

// ============================================================================
// Signup (Email/Password)
// ============================================================================
const signup = async (req, res, next) => {
  try {
    const { name, email, password, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude } = req.body;
    const normalizedEmail = normalizeEmail(email);

    const missingFields = [];
    if (!name || !name.trim()) missingFields.push('name');
    if (!normalizedEmail) missingFields.push('email');
    if (!password || !password.trim()) missingFields.push('password');
    if (!dateOfBirth) missingFields.push('dateOfBirth');
    if (!timeOfBirth) missingFields.push('timeOfBirth');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false, statusCode: 400,
        message: `Registration Error: Missing required field(s): ${missingFields.join(', ')}.`,
      });
    }

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({
        success: false, statusCode: 400,
        message: `Registration Error: An account with email '${normalizedEmail}' already exists. Please login instead.`,
      });
    }

    let lat = latitude ? parseFloat(latitude) : null;
    let lng = longitude ? parseFloat(longitude) : null;
    if (lat === null || isNaN(lat) || lng === null || isNaN(lng)) {
      const coords = await fetchCoordinatesFromOSM(placeOfBirth);
      lat = coords.lat; lng = coords.lng;
    }

    const parsedDob = parseAndFormatDob(dateOfBirth);
    if (!parsedDob) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'Invalid dateOfBirth format provided.' });
    }
    const { dateObj, dateStr, year, month, day } = parsedDob;
    const tobStr = timeOfBirth;
    const { hour, minute } = parseTimeTo24Hour(tobStr);

    const swephKundli = calculateKundli({ year, month, day, hour, minute, lat, lng });
    const randomAstroId = 'YM-' + Math.floor(10000 + Math.random() * 90000);

    const user = await User.create({
      name, email: normalizedEmail, password, gender: gender || 'male',
      dateOfBirth: dateObj, timeOfBirth: tobStr, placeOfBirth: placeOfBirth || 'Bhilwara, India',
      latitude: lat, longitude: lng, astroId: randomAstroId,
      isVip: false,
      currentPlan: 'free',
      kundliQuota: 5,
      vedicReportQuota: 0,
      kundliUsed: 0,
      vedicReportsUsed: 0,
      sunSign: swephKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || 'Sagittarius',
      moonSign: swephKundli.moonSign, risingSign: swephKundli.lagna,
      profileCompleted: true,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! You are enrolled in the Free plan with 5 Kundli reports quota. Upgrade anytime to unlock Full Vedic Reports.',
      data: {
        _id: user._id, name: user.name, email: user.email, dateOfBirth: dateStr,
        timeOfBirth: user.timeOfBirth, placeOfBirth: user.placeOfBirth, latitude: user.latitude, longitude: user.longitude,
        astroId: user.astroId, isVip: user.isVip, currentPlan: user.currentPlan,
        quotas: getNormalizedQuotas(user),
        sunSign: user.sunSign, moonSign: user.moonSign, risingSign: user.risingSign,
        autoKundli: swephKundli, savedReportId: null, token: generateToken(user._id, user.tokenVersion),
      },
    });
  } catch (error) { next(error); }
};

// ============================================================================
// Login (Email/Password)
// ============================================================================
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'Login Error: Missing email or password.' });
    }

    const user = await User.findOne({ email: normalizedEmail })
      .select('+accountRestoreOtpSentAt');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, statusCode: 401, message: 'Authentication Error: Invalid email or password.' });
    }

    if (user.accountDeletionStatus === 'deleting') {
      return res.status(410).json({
        success: false,
        statusCode: 410,
        message: 'This account is being permanently deleted and can no longer be restored.',
      });
    }
    if (user.accountDeletionStatus === 'pending') {
      return issueAccountRestoreOtp(user, res);
    }

    res.json({
      success: true,
      data: {
        _id: user._id, name: user.name, email: user.email,
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : null,
        timeOfBirth: user.timeOfBirth, placeOfBirth: user.placeOfBirth, latitude: user.latitude, longitude: user.longitude,
        astroId: user.astroId, isVip: user.isVip, sunSign: user.sunSign, moonSign: user.moonSign, risingSign: user.risingSign,
        profileCompleted: hasCompleteBirthProfile(user), token: generateToken(user._id, user.tokenVersion),
      },
    });
  } catch (error) { next(error); }
};

// ============================================================================
// GOOGLE AUTHENTICATION
// ============================================================================
const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'Firebase ID token is required.' });
    }

    let firebaseData;
    try {
      firebaseData = await verifyFirebaseToken(idToken);
    } catch (err) {
      if (err.code === 'FIREBASE_NOT_CONFIGURED') {
        return res.status(503).json({
          success: false,
          statusCode: 503,
          message: err.message,
        });
      }
      return res.status(401).json({ success: false, statusCode: 401, message: 'Invalid or expired Google token. Please try again.' });
    }

    const normalizedEmail = normalizeEmail(firebaseData.email);
    if (!normalizedEmail) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'Google account does not have a verified email address.' });
    }
    if (!firebaseData.emailVerified) {
      return res.status(403).json({ success: false, statusCode: 403, message: 'Google account email must be verified.' });
    }

    let user = await User.findOne({ firebaseUid: firebaseData.uid })
      .select('+accountRestoreOtpSentAt');
    if (!user) {
      user = await User.findOne({ email: normalizedEmail })
        .select('+accountRestoreOtpSentAt');
    }

    if (user) {
      if (user.firebaseUid && user.firebaseUid !== firebaseData.uid) {
        return res.status(409).json({
          success: false,
          statusCode: 409,
          message: 'This email is linked to a different Google account.',
        });
      }
      if (user.accountDeletionStatus === 'deleting') {
        return res.status(410).json({
          success: false,
          statusCode: 410,
          message: 'This account is being permanently deleted and can no longer be restored.',
        });
      }
      if (user.accountDeletionStatus === 'pending') {
        return issueAccountRestoreOtp(user, res);
      }
      const firebaseUidLinked = !user.firebaseUid;
      if (firebaseUidLinked) user.firebaseUid = firebaseData.uid;

      if (!user.profileCompleted) {
        await user.save();
        return res.json({
          success: true,
          needsProfile: true,
          message: 'Please complete your birth details to continue.',
          data: {
            _id: user._id, email: user.email, name: user.name, profileCompleted: false,
          },
        });
      }

      if (firebaseUidLinked) {
        await user.save();
      }

      return res.json({
        success: true,
        needsProfile: false,
        message: 'Google sign-in completed successfully.',
        data: {
          _id: user._id, name: user.name, email: user.email,
          dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : null,
          timeOfBirth: user.timeOfBirth, placeOfBirth: user.placeOfBirth, latitude: user.latitude, longitude: user.longitude,
          astroId: user.astroId, isVip: user.isVip, sunSign: user.sunSign, moonSign: user.moonSign, risingSign: user.risingSign,
          profileCompleted: true, token: generateToken(user._id, user.tokenVersion),
        },
      });
    }

    user = await User.create({
      name: firebaseData.name || 'Seeker',
      email: normalizedEmail,
      password: crypto.randomBytes(32).toString('hex'),
      firebaseUid: firebaseData.uid,
      profileCompleted: false,
      isVip: false,
      currentPlan: 'free',
      kundliQuota: 5,
      vedicReportQuota: 0,
      kundliUsed: 0,
      vedicReportsUsed: 0,
    });

    return res.status(201).json({
      success: true,
      needsProfile: true,
      message: 'Account created! Please complete your birth details.',
      data: {
        _id: user._id, email: user.email, name: user.name, profileCompleted: false,
      },
    });
  } catch (error) { next(error); }
};

// ============================================================================
// COMPLETE PROFILE (For Google Auth Users)
// ============================================================================
const completeProfile = async (req, res, next) => {
  try {
    const {
      idToken,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      latitude,
      longitude,
    } = req.body;
    if (typeof idToken !== 'string' || !idToken.trim()) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Firebase ID token is required.',
      });
    }

    let firebaseData;
    try {
      firebaseData = await verifyFirebaseToken(idToken.trim());
    } catch (error) {
      if (error.code === 'FIREBASE_NOT_CONFIGURED') {
        return res.status(503).json({
          success: false,
          statusCode: 503,
          message: error.message,
        });
      }
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: 'Invalid or expired Google token. Please try again.',
      });
    }
    const normalizedEmail = normalizeEmail(firebaseData.email);
    if (!normalizedEmail || !firebaseData.emailVerified) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: 'A verified Google account email is required.',
      });
    }

    let user = await User.findOne({ firebaseUid: firebaseData.uid });
    if (!user) {
      user = await User.findOne({ email: normalizedEmail });
    }
    if (!user) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'Google account not found. Call the Google authentication API first.',
      });
    }
    if (user.firebaseUid && user.firebaseUid !== firebaseData.uid) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        message: 'This email is linked to a different Google account.',
      });
    }
    if (user.accountDeletionStatus !== 'active') {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: 'Account restoration must be completed before finishing profile setup.',
      });
    }

    const firebaseUidLinked = !user.firebaseUid;
    user.firebaseUid = firebaseData.uid;
    let parsedDob;
    if (!hasCompleteBirthProfile(user)) {
      if (!dateOfBirth || !timeOfBirth || !placeOfBirth) {
        return res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'dateOfBirth, timeOfBirth, and placeOfBirth are required.',
        });
      }

      let lat = latitude !== undefined && latitude !== null && latitude !== ''
        ? parseFloat(latitude)
        : null;
      let lng = longitude !== undefined && longitude !== null && longitude !== ''
        ? parseFloat(longitude)
        : null;
      if (lat === null || !Number.isFinite(lat) || lng === null || !Number.isFinite(lng)) {
        const coords = await fetchCoordinatesFromOSM(placeOfBirth);
        lat = coords.lat;
        lng = coords.lng;
      }

      parsedDob = parseAndFormatDob(dateOfBirth);
      if (!parsedDob) {
        return res.status(400).json({ success: false, message: 'Invalid dateOfBirth format.' });
      }

      const { dateObj, year, month, day } = parsedDob;
      const { hour, minute } = parseTimeTo24Hour(timeOfBirth);
      const swephKundli = calculateKundli({ year, month, day, hour, minute, lat, lng });

      user.dateOfBirth = dateObj;
      user.timeOfBirth = timeOfBirth;
      user.placeOfBirth = placeOfBirth;
      user.latitude = lat;
      user.longitude = lng;
      user.sunSign = swephKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || 'Sagittarius';
      user.moonSign = swephKundli.moonSign;
      user.risingSign = swephKundli.lagna;
      user.astroId = user.astroId || `YM-${Math.floor(10000 + Math.random() * 90000)}`;
      user.profileCompleted = true;
      await user.save();

      try {
        const fullReport = calculateCompleteAdvancedAstrology({
          dateOfBirth: parsedDob.dateStr,
          timeOfBirth,
          placeOfBirth,
          latitude: lat,
          longitude: lng,
        });
        await VedicReport.create({
          userId: user._id,
          personName: user.name,
          gender: user.gender,
          dateOfBirth: parsedDob.dateStr,
          timeOfBirth,
          placeOfBirth,
          latitude: lat,
          longitude: lng,
          fullReportData: fullReport,
        });
      } catch (reportErr) {
        console.warn('[completeProfile] VedicReport save warning:', reportErr.message);
      }
    }

    if (!user.profileCompleted || firebaseUidLinked) {
      user.profileCompleted = true;
      await user.save();
    }
    const profileDate = parsedDob?.dateStr
      || (user.dateOfBirth ? user.dateOfBirth.toISOString().split('T')[0] : null);
    return res.json({
      success: true,
      message: 'Google sign-in completed successfully.',
      data: {
        _id: user._id, name: user.name, email: user.email, dateOfBirth: profileDate,
        timeOfBirth: user.timeOfBirth, placeOfBirth: user.placeOfBirth, latitude: user.latitude, longitude: user.longitude,
        astroId: user.astroId, isVip: user.isVip, sunSign: user.sunSign, moonSign: user.moonSign, risingSign: user.risingSign,
        profileCompleted: true, token: generateToken(user._id, user.tokenVersion),
      },
    });
  } catch (error) { next(error); }
};

const logout = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: { tokenVersion: 1 },
        $unset: { fcmToken: 1 },
      },
      { new: true }
    ).select('_id');

    if (!user) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'User not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Logged out successfully. Clear the local JWT, profile_id, and user data.',
    });
  } catch (error) {
    return next(error);
  }
};

const requestAccountDeletion = async (req, res, next) => {
  try {
    const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
    if (!reason) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Please provide a reason for deleting your account.',
      });
    }
    if (reason.length > 1000) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'The deletion reason must be 1000 characters or fewer.',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.accountDeletionStatus === 'pending') {
      return res.status(409).json({
        success: false,
        message: 'Account deletion has already been requested.',
        data: { deletionScheduledAt: user.accountDeletionScheduledAt },
      });
    }
    if (user.accountDeletionStatus === 'deleting') {
      return res.status(410).json({
        success: false,
        message: 'This account is being permanently deleted and can no longer be restored.',
      });
    }

    const requestedAt = new Date();
    const scheduledAt = new Date(
      requestedAt.getTime() + ACCOUNT_DELETION_GRACE_DAYS * 24 * 60 * 60 * 1000
    );
    user.accountDeletionStatus = 'pending';
    user.accountDeletionReason = reason;
    user.accountDeletionRequestedAt = requestedAt;
    user.accountDeletionScheduledAt = scheduledAt;
    user.accountRestoreOtpHash = undefined;
    user.accountRestoreOtpExpiry = undefined;
    user.accountRestoreOtpAttempts = 0;
    user.accountRestoreOtpSentAt = undefined;
    user.resetOtpHash = undefined;
    user.resetOtpExpiry = undefined;
    user.resetOtpAttempts = 0;
    user.fcmToken = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return res.json({
      success: true,
      message: 'Account deactivated. Your account and associated data will be permanently deleted after 30 days unless you reactivate it.',
      data: {
        deletionRequestedAt: requestedAt,
        deletionScheduledAt: scheduledAt,
        gracePeriodDays: ACCOUNT_DELETION_GRACE_DAYS,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const restoreAccount = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();
    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'A valid email address and 6-digit reactivation code are required.',
      });
    }

    const user = await User.findOne({ email })
      .select('+accountRestoreOtpHash +accountRestoreOtpExpiry +accountRestoreOtpAttempts');
    if (!user || user.accountDeletionStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'No pending account restoration was found for this email.',
      });
    }
    if (!user.accountDeletionScheduledAt
      || user.accountDeletionScheduledAt.getTime() <= Date.now()) {
      return res.status(410).json({
        success: false,
        statusCode: 410,
        message: 'The account restoration period has ended.',
      });
    }
    if ((user.accountRestoreOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.accountRestoreOtpHash = undefined;
      user.accountRestoreOtpExpiry = undefined;
      user.accountRestoreOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        success: false,
        statusCode: 429,
        message: 'Too many incorrect codes. Log in again to request a new code.',
      });
    }
    if (!user.accountRestoreOtpHash || !user.accountRestoreOtpExpiry
      || user.accountRestoreOtpExpiry.getTime() <= Date.now()) {
      user.accountRestoreOtpHash = undefined;
      user.accountRestoreOtpExpiry = undefined;
      user.accountRestoreOtpAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'The reactivation code is invalid or has expired. Log in again to request a new one.',
      });
    }

    const suppliedHash = Buffer.from(hashOtp(otp), 'hex');
    const storedHash = Buffer.from(user.accountRestoreOtpHash, 'hex');
    const otpMatches = suppliedHash.length === storedHash.length
      && crypto.timingSafeEqual(suppliedHash, storedHash);
    if (!otpMatches) {
      await User.updateOne(
        { _id: user._id, accountDeletionStatus: 'pending' },
        { $inc: { accountRestoreOtpAttempts: 1 } }
      );
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'The reactivation code is invalid or has expired.',
      });
    }

    const restored = await User.findOneAndUpdate(
      {
        _id: user._id,
        accountDeletionStatus: 'pending',
        accountDeletionScheduledAt: { $gt: new Date() },
        accountRestoreOtpHash: hashOtp(otp),
        accountRestoreOtpExpiry: { $gt: new Date() },
        accountRestoreOtpAttempts: { $lt: MAX_OTP_ATTEMPTS },
      },
      {
        $set: { accountDeletionStatus: 'active' },
        $unset: {
          accountDeletionReason: 1,
          accountDeletionRequestedAt: 1,
          accountDeletionScheduledAt: 1,
          accountRestoreOtpHash: 1,
          accountRestoreOtpExpiry: 1,
          accountRestoreOtpSentAt: 1,
        },
        $inc: { tokenVersion: 1 },
      },
      { new: true }
    );
    if (!restored) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        message: 'The code was already used or the account can no longer be restored. Please log in again.',
      });
    }

    return res.json({
      success: true,
      message: 'Your account has been reactivated successfully.',
      data: {
        _id: restored._id,
        name: restored.name,
        email: restored.email,
        dateOfBirth: restored.dateOfBirth
          ? restored.dateOfBirth.toISOString().split('T')[0]
          : null,
        timeOfBirth: restored.timeOfBirth,
        placeOfBirth: restored.placeOfBirth,
        latitude: restored.latitude,
        longitude: restored.longitude,
        astroId: restored.astroId,
        isVip: restored.isVip,
        sunSign: restored.sunSign,
        moonSign: restored.moonSign,
        risingSign: restored.risingSign,
        profileCompleted: hasCompleteBirthProfile(restored),
        token: generateToken(restored._id, restored.tokenVersion),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================================================
// Change Password
// ============================================================================
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
    if (newPassword.length < 6) return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });

    const user = await User.findById(req.user._id);
    if (!user || !(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully!' });
  } catch (error) { next(error); }
};

const updateFcmToken = async (req, res, next) => {
  try {
    const fcmToken = req.body.fcmToken;
    if (typeof fcmToken !== 'string' || !fcmToken.trim() || fcmToken.length > 4096) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'A valid fcmToken is required.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { fcmToken: fcmToken.trim() } },
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'User not found.',
      });
    }

    return res.json({ success: true, message: 'Notification device registered.' });
  } catch (error) {
    return next(error);
  }
};

const removeFcmToken = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $unset: { fcmToken: 1 } },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'User not found.',
      });
    }

    return res.json({ success: true, message: 'Notification device unregistered.' });
  } catch (error) {
    return next(error);
  }
};

// ============================================================================
// Forgot/Reset Password
// ============================================================================
const forgotPassword = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) return res.status(400).json({ success: false, statusCode: 400, message: 'Please provide a valid email address.' });

    const user = await User.findOne({ email }).select('+resetOtpExpiry');
    const genericResponse = { success: true, message: 'If an account with this email exists, a password reset code has been sent.' };
    if (!user) return res.json(genericResponse);

    if (user.resetOtpExpiry && user.resetOtpExpiry.getTime() - Date.now() > (OTP_TTL_MIN - 1) * 60 * 1000) {
      return res.status(429).json({ success: false, statusCode: 429, message: 'A reset code was already sent. Please wait a minute before retrying.' });
    }

    const otp = generateOtp();
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpiry = new Date(Date.now() + OTP_TTL_MIN * 60 * 1000);
    user.resetOtpAttempts = 0;
    await user.save();

    try {
      await sendPasswordResetOtpEmail(user.email, user.name, otp, OTP_TTL_MIN);
    } catch (mailErr) {
      user.resetOtpHash = undefined; user.resetOtpExpiry = undefined; user.resetOtpAttempts = 0; await user.save();
      return res.status(502).json({ success: false, statusCode: 502, message: 'Could not send the reset email. Please try again shortly.' });
    }
    return res.json(genericResponse);
  } catch (error) { next(error); }
};

const resetPassword = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!email || !otp || !newPassword) return res.status(400).json({ success: false, statusCode: 400, message: 'Required: email, otp, newPassword.' });
    if (!/^\d{6}$/.test(otp)) return res.status(400).json({ success: false, statusCode: 400, message: 'Invalid reset code format.' });
    if (newPassword.length < 6) return res.status(400).json({ success: false, statusCode: 400, message: 'New password must be at least 6 characters.' });

    const user = await User.findOne({ email }).select('+resetOtpHash +resetOtpExpiry +resetOtpAttempts');

    if (!user || !user.resetOtpHash || !user.resetOtpExpiry) return res.status(400).json({ success: false, statusCode: 400, message: 'Invalid or expired reset code.' });

    if (user.resetOtpExpiry.getTime() < Date.now()) {
      user.resetOtpHash = undefined; user.resetOtpExpiry = undefined; user.resetOtpAttempts = 0; await user.save();
      return res.status(400).json({ success: false, statusCode: 400, message: 'This reset code has expired. Please request a new one.' });
    }

    if ((user.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
      user.resetOtpHash = undefined; user.resetOtpExpiry = undefined; user.resetOtpAttempts = 0; await user.save();
      return res.status(429).json({ success: false, statusCode: 429, message: 'Too many incorrect attempts. Please request a new code.' });
    }

    if (user.resetOtpHash !== hashOtp(otp)) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1; await user.save();
      return res.status(400).json({ success: false, statusCode: 400, message: 'Invalid or expired reset code.' });
    }

    user.password = newPassword;
    user.resetOtpHash = undefined; user.resetOtpExpiry = undefined; user.resetOtpAttempts = 0;
    await user.save();

    return res.json({ success: true, message: 'Password reset successfully. You can now log in with your new password.' });
  } catch (error) { next(error); }
};

// ============================================================================
// Profile & Saved Charts
// ============================================================================
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const userData = user.toObject();
    if (userData.dateOfBirth) { const { dateStr } = parseAndFormatDob(userData.dateOfBirth); userData.dateOfBirth = dateStr; }
    res.json({ success: true, data: userData });
  } catch (error) { next(error); }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const userData = user.toObject();
    if (userData.dateOfBirth) { const { dateStr } = parseAndFormatDob(userData.dateOfBirth); userData.dateOfBirth = dateStr; }
    res.json({ success: true, data: userData });
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (dateOfBirth) { const { dateObj } = parseAndFormatDob(dateOfBirth); user.dateOfBirth = dateObj; }
    if (timeOfBirth) user.timeOfBirth = timeOfBirth;
    if (placeOfBirth) user.placeOfBirth = placeOfBirth;

    let lat = latitude ? parseFloat(latitude) : user.latitude;
    let lng = longitude ? parseFloat(longitude) : user.longitude;

    if (placeOfBirth && (!latitude || !longitude)) {
      const coords = await fetchCoordinatesFromOSM(placeOfBirth);
      lat = coords.lat; lng = coords.lng;
    }
    user.latitude = lat; user.longitude = lng;

    const parsedDob = user.dateOfBirth ? parseAndFormatDob(user.dateOfBirth) : null;
    const tobStr = user.timeOfBirth;
    let swephKundli = null; let fullReport = null; let dobStr = null;

    if (parsedDob && tobStr) {
      const { dateObj: dobObj, dateStr: dStr, year, month, day } = parsedDob;
      dobStr = dStr; user.dateOfBirth = dobObj;
      const { hour, minute } = parseTimeTo24Hour(tobStr);
      swephKundli = calculateKundli({ year, month, day, hour, minute, lat, lng });
      user.sunSign = swephKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || user.sunSign;
      user.moonSign = swephKundli.moonSign || user.moonSign;
      user.risingSign = swephKundli.lagna || user.risingSign;
      fullReport = calculateCompleteAdvancedAstrology({ dateOfBirth: dobStr, timeOfBirth: tobStr, placeOfBirth: user.placeOfBirth, latitude: lat, longitude: lng });
    }

    await user.save();

    let savedVedicReport = null;
    if (dobStr) {
      try {
        savedVedicReport = await VedicReport.findOneAndUpdate(
          { userId: user._id, personName: user.name },
          { userId: user._id, personName: user.name, gender: user.gender, dateOfBirth: dobStr, timeOfBirth: user.timeOfBirth, placeOfBirth: user.placeOfBirth, latitude: user.latitude, longitude: user.longitude, fullReportData: fullReport },
          { upsert: true, new: true }
        );
      } catch (reportErr) { console.warn('VedicReport update warning:', reportErr.message); }
    }

    const respData = user.toObject();
    if (dobStr) respData.dateOfBirth = dobStr;

    res.json({ success: true, message: 'Profile updated successfully!', data: respData, autoKundli: swephKundli, savedReportId: savedVedicReport ? savedVedicReport._id : null });
  } catch (error) { next(error); }
};

const addSavedChart = async (req, res, next) => {
  try {
    const { personName, name, relation, dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude, gender } = req.body;
    const finalName = personName || name || 'Family Member';
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    let lat = latitude ? parseFloat(latitude) : null;
    let lng = longitude ? parseFloat(longitude) : null;
    if (lat === null || isNaN(lat) || lng === null || isNaN(lng)) {
      const coords = await fetchCoordinatesFromOSM(placeOfBirth);
      lat = coords.lat; lng = coords.lng;
    }

    if (!dateOfBirth || !timeOfBirth) return res.status(400).json({ success: false, message: 'dateOfBirth and timeOfBirth are required for saved chart.' });
    const parsedDob = parseAndFormatDob(dateOfBirth);
    if (!parsedDob) return res.status(400).json({ success: false, message: 'Invalid dateOfBirth provided.' });

    const { dateObj: dobObj, dateStr: dobStr, year, month, day } = parsedDob;
    const tobStr = timeOfBirth;
    const { hour, minute } = parseTimeTo24Hour(tobStr);

    const quotaResult = await checkAndConsumeKundliQuota({
      userId: user._id,
      personName: finalName,
      dateOfBirth: dobStr,
      timeOfBirth: tobStr,
      placeOfBirth: placeOfBirth || '',
      gender: gender || 'male',
      source: 'saved_chart',
      ipAddress: req.ip,
    });

    const swephKundli = calculateKundli({ year, month, day, hour, minute, lat, lng });
    const sunSign = swephKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || '';
    const moonSign = swephKundli.moonSign || '';
    const risingSign = swephKundli.lagna || '';

    const newChart = {
      personName: finalName,
      relation: relation || 'Family',
      gender: gender || 'male',
      dateOfBirth: dobObj,
      timeOfBirth: tobStr,
      placeOfBirth: placeOfBirth || '',
      latitude: lat,
      longitude: lng,
      sunSign,
      moonSign,
      risingSign,
      savedReportId: null,
      kundliData: swephKundli,
    };

    user.savedCharts.push(newChart);
    await user.save();

    const addedChart = user.savedCharts[user.savedCharts.length - 1];
    if (addedChart && quotaResult.record) {
      quotaResult.record.chartId = String(addedChart._id);
      await quotaResult.record.save();
    }

    const formattedCharts = user.savedCharts.map((chart) => {
      const c = chart.toObject ? chart.toObject() : { ...chart };
      if (c.dateOfBirth) { const parsed = parseAndFormatDob(c.dateOfBirth); if (parsed) c.dateOfBirth = parsed.dateStr; }
      c.sunSign = c.sunSign || c.kundliData?.planetaryPositions?.find((p) => p.planet === 'Sun')?.sign || '';
      c.moonSign = c.moonSign || c.kundliData?.moonSign || '';
      c.risingSign = c.risingSign || c.kundliData?.lagna || '';
      c.savedReportId = c.savedReportId ? c.savedReportId.toString() : null;
      return c;
    });

    res.status(201).json({
      success: true,
      message: `Saved chart added successfully!`,
      data: formattedCharts,
      quota: quotaResult.quota,
      chartId: addedChart?._id,
    });
  } catch (error) { next(error); }
};

const getSavedCharts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const formattedCharts = (user ? user.savedCharts : []).map((chart) => {
      const c = chart.toObject ? chart.toObject() : { ...chart };
      if (c.dateOfBirth) { const parsed = parseAndFormatDob(c.dateOfBirth); if (parsed) c.dateOfBirth = parsed.dateStr; }
      c.sunSign = c.sunSign || c.kundliData?.planetaryPositions?.find((p) => p.planet === 'Sun')?.sign || '';
      c.moonSign = c.moonSign || c.kundliData?.moonSign || '';
      c.risingSign = c.risingSign || c.kundliData?.lagna || '';
      c.savedReportId = c.savedReportId ? c.savedReportId.toString() : null;
      return c;
    });
    res.json({ success: true, count: formattedCharts.length, data: formattedCharts });
  } catch (error) { next(error); }
};

const updateSavedChart = async (req, res, next) => {
  try {
    const { chartId } = req.params;
    const {
      fullName, personName, name,
      relation, relationshipToOwner,
      dateOfBirth, timeOfBirth, placeOfBirth,
      latitude, longitude, gender
    } = req.body;

    const finalName = fullName || personName || name;
    
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const chart = user.savedCharts.id(chartId);
    if (!chart) {
      return res.status(404).json({ success: false, message: 'Saved chart not found' });
    }

    if (finalName) chart.personName = finalName;
    if (relation || relationshipToOwner) chart.relation = relation || relationshipToOwner;
    if (gender) chart.gender = gender;

    if (dateOfBirth && timeOfBirth) {
      const parsedDob = parseAndFormatDob(dateOfBirth);
      if (!parsedDob) {
        return res.status(400).json({ success: false, message: 'Invalid dateOfBirth provided.' });
      }
      
      let lat = latitude ? parseFloat(latitude) : chart.latitude;
      let lng = longitude ? parseFloat(longitude) : chart.longitude;
      const pob = placeOfBirth || chart.placeOfBirth;

      if (placeOfBirth && !latitude && !longitude) {
        const coords = await fetchCoordinatesFromOSM(pob);
        lat = coords.lat;
        lng = coords.lng;
      }

      const { dateObj, year, month, day } = parsedDob;
      const { hour, minute } = parseTimeTo24Hour(timeOfBirth);

      const swephKundli = calculateKundli({ year, month, day, hour, minute, lat, lng });

      chart.personName = finalName || chart.personName;
      chart.relation = relation || relationshipToOwner || chart.relation;
      chart.gender = gender || chart.gender;
      chart.dateOfBirth = dateObj;
      chart.timeOfBirth = timeOfBirth;
      chart.placeOfBirth = pob;
      chart.latitude = lat;
      chart.longitude = lng;
      
      chart.sunSign = swephKundli.planetaryPositions.find((p) => p.planet === 'Sun')?.sign || chart.sunSign;
      chart.moonSign = swephKundli.moonSign || chart.moonSign;
      chart.risingSign = swephKundli.lagna || chart.risingSign;
      chart.kundliData = swephKundli;
    }

    await user.save();

    const formattedCharts = user.savedCharts.map((c) => {
      const obj = c.toObject ? c.toObject() : { ...c };
      if (obj.dateOfBirth) { 
        const parsed = parseAndFormatDob(obj.dateOfBirth); 
        if (parsed) obj.dateOfBirth = parsed.dateStr; 
      }
      obj.sunSign = obj.sunSign || obj.kundliData?.planetaryPositions?.find((p) => p.planet === 'Sun')?.sign || '';
      obj.moonSign = obj.moonSign || obj.kundliData?.moonSign || '';
      obj.risingSign = obj.risingSign || obj.kundliData?.lagna || '';
      obj.savedReportId = obj.savedReportId ? obj.savedReportId.toString() : null;
      return obj;
    });

    res.json({
      success: true,
      message: 'Saved chart updated successfully!',
      data: formattedCharts,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSavedChart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.savedCharts = user.savedCharts.filter((chart) => chart._id.toString() !== req.params.chartId);
    await user.save();

    await markRecordDeleted({ userId: user._id, chartId: req.params.chartId });

    const formattedCharts = user.savedCharts.map((chart) => {
      const c = chart.toObject ? chart.toObject() : { ...chart };
      if (c.dateOfBirth) { const parsed = parseAndFormatDob(c.dateOfBirth); if (parsed) c.dateOfBirth = parsed.dateStr; }
      c.sunSign = c.sunSign || c.kundliData?.planetaryPositions?.find((p) => p.planet === 'Sun')?.sign || '';
      c.moonSign = c.moonSign || c.kundliData?.moonSign || '';
      c.risingSign = c.risingSign || c.kundliData?.lagna || '';
      return c;
    });

    res.json({
      success: true,
      message: 'Saved chart removed successfully. (Download history is preserved in audit records).',
      data: formattedCharts,
      quota: getNormalizedQuotas(user),
    });
  } catch (error) { next(error); }
};

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  signup,
  login,
  requestAccountDeletion,
  restoreAccount,
  googleAuth,
  completeProfile,
  logout,
  getMe,
  changePassword,
  updateFcmToken,
  removeFcmToken,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  addSavedChart,
  getSavedCharts,
  updateSavedChart,
  deleteSavedChart,
};