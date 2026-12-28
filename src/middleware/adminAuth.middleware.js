const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin.model');
const AuditLog = require('../models/AuditLog.model');

const ADMIN_JWT_SECRET =
  process.env.ADMIN_JWT_SECRET || 'yumantra_admin_super_secret_2026';

/**
 * Protect admin routes — requires valid admin JWT.
 * Single-tier: every authenticated admin has full access.
 */
const protectAdmin = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, ADMIN_JWT_SECRET);

      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin not found' });
      }
      if (!admin.isActive) {
        return res
          .status(403)
          .json({ success: false, message: 'Admin account is deactivated' });
      }

      req.admin = admin;
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid admin token' });
    }
  }

  return res.status(401).json({ success: false, message: 'No admin token provided' });
};

/**
 * Audit log middleware — attaches req.audit() helper.
 * Usage in controller: req.audit('user.delete', 'user', userId, { ... })
 */
const auditLogger = (req, res, next) => {
  req.audit = async (
    action,
    resourceType,
    resourceId,
    changes,
    status = 'success',
    errorMessage = null
  ) => {
    try {
      await AuditLog.create({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action,
        resourceType,
        resourceId: resourceId ? String(resourceId) : undefined,
        changes,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent'],
        status,
        errorMessage,
      });
    } catch (err) {
      console.error('[AuditLog] Failed:', err.message);
    }
  };
  next();
};

module.exports = {
  protectAdmin,
  auditLogger,
};