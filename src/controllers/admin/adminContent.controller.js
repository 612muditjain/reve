const mongoose = require('mongoose');
const ContentBlock = require('../../models/ContentBlock.model');
const contentSchemas = require('../../utils/contentSchemas');

// ============================================================
// GET SCHEMA (New)
// GET /api/v1/admin/content/schema/:category
// ============================================================
const getContentSchema = async (req, res, next) => {
  try {
    const { category } = req.params;
    
    // Return specific category schema, or all if requested
    const schema = category === 'all' 
      ? contentSchemas 
      : (contentSchemas[category] || contentSchemas.general);

    res.json({ success: true, data: schema });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// LIST CONTENT
// GET /api/v1/admin/content
// ============================================================
const listContent = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 30,
      category,
      subCategory,
      label,
      search = '',
      isActive,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 30));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (category) filter.category = category;
    if (subCategory) filter.subCategory = subCategory;
    if (label) filter.label = new RegExp(`^${label}$`, 'i');
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ key: regex }, { label: regex }];
    }

    const [blocks, total] = await Promise.all([
      ContentBlock.find(filter)
        .sort({ category: 1, label: 1, subCategory: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ContentBlock.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      filters: { category, subCategory, label, search, isActive },
      count: blocks.length,
      data: blocks,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET SINGLE CONTENT
// ============================================================
const getContentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid content ID' });
    }
    const block = await ContentBlock.findById(id).lean();
    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });
    res.json({ success: true, data: block });
  } catch (error) {
    next(error);
  }
};

const getContentByKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const block = await ContentBlock.findOne({ key }).lean();
    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });
    res.json({ success: true, data: block });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// CREATE CONTENT
// ============================================================
const createContent = async (req, res, next) => {
  try {
    const { key, category, subCategory, label, content, isActive } = req.body;

    if (!key || !category || !content) {
      return res.status(400).json({
        success: false,
        message: 'Required: key, category, content',
      });
    }

    const existing = await ContentBlock.findOne({ key });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Content with key "${key}" already exists. Use PUT to update.`,
      });
    }

    const block = await ContentBlock.create({
      key,
      category,
      subCategory,
      label,
      content,
      isActive: isActive !== undefined ? isActive : true,
      createdBy: req.admin._id,
    });

    if (req.audit) {
      await req.audit('content.create', 'content_block', block._id, { key, category });
    }

    res.status(201).json({
      success: true,
      message: 'Content created',
      data: block,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// UPDATE CONTENT
// ============================================================
const updateContent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid content ID' });
    }

    const block = await ContentBlock.findById(id);
    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });

    const { content, label, subCategory, isActive, changeNote } = req.body;

    // Save previous content into history (max 5 entries)
    if (content !== undefined) {
      block.history.unshift({
        changedAt: new Date(),
        changedBy: req.admin._id,
        previousContent: block.content,
        note: changeNote || null,
      });
      if (block.history.length > 5) block.history = block.history.slice(0, 5);
      block.content = content;
      block.version = (block.version || 1) + 1;
    }

    if (label !== undefined) block.label = label;
    if (subCategory !== undefined) block.subCategory = subCategory;
    if (isActive !== undefined) block.isActive = isActive;

    block.updatedBy = req.admin._id;
    await block.save();

    if (req.audit) {
      await req.audit('content.update', 'content_block', block._id, {
        key: block.key,
        newVersion: block.version,
      });
    }

    res.json({
      success: true,
      message: 'Content updated',
      data: block,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// TOGGLE ACTIVE
// ============================================================
const toggleContentActive = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid content ID' });
    }

    const block = await ContentBlock.findById(id);
    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });

    block.isActive = !block.isActive;
    block.updatedBy = req.admin._id;
    await block.save();

    if (req.audit) {
      await req.audit('content.toggle_active', 'content_block', block._id, {
        key: block.key,
        isActive: block.isActive,
      });
    }

    res.json({
      success: true,
      message: `Content ${block.isActive ? 'activated' : 'deactivated'}`,
      data: { _id: block._id, key: block.key, isActive: block.isActive },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET HISTORY
// ============================================================
const getContentHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid content ID' });
    }

    const block = await ContentBlock.findById(id)
      .select('key label version history')
      .populate('history.changedBy', 'name email')
      .lean();

    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });

    res.json({ success: true, data: block });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE CONTENT
// ============================================================
const deleteContent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid content ID' });
    }

    const block = await ContentBlock.findByIdAndDelete(id);
    if (!block) return res.status(404).json({ success: false, message: 'Content not found' });

    if (req.audit) {
      await req.audit('content.delete', 'content_block', id, {
        key: block.key,
        category: block.category,
      });
    }

    res.json({ success: true, message: 'Content deleted', data: { key: block.key } });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// BULK UPDATE
// ============================================================
const bulkUpdateContent = async (req, res, next) => {
  try {
    const { updates } = req.body;
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ success: false, message: 'updates array required' });
    }

    let succeeded = 0;
    let failed = 0;
    const results = [];

    for (const u of updates) {
      if (!u.id || !mongoose.Types.ObjectId.isValid(u.id)) {
        failed++;
        results.push({ id: u.id, status: 'failed', reason: 'invalid id' });
        continue;
      }
      try {
        const setFields = {};
        if (u.isActive !== undefined) setFields.isActive = u.isActive;
        if (u.label !== undefined) setFields.label = u.label;
        if (u.subCategory !== undefined) setFields.subCategory = u.subCategory;

        if (Object.keys(setFields).length === 0) {
          failed++;
          results.push({ id: u.id, status: 'failed', reason: 'no fields' });
          continue;
        }

        setFields.updatedBy = req.admin._id;

        await ContentBlock.findByIdAndUpdate(u.id, { $set: setFields });
        succeeded++;
        results.push({ id: u.id, status: 'success' });
      } catch (err) {
        failed++;
        results.push({ id: u.id, status: 'failed', reason: err.message });
      }
    }

    if (req.audit) {
      await req.audit('content.bulk_update', 'content_block', null, {
        total: updates.length,
        succeeded,
        failed,
      });
    }

    res.json({
      success: true,
      message: `${succeeded} updated, ${failed} failed`,
      data: { succeeded, failed, results },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// STATS
// ============================================================
const getContentStats = async (req, res, next) => {
  try {
    const [total, byCategory, activeCount, inactiveCount] = await Promise.all([
      ContentBlock.countDocuments({}),
      ContentBlock.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ContentBlock.countDocuments({ isActive: true }),
      ContentBlock.countDocuments({ isActive: false }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        active: activeCount,
        inactive: inactiveCount,
        byCategory,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContentSchema, // <-- Exported
  listContent,
  getContentById,
  getContentByKey,
  createContent,
  updateContent,
  toggleContentActive,
  getContentHistory,
  deleteContent,
  bulkUpdateContent,
  getContentStats,
};