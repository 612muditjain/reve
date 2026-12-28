// src/controllers/pricing.controller.js
const mongoose = require('mongoose');
const PricingPlan = require('../models/PricingPlan.model');
const Order = require('../models/Order.model');
const User = require('../models/User.model');
const ReportDownloadRecord = require('../models/ReportDownloadRecord.model');
const { getNormalizedQuotas } = require('../services/quota.service');
const {
  createCashfreeOrder,
  getCashfreeOrder,
  verifyCashfreeWebhook,
} = require('../services/cashfree.service');

async function markOrderPaid(order, cashfreeOrder, paymentId) {
  const paidOrder = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: { $ne: 'paid' } },
    {
      $set: {
        paymentStatus: 'paid',
        paidAt: new Date(),
        status: 'paid',
        ...(paymentId ? { paymentGatewayPaymentId: paymentId } : {}),
        paymentGatewayOrderId: cashfreeOrder.order_id,
      },
    },
    { new: true }
  );

  if (paidOrder) {
    const plan = await PricingPlan.findById(paidOrder.planId);
    if (plan) {
      await PricingPlan.updateOne(
        { _id: plan._id },
        { $inc: { totalPurchases: 1, totalRevenue: paidOrder.amount } }
      );

      // Upgrade User Plan and Add Quotas
      await User.updateOne(
        { _id: paidOrder.userId },
        {
          $set: {
            currentPlan: plan.key,
            isVip: true,
          },
          $inc: {
            kundliQuota: plan.kundliQuota || 0,
            vedicReportQuota: plan.vedicReportQuota || 0,
          },
        }
      );
    }
  }
  return paidOrder || Order.findById(order._id);
}

function cashfreeOrderMatches(order, cashfreeOrder) {
  return (
    Boolean(cashfreeOrder) &&
    cashfreeOrder.order_id === order.paymentGatewayOrderId &&
    cashfreeOrder.order_status === 'PAID' &&
    Number(cashfreeOrder.order_amount) === Number(order.amount) &&
    cashfreeOrder.order_currency === order.currency
  );
}

// ============================================================
// GET /api/v1/pricing/plans
// Public — list all active plans
// ============================================================
const getPlans = async (req, res, next) => {
  try {
    const plans = await PricingPlan.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean();

    res.json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/pricing/plans/:key
// Get single plan
// ============================================================
const getPlanByKey = async (req, res, next) => {
  try {
    const plan = await PricingPlan.findOne({
      key: req.params.key.toLowerCase(),
      isActive: true,
    }).lean();

    if (!plan) {
      return res
        .status(404)
        .json({ success: false, message: 'Plan not found' });
    }

    res.json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/v1/pricing/purchase
// Create order for a plan
// ============================================================
const createOrder = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { planKey, notes, customerPhone } = req.body;

    if (typeof planKey !== 'string' || !planKey.trim()) {
      return res
        .status(400)
        .json({ success: false, message: 'planKey required' });
    }

    const plan = await PricingPlan.findOne({
      key: planKey.trim().toLowerCase(),
      isActive: true,
    });
    if (!plan) {
      return res
        .status(404)
        .json({ success: false, message: 'Plan not found or inactive' });
    }

    const currency = String(plan.currency || '').toUpperCase();
    if (!Number.isFinite(plan.price) || plan.price <= 0 || currency !== 'INR') {
      return res.status(400).json({
        success: false,
        message: 'Cashfree checkout requires a paid plan with INR currency.',
      });
    }

    const phone = customerPhone || req.user.phone;
    let normalizedPhone = typeof phone === 'string' ? phone.replace(/\D/g, '') : '';
    if (normalizedPhone.length === 12 && normalizedPhone.startsWith('91')) {
      normalizedPhone = normalizedPhone.slice(2);
    } else if (normalizedPhone.length === 11 && normalizedPhone.startsWith('0')) {
      normalizedPhone = normalizedPhone.slice(1);
    }
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({
        success: false,
        message: 'A valid customerPhone is required for Cashfree checkout.',
      });
    }

    const orderNumber = await Order.generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      userId,
      planId: plan._id,
      planSnapshot: {
        key: plan.key,
        title: plan.title,
        price: plan.price,
        originalPrice: plan.originalPrice,
        currency,
        features: plan.features,
        pageCount: plan.pageCount,
        includedReports: plan.includedReports,
        kundliQuota: plan.kundliQuota || 0,
        vedicReportQuota: plan.vedicReportQuota || 0,
      },
      amount: plan.price,
      originalAmount: plan.originalPrice || plan.price,
      discountAmount: (plan.originalPrice || plan.price) - plan.price,
      currency,
      paymentMethod: 'cashfree',
      paymentStatus: 'pending',
      status: 'payment_pending',
      notes: notes || null,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    let cashfreeOrder;
    try {
      cashfreeOrder = await createCashfreeOrder(order, req.user, normalizedPhone);
      if (
        !cashfreeOrder.order_id ||
        cashfreeOrder.order_id !== order.orderNumber ||
        !cashfreeOrder.payment_session_id
      ) {
        const error = new Error(
          'Cashfree did not return a valid checkout session.'
        );
        error.statusCode = 502;
        throw error;
      }
      order.paymentGatewayOrderId = cashfreeOrder.order_id;
      await order.save();
    } catch (error) {
      order.paymentStatus = 'failed';
      order.status = 'failed';
      await order.save();

      // ⭐ Surface the real Cashfree failure to the client + server logs
      console.error('[createOrder] Cashfree failure:', {
        orderNumber: order.orderNumber,
        status: error.cashfreeStatus,
        body: error.cashfreeBody,
        message: error.message,
      });

      return res.status(error.statusCode || 502).json({
        success: false,
        message: error.message || 'Failed to create Cashfree order.',
        orderNumber: order.orderNumber,
        cashfreeStatus: error.cashfreeStatus || null,
        cashfreeBody: error.cashfreeBody || null,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Cashfree order created. Proceed to checkout.',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        amount: order.amount,
        currency: order.currency,
        paymentStatus: order.paymentStatus,
        paid: false,
        paymentSessionId: cashfreeOrder.payment_session_id,
        cashfreeOrderId: cashfreeOrder.order_id,
        cashfreeEnvironment:
          process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox',
        plan: {
          key: plan.key,
          title: plan.title,
          price: plan.price,
        },
        paymentMethod: order.paymentMethod,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/v1/pricing/orders/:orderId/verify
// Verify payment (called by client after successful payment)
// ============================================================
const verifyOrderPayment = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { orderId } = req.params;
    const order = await Order.findOne({
      _id: orderId,
      userId,
      paymentMethod: 'cashfree',
    });
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: 'Order not found' });
    }

    if (order.paymentStatus === 'paid') {
      return res.json({
        success: true,
        message: 'Already paid',
        data: {
          orderId: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus: order.paymentStatus,
          paid: true,
        },
      });
    }

    const cashfreeOrder = await getCashfreeOrder(order.paymentGatewayOrderId);
    if (!cashfreeOrderMatches(order, cashfreeOrder)) {
      return res.status(202).json({
        success: false,
        message:
          'Payment is not confirmed. Do not show this order as successful.',
        data: {
          orderId: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          paymentStatus:
            cashfreeOrder?.order_status === 'PAID'
              ? 'pending'
              : order.paymentStatus,
          paid: false,
          cashfreeOrderStatus: cashfreeOrder?.order_status || 'UNKNOWN',
        },
      });
    }

    const paidOrder = await markOrderPaid(order, cashfreeOrder, null);
    return res.json({
      success: true,
      message: 'Payment verified successfully.',
      data: {
        orderId: paidOrder._id,
        orderNumber: paidOrder.orderNumber,
        status: paidOrder.status,
        paymentStatus: paidOrder.paymentStatus,
        paid: paidOrder.paymentStatus === 'paid',
      },
    });
  } catch (error) {
    next(error);
  }
};

const handleCashfreeWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-webhook-signature'];
    const timestamp = req.headers['x-webhook-timestamp'];
    if (!verifyCashfreeWebhook(signature, timestamp, req.rawBody)) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid Cashfree webhook signature.' });
    }

    const gatewayOrderId = req.body?.data?.order?.order_id;
    if (!gatewayOrderId) {
      return res.sendStatus(200);
    }

    const order = await Order.findOne({
      paymentGatewayOrderId: gatewayOrderId,
      paymentMethod: 'cashfree',
    });
    if (!order || order.paymentStatus === 'paid') {
      return res.sendStatus(200);
    }

    const cashfreeOrder = await getCashfreeOrder(gatewayOrderId);
    if (cashfreeOrderMatches(order, cashfreeOrder)) {
      await markOrderPaid(
        order,
        cashfreeOrder,
        req.body?.data?.payment?.cf_payment_id
      );
    }
    return res.sendStatus(200);
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// GET /api/v1/pricing/my-orders
// User's purchase history
// ============================================================
const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments({ userId }),
    ]);

    res.json({
      success: true,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/pricing/my-subscription
// Get current user's plan, VIP status, and quota balance
// ============================================================
const getMySubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });
    }

    const planKey = user.currentPlan || 'free';
    const plan = await PricingPlan.findOne({ key: planKey }).lean();
    const isVip = Boolean(user.isVip);

    const totalOrders = await Order.countDocuments({
      userId: req.user._id,
      paymentStatus: 'paid',
    });

    const quotas = getNormalizedQuotas(user);

    res.json({
      success: true,
      data: {
        currentPlan: plan?.title || (isVip ? 'VIP Member' : 'Free'),
        planKey,
        status: 'Active',
        isVip,
        quotas: {
          kundli: {
            total: quotas.kundli.total,
            used: quotas.kundli.used,
            remaining: quotas.kundli.remaining,
          },
          vedicReport: {
            total: quotas.vedic.total,
            used: quotas.vedic.used,
            remaining: quotas.vedic.remaining,
          },
        },
        planDetails: plan
          ? {
              title: plan.title,
              price: plan.price,
              features: plan.features,
              badge: plan.badge,
            }
          : null,
        totalPaidOrders: totalOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/v1/pricing/my-usage
// Detailed quota breakdown and full download/generation history
// ============================================================
const getMyUsage = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'User not found' });
    }

    const quotas = getNormalizedQuotas(user);
    const records = await ReportDownloadRecord.find({ userId: req.user._id })
      .sort({ downloadedAt: -1 })
      .lean();

    res.json({
      success: true,
      data: {
        currentPlan: user.currentPlan || 'free',
        isVip: Boolean(user.isVip),
        quotas: {
          kundli: {
            total: quotas.kundli.total,
            used: quotas.kundli.used,
            remaining: quotas.kundli.remaining,
          },
          vedicReport: {
            total: quotas.vedic.total,
            used: quotas.vedic.used,
            remaining: quotas.vedic.remaining,
          },
        },
        downloadRecordsCount: records.length,
        downloadRecords: records,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlans,
  getPlanByKey,
  createOrder,
  verifyOrderPayment,
  handleCashfreeWebhook,
  getMyOrders,
  getMySubscription,
  getMyUsage,
};