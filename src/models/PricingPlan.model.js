const mongoose = require('mongoose');

const pricingPlanSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    planType: {
      type: String,
      enum: ['one_time', 'subscription'],
      default: 'one_time',
    },
    features: [{ type: String, trim: true }],
    displayOrder: { type: Number, default: 0, index: true },

    kundliQuota: { type: Number, default: 0, min: 0 },
    vedicReportQuota: { type: Number, default: 0, min: 0 },
    includedReports: [{ type: String, trim: true }],
    pageCount: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true, index: true },
    isPopular: { type: Boolean, default: false },
    totalPurchases: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

pricingPlanSchema.index({ isActive: 1, displayOrder: 1 });

module.exports = mongoose.model('PricingPlan', pricingPlanSchema);