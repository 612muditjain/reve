const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PricingPlan',
      required: true,
      index: true,
    },

    // Snapshot of plan at purchase time (in case plan is edited/deleted)
    planSnapshot: {
      key: String,
      title: String,
      price: Number,
      originalPrice: Number,
      currency: String,
      features: [String],
      pageCount: Number,
      includedReports: [String],
      kundliQuota: Number,
      vedicReportQuota: Number,
    },

    // Amounts
    amount: { type: Number, required: true },       // final amount paid
    originalAmount: { type: Number, default: 0 },   // before discount
    discountAmount: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },

    // Payment
    paymentMethod: {
      type: String,
      enum: ['cashfree', 'razorpay', 'stripe', 'upi', 'manual', 'free'],
      default: 'razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentGatewayOrderId: { type: String, index: true },
    paymentGatewayPaymentId: { type: String },
    paymentSignature: { type: String },
    paidAt: { type: Date },

    // Status
    status: {
      type: String,
      enum: ['created', 'payment_pending', 'paid', 'report_generating', 'completed', 'failed', 'cancelled', 'refunded'],
      default: 'created',
      index: true,
    },

    // Report delivery
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'VedicReport' },
    reportDeliveryStatus: {
      type: String,
      enum: ['pending', 'generating', 'ready', 'failed'],
      default: 'pending',
    },
    reportDeliveredAt: { type: Date },

    // Metadata
    notes: { type: String },
    ipAddress: { type: String },
    userAgent: { type: String },

    // Refund
    refundReason: { type: String },
    refundedAt: { type: Date },
    refundAmount: { type: Number },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

// Generate order number
orderSchema.statics.generateOrderNumber = async function () {
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const count = await this.countDocuments({
    createdAt: {
      $gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
    },
  });
  return `YM-${dateStr}-${String(count + 1).padStart(5, '0')}`;
};

module.exports = mongoose.model('Order', orderSchema);