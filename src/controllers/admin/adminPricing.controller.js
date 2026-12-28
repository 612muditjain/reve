const mongoose = require('mongoose');
const PricingPlan = require('../../models/PricingPlan.model');
const Order = require('../../models/Order.model');
const User = require('../../models/User.model');

// ============================================================
// LIST PLANS
// ============================================================
const listPlans = async (req, res, next) => {
  try {
    const { isActive, search = '' } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ key: regex }, { title: regex }];
    }
    const plans = await PricingPlan.find(filter).sort({ displayOrder: 1 }).lean();
    res.json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET SINGLE PLAN
// ============================================================
const getPlanById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID' });
    }
    const plan = await PricingPlan.findById(req.params.id).lean();
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// CREATE PLAN
// ============================================================
const createPlan = async (req, res, next) => {
  try {
    const {
      key, title, subtitle, price, originalPrice,
      planType, features,
      displayOrder, includedReports, pageCount,
      kundliQuota, vedicReportQuota,
      isActive, isPopular,
    } = req.body;

    if (!key || !title || price === undefined) {
      return res.status(400).json({ success: false, message: 'Required: key, title, price' });
    }

    const existing = await PricingPlan.findOne({ key: key.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: `Plan with key "${key}" already exists` });
    }

    const plan = await PricingPlan.create({
      key: key.toLowerCase(),
      title, subtitle: subtitle || '', price, originalPrice: originalPrice || 0,
      planType: planType || 'one_time', features: features || [],
      displayOrder: displayOrder !== undefined ? displayOrder : 999,
      includedReports: includedReports || [], pageCount: pageCount || 0,
      kundliQuota: kundliQuota !== undefined ? kundliQuota : 0,
      vedicReportQuota: vedicReportQuota !== undefined ? vedicReportQuota : 0,
      isActive: isActive !== undefined ? isActive : true,
      isPopular: isPopular || false,
      createdBy: req.admin._id,
    });

    if (req.audit) await req.audit('pricing.create_plan', 'pricing_plan', plan._id, { key: plan.key });
    res.status(201).json({ success: true, message: 'Plan created', data: plan });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE PLAN
// ============================================================
const updatePlan = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID' });
    }
    const plan = await PricingPlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    const allowedFields = [
      'title', 'subtitle', 'price', 'originalPrice', 'planType',
      'features', 'displayOrder',
      'includedReports', 'pageCount', 'kundliQuota', 'vedicReportQuota',
      'isActive', 'isPopular',
    ];

    const changes = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        changes[field] = req.body[field];
        plan[field] = req.body[field];
      }
    }

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    plan.updatedBy = req.admin._id;
    await plan.save();

    if (req.audit) await req.audit('pricing.update_plan', 'pricing_plan', plan._id, { changedFields: Object.keys(changes) });
    res.json({ success: true, message: 'Plan updated', data: plan });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// TOGGLE ACTIVE
// ============================================================
const togglePlanActive = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID' });
    }
    const plan = await PricingPlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    plan.isActive = !plan.isActive;
    plan.updatedBy = req.admin._id;
    await plan.save();

    if (req.audit) await req.audit('pricing.toggle_plan', 'pricing_plan', plan._id, { isActive: plan.isActive });
    res.json({ success: true, message: `Plan ${plan.isActive ? 'activated' : 'deactivated'}`, data: { _id: plan._id, key: plan.key, isActive: plan.isActive } });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// REORDER PLANS
// ============================================================
const reorderPlans = async (req, res, next) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order) || order.length === 0) {
      return res.status(400).json({ success: false, message: 'order array required' });
    }

    let updated = 0;
    for (const item of order) {
      if (!mongoose.Types.ObjectId.isValid(item.id)) continue;
      if (typeof item.displayOrder !== 'number') continue;

      await PricingPlan.updateOne(
        { _id: item.id },
        { $set: { displayOrder: item.displayOrder, updatedBy: req.admin._id } }
      );
      updated++;
    }

    if (req.audit) await req.audit('pricing.reorder', 'pricing_plan', null, { updated });
    res.json({ success: true, message: `${updated} plans reordered` });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE PLAN (Soft Delete)
// ============================================================
const deletePlan = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID' });
    }
    const plan = await PricingPlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    const paidOrders = await Order.countDocuments({ planId: plan._id, paymentStatus: 'paid' });

    plan.isActive = false;
    plan.updatedBy = req.admin._id;
    await plan.save();

    if (req.audit) await req.audit('pricing.delete_plan', 'pricing_plan', plan._id, { key: plan.key, historicalPaidOrders: paidOrders });
    res.json({ success: true, message: 'Plan deactivated (soft delete). Historical orders preserved.', data: { _id: plan._id, key: plan.key, historicalPaidOrders: paidOrders } });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// LIST ORDERS — enriched with full user + plan data
// ============================================================
const listOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus, search = '', fromDate, toDate, planKey } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (planKey) filter['planSnapshot.key'] = planKey;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ orderNumber: regex }];
    }
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) filter.createdAt.$lte = new Date(toDate);
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email astroId currentPlan isVip')
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET SINGLE ORDER — full detail with populated plan
// ============================================================
const getOrderById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID' });
    }
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email astroId isVip currentPlan kundliQuota vedicReportQuota kundliUsed vedicReportsUsed createdAt')
      .populate('planId')
      .lean();
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE ORDER STATUS — with plan stats + user quotas
// ============================================================
const updateOrderStatus = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID' });
    }
    const { status, paymentStatus, notes, refundReason, refundAmount } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const previousStatus = { status: order.status, paymentStatus: order.paymentStatus };
    const wasNotPaid = order.paymentStatus !== 'paid';

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (notes !== undefined) order.notes = notes;

    const justMarkedPaid = paymentStatus === 'paid' && wasNotPaid;
    const justMarkedRefunded = paymentStatus === 'refunded' && order.paymentStatus !== 'refunded';

    if (paymentStatus === 'paid' && !order.paidAt) order.paidAt = new Date();
    if (paymentStatus === 'refunded') {
      order.refundedAt = new Date();
      order.refundAmount = refundAmount || order.amount;
      order.refundReason = refundReason || null;
    }

    await order.save();

    // ── Side effects on manually marking paid ──────────────
    if (justMarkedPaid) {
      try {
        const plan = await PricingPlan.findById(order.planId);
        if (plan) {
          await PricingPlan.updateOne(
            { _id: plan._id },
            { $inc: { totalPurchases: 1, totalRevenue: order.amount } }
          );

          await User.updateOne(
            { _id: order.userId },
            {
              $set: { currentPlan: plan.key, isVip: true },
              $inc: {
                kundliQuota: plan.kundliQuota || 0,
                vedicReportQuota: plan.vedicReportQuota || 0,
              },
            }
          );
        }
      } catch (sideErr) {
        console.error('[updateOrderStatus] side effects failed:', sideErr.message);
      }
    }

    // ── Side effects on manual refund ──────────────────────
    if (justMarkedRefunded) {
      try {
        const plan = await PricingPlan.findById(order.planId);
        if (plan) {
          await PricingPlan.updateOne(
            { _id: plan._id },
            { $inc: { totalPurchases: -1, totalRevenue: -order.amount } }
          );
        }
      } catch (sideErr) {
        console.error('[updateOrderStatus] refund side effects failed:', sideErr.message);
      }
    }

    if (req.audit) {
      await req.audit('pricing.update_order_status', 'order', order._id, {
        orderNumber: order.orderNumber,
        from: previousStatus,
        to: { status: order.status, paymentStatus: order.paymentStatus },
      });
    }

    res.json({
      success: true,
      message: 'Order status updated',
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET REVENUE DASHBOARD
// ============================================================
const getRevenueDashboard = async (req, res, next) => {
  try {
    const period = req.query.period || '30d';
    const periodMap = { '1d': 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180 };
    const days = periodMap[period] || 30;
    const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [totalRevenueResult, periodRevenueResult, totalPaidOrders, periodPaidOrders, pendingOrders, refundedOrders] = await Promise.all([
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: fromDate } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Order.countDocuments({ paymentStatus: 'paid' }),
      Order.countDocuments({ paymentStatus: 'paid', createdAt: { $gte: fromDate } }),
      Order.countDocuments({ paymentStatus: 'pending' }),
      Order.countDocuments({ paymentStatus: 'refunded' }),
    ]);

    const byPlan = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: '$planSnapshot.key', title: { $first: '$planSnapshot.title' }, revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
    ]);

    const dailyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: fromDate } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', revenue: 1, orders: 1, _id: 0 } },
    ]);

    const topCustomers = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: '$userId', totalSpend: { $sum: '$amount' }, orderCount: { $sum: 1 } } },
      { $sort: { totalSpend: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $project: { userId: '$_id', totalSpend: 1, orderCount: 1, name: { $arrayElemAt: ['$user.name', 0] }, email: { $arrayElemAt: ['$user.email', 0] }, _id: 0 } },
    ]);

    const totalRevenue = totalRevenueResult[0]?.total || 0;
    const periodRevenue = periodRevenueResult[0]?.total || 0;
    const avgOrderValue = totalPaidOrders > 0 ? Math.round(totalRevenue / totalPaidOrders) : 0;

    res.json({
      success: true,
      period: { days, label: period },
      data: {
        totals: { totalRevenue, totalPaidOrders, avgOrderValue, pendingOrders, refundedOrders },
        period: { revenue: periodRevenue, paidOrders: periodPaidOrders },
        byPlan,
        dailyRevenue,
        topCustomers,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listPlans,
  getPlanById,
  createPlan,
  updatePlan,
  togglePlanActive,
  reorderPlans,
  deletePlan,
  listOrders,
  getOrderById,
  updateOrderStatus,
  getRevenueDashboard,
};