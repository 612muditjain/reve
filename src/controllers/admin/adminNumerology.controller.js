const mongoose = require('mongoose');
const NumerologyTemplate = require('../../models/NumerologyTemplate.model');
const { clearCache } = require('../../services/numerologyTemplate.service');

// ============================================================================
// LIST TEMPLATES by type
// ============================================================================
const listTemplates = async (req, res, next) => {
  try {
    const { type } = req.params;
    const validTypes = [
      'number_planet', 'compatibility', 'missing_number',
      'lo_shu_plane', 'repetition', 'auspicious_day',
    ];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: `Invalid type. Valid: ${validTypes.join(', ')}` });
    }

    const { isActive, search = '' } = req.query;
    const filter = { type };
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ key: regex }, { label: regex }];
    }

    const records = await NumerologyTemplate.find(filter)
      .sort({ displayOrder: 1, key: 1 })
      .lean();

    res.json({ success: true, type, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// GET SINGLE TEMPLATE
// ============================================================================
const getTemplateById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    const record = await NumerologyTemplate.findById(req.params.id).lean();
    if (!record) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// CREATE TEMPLATE
// POST /api/v1/admin/numerology/:type
// ============================================================================
const createTemplate = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { key, label, content, isActive } = req.body;

    if (!key || !content) {
      return res.status(400).json({ success: false, message: 'key and content are required' });
    }

    const existing = await NumerologyTemplate.findOne({ type, key });
    if (existing) {
      return res.status(400).json({ success: false, message: `Template with key "${key}" already exists for type "${type}"` });
    }

    const record = await NumerologyTemplate.create({
      type,
      key,
      label: label || '',
      content,
      isActive: isActive !== undefined ? isActive : true,
      createdBy: req.admin._id,
    });

    clearCache(type);

    if (req.audit) {
      await req.audit('numerology.create_template', 'numerology_template', record._id, { type, key });
    }

    res.status(201).json({ success: true, message: 'Template created', data: record });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// UPDATE TEMPLATE
// ============================================================================
const updateTemplate = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const record = await NumerologyTemplate.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Template not found' });

    const { content, label, displayOrder, isActive } = req.body;

    if (content !== undefined) record.content = content;
    if (label !== undefined) record.label = label;
    if (displayOrder !== undefined) record.displayOrder = displayOrder;
    if (isActive !== undefined) record.isActive = isActive;

    record.updatedBy = req.admin._id;
    await record.save();

    clearCache(record.type);

    if (req.audit) {
      await req.audit('numerology.update_template', 'numerology_template', record._id, { type: record.type, key: record.key });
    }

    res.json({ success: true, message: 'Template updated', data: record });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// DELETE TEMPLATE
// DELETE /api/v1/admin/numerology/template/:id
// ============================================================================
const deleteTemplate = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const record = await NumerologyTemplate.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Template not found' });

    clearCache(record.type);

    if (req.audit) {
      await req.audit('numerology.delete_template', 'numerology_template', record._id, { type: record.type, key: record.key });
    }

    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// TOGGLE ACTIVE
// ============================================================================
const toggleTemplateActive = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    const record = await NumerologyTemplate.findById(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Template not found' });

    record.isActive = !record.isActive;
    record.updatedBy = req.admin._id;
    await record.save();

    clearCache(record.type);

    if (req.audit) {
      await req.audit('numerology.toggle_template', 'numerology_template', record._id, { type: record.type, key: record.key, isActive: record.isActive });
    }

    res.json({
      success: true,
      message: `Template ${record.isActive ? 'activated' : 'deactivated'}`,
      data: { _id: record._id, type: record.type, key: record.key, isActive: record.isActive },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// OVERVIEW & STATS
// ============================================================================
const getOverview = async (req, res, next) => {
  try {
    const [numberPlanets, compatibility, missingNumbers, planes, repetitions, auspiciousDays] = await Promise.all([
      NumerologyTemplate.find({ type: 'number_planet', isActive: true }).sort({ displayOrder: 1 }).lean(),
      NumerologyTemplate.find({ type: 'compatibility', isActive: true }).sort({ displayOrder: 1 }).lean(),
      NumerologyTemplate.find({ type: 'missing_number', isActive: true }).sort({ displayOrder: 1 }).lean(),
      NumerologyTemplate.find({ type: 'lo_shu_plane', isActive: true }).sort({ displayOrder: 1 }).lean(),
      NumerologyTemplate.find({ type: 'repetition', isActive: true }).sort({ displayOrder: 1 }).lean(),
      NumerologyTemplate.find({ type: 'auspicious_day', isActive: true }).sort({ displayOrder: 1 }).lean(),
    ]);

    res.json({
      success: true,
      data: {
        numberPlanets, compatibility, missingNumbers, planes, repetitions, auspiciousDays,
        counts: {
          numberPlanets: numberPlanets.length,
          compatibility: compatibility.length,
          missingNumbers: missingNumbers.length,
          planes: planes.length,
          repetitions: repetitions.length,
          auspiciousDays: auspiciousDays.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const [total, activeCount, byType] = await Promise.all([
      NumerologyTemplate.countDocuments({}),
      NumerologyTemplate.countDocuments({ isActive: true }),
      NumerologyTemplate.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 }, active: { $sum: { $cond: ['$isActive', 1, 0] } } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: { total, active: activeCount, inactive: total - activeCount, byType },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  toggleTemplateActive,
  getOverview,
  getStats,
};