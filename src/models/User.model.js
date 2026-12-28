const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
    phone: { type: String, trim: true },
    dateOfBirth: { type: Date },
    timeOfBirth: { type: String },
    placeOfBirth: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
    astroId: { type: String },
    isVip: { type: Boolean, default: false },
    currentPlan: {
      type: String,
      enum: ['free', 'basic', 'silver', 'gold', 'platinum'],
      default: 'free',
      index: true,
    },
    kundliQuota: { type: Number, default: 5, min: 0 },
    vedicReportQuota: { type: Number, default: 0, min: 0 },
    kundliUsed: { type: Number, default: 0, min: 0 },
    vedicReportsUsed: { type: Number, default: 0, min: 0 },
    sunSign: { type: String },
    moonSign: { type: String },
    risingSign: { type: String },

    // ── Naye Fields Google Auth Ke Liye ──
    firebaseUid: { 
      type: String, 
      unique: true, 
      sparse: true, // Email/password users ke liye null allow karega
      index: true 
    },
    profileCompleted: { 
      type: Boolean, 
      default: false 
    },
    tokenVersion: { type: Number, default: 0 },
    fcmToken: { type: String, trim: true, default: null, select: false },
    // ─────────────────────────────────────

    resetOtpHash: { type: String, select: false },
    resetOtpExpiry: { type: Date, select: false },
    resetOtpAttempts: { type: Number, default: 0, select: false },
    accountDeletionStatus: {
      type: String,
      enum: ['active', 'pending', 'deleting'],
      default: 'active',
      index: true,
    },
    accountDeletionReason: { type: String, maxlength: 1000 },
    accountDeletionRequestedAt: { type: Date },
    accountDeletionScheduledAt: { type: Date, index: true },
    accountRestoreOtpHash: { type: String, select: false },
    accountRestoreOtpExpiry: { type: Date, select: false },
    accountRestoreOtpAttempts: { type: Number, default: 0, select: false },
    accountRestoreOtpSentAt: { type: Date, select: false },
    savedCharts: [
      {
        personName: { type: String, required: true },
        relation: { type: String, default: 'Family' },
        gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
        dateOfBirth: { type: Date, required: true },
        timeOfBirth: { type: String },
        placeOfBirth: { type: String, required: true },
        latitude: { type: Number },
        longitude: { type: Number },
        sunSign: { type: String },
        moonSign: { type: String },
        risingSign: { type: String },
        savedReportId: { type: mongoose.Schema.Types.ObjectId, ref: 'VedicReport' },
        kundliData: { type: Object },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Password Hash Middleware
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare Password Method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);