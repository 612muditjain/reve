const jwt = require('jsonwebtoken');
const Admin = require('../../models/Admin.model');

const ADMIN_JWT_SECRET =
  process.env.ADMIN_JWT_SECRET || 'yumantra_admin_super_secret_2026';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

const generateAdminToken = (id) =>
  jwt.sign({ id, type: 'admin' }, ADMIN_JWT_SECRET, { expiresIn: '7d' });

/**
 * @desc Admin login
 * @route POST /api/v1/admin/auth/login
 */
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

    if (!admin) {
      // Don't reveal whether email exists
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    if (admin.isLocked()) {
      const minutesLeft = Math.ceil((admin.lockUntil - Date.now()) / 60000);
      return res.status(429).json({
        success: false,
        message: `Account locked due to too many failed attempts. Try again in ${minutesLeft} minutes.`,
      });
    }

    const isMatch = await admin.matchPassword(password);

    if (!isMatch) {
      admin.loginAttempts = (admin.loginAttempts || 0) + 1;
      if (admin.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        admin.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
        admin.loginAttempts = 0;
      }
      await admin.save();

      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Success — reset attempts, update login info
    admin.loginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLoginAt = new Date();
    admin.lastLoginIp = req.ip || req.connection?.remoteAddress;
    await admin.save();

    res.json({
      success: true,
      message: 'Admin login successful',
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        token: generateAdminToken(admin._id),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get current admin details
 * @route GET /api/v1/admin/auth/me
 */
const getAdminMe = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin._id).select('-password');
    res.json({ success: true, data: admin });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Change own password
 * @route POST /api/v1/admin/auth/change-password
 */
const changeAdminPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both passwords required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters',
      });
    }

    const admin = await Admin.findById(req.admin._id);
    if (!(await admin.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    admin.password = newPassword;
    await admin.save();

    if (req.audit) await req.audit('admin.change_password', 'admin', admin._id);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Create new admin
 * @route POST /api/v1/admin/auth/create
 */
const createAdmin = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email, password required' });
    }
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      });
    }

    const existing = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists',
      });
    }

    const admin = await Admin.create({
      name,
      email: email.toLowerCase().trim(),
      password,
    });

    if (req.audit) {
      await req.audit('admin.create', 'admin', admin._id, { email: admin.email });
    }

    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc List all admins
 * @route GET /api/v1/admin/auth/list
 */
const listAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: admins.length, data: admins });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Update admin (name, isActive only)
 * @route PUT /api/v1/admin/auth/:id
 */
const updateAdmin = async (req, res, next) => {
  try {
    const { name, isActive } = req.body;
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });

    if (name !== undefined) admin.name = name;
    if (isActive !== undefined) admin.isActive = isActive;

    await admin.save();

    if (req.audit) {
      await req.audit('admin.update', 'admin', admin._id, { name, isActive });
    }

    res.json({
      success: true,
      message: 'Admin updated',
      data: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        isActive: admin.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Delete admin (cannot delete self)
 * @route DELETE /api/v1/admin/auth/:id
 */
const deleteAdmin = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.admin._id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });

    if (req.audit) {
      await req.audit('admin.delete', 'admin', admin._id, { email: admin.email });
    }

    res.json({ success: true, message: 'Admin deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  adminLogin,
  getAdminMe,
  changeAdminPassword,
  createAdmin,
  listAdmins,
  updateAdmin,
  deleteAdmin,
};