const express = require('express');
const router = express.Router();
const fs = require('fs');
const mongoose = require('mongoose');
const path = require('path');
const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS & VALIDATION
// ═══════════════════════════════════════════════════════════════════════════

const VALID_ROLES = ['student', 'admin'];
const VALID_STATUS = ['pending', 'approved', 'rejected'];
const QUESTION_MODERATION_STATUSES = ['active', 'resolved', 'deleted'];
const VALID_RESOURCE_TYPES = ['lecture_note', 'past_paper', 'slide', 'assignment', 'solution', 'other'];
const MIN_PRICE = 0;
const MAX_PRICE = 10000;

// ═══════════════════════════════════════════════════════════════════════════
// MIDDLEWARE - All routes require admin access
// ═══════════════════════════════════════════════════════════════════════════

router.use(protect, admin);

// ═══════════════════════════════════════════════════════════════════════════
// VALIDATION HELPER
// ═══════════════════════════════════════════════════════════════════════════

function validateResourceUpdate(data) {
  const errors = [];

  if (data.title !== undefined) {
    if (!data.title || data.title.trim().length < 10) {
      errors.push('Title must be at least 10 characters');
    }
    if (data.title && data.title.length > 200) {
      errors.push('Title must not exceed 200 characters');
    }
  }

  if (data.description !== undefined && data.description.length > 1000) {
    errors.push('Description must not exceed 1000 characters');
  }

  if (data.module !== undefined) {
    const modulePattern = /^[A-Z]{2}\d{4}$/;
    if (!modulePattern.test(data.module.toUpperCase())) {
      errors.push('Module code must be 2 uppercase letters followed by 4 digits (e.g., CS3012)');
    }
  }

  if (data.type !== undefined && !VALID_RESOURCE_TYPES.includes(data.type)) {
    errors.push(`Type must be one of: ${VALID_RESOURCE_TYPES.join(', ')}`);
  }

  if (data.status !== undefined && !VALID_STATUS.includes(data.status)) {
    errors.push(`Status must be one of: ${VALID_STATUS.join(', ')}`);
  }

  if (data.year !== undefined) {
    const year = Number(data.year);
    if (isNaN(year) || year < 1 || year > 5) {
      errors.push('Year must be between 1 and 5');
    }
  }

  if (data.semester !== undefined) {
    const semester = Number(data.semester);
    if (isNaN(semester) || (semester !== 1 && semester !== 2)) {
      errors.push('Semester must be 1 or 2');
    }
  }

  if (data.isPremium === true || data.isPremium === 'true') {
    const price = Number(data.price);
    if (isNaN(price) || price < MIN_PRICE) {
      errors.push(`Price must be at least ${MIN_PRICE} LKR`);
    }
    if (price > MAX_PRICE) {
      errors.push(`Price must not exceed ${MAX_PRICE} LKR`);
    }
  }

  return errors;
}

// ═══════════════════════════════════════════════════════════════════════════
// USERS MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with pagination and filtering
 * @access  Admin
 */
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};

    if (role) {
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: `Role must be one of: ${VALID_ROLES.join(', ')}.`
        });
      }
      filter.role = role;
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    console.log(`✅ Found ${users.length} users (total: ${total})`);

    res.json({
      success: true,
      users,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('❌ Error fetching users:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/users/:id/toggle
 * @desc    Toggle user active status
 * @access  Admin
 */
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (target._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot disable your own account.'
      });
    }

    if (target.role === 'admin' && target.isActive) {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot disable the last active admin account.'
        });
      }
    }

    target.isActive = !target.isActive;
    await target.save();

    console.log(`✅ User ${target._id} toggled to: ${target.isActive ? 'active' : 'inactive'}`);

    res.json({ success: true, user: target });
  } catch (err) {
    console.error('❌ Error toggling user:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/users/:id/role
 * @desc    Change user role
 * @access  Admin
 */
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Role must be one of: ${VALID_ROLES.join(', ')}.`
      });
    }

    const target = await User.findById(req.params.id);

    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (target._id.toString() === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote your own admin account.'
      });
    }

    if (target.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot demote the last admin account.'
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    console.log(`✅ User ${user._id} role changed to: ${role}`);

    res.json({ success: true, user });
  } catch (err) {
    console.error('❌ Error changing user role:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// RESOURCES MANAGEMENT - READ
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/admin/resources
 * @desc    Get ALL resources (approved, pending, rejected) with pagination
 * @access  Admin
 */
router.get('/resources', async (req, res) => {
  try {
    const { page = 1, limit = 50, type, faculty, search, status } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { module: new RegExp(search, 'i') }
      ];
    }

    const total = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();

    console.log(`✅ Found ${resources.length} resources (total: ${total})`);

    res.json({
      success: true,
      resources,
      total,
      pages: Math.ceil(total / limit),
      count: resources.length
    });
  } catch (err) {
    console.error('❌ Error fetching all resources:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/admin/resources/all (alias)
 * @desc    Alias for GET /api/admin/resources
 * @access  Admin
 */
router.get('/resources/all', async (req, res) => {
  try {
    const { page = 1, limit = 15, type, faculty, search } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { module: new RegExp(search, 'i') }
      ];
    }

    const total = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();

    console.log(`✅ Found ${resources.length} resources (all)`);

    res.json({
      success: true,
      resources,
      total,
      pages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('❌ Error fetching all resources:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/admin/resources/pending
 * @desc    Get pending resources only
 * @access  Admin
 */
router.get('/resources/pending', async (req, res) => {
  try {
    const resources = await Resource.find({ status: 'pending' })
      .populate('uploader', 'name email faculty')
      .sort({ createdAt: -1 })
      .lean();

    console.log(`✅ Found ${resources.length} pending resources`);

    res.json({
      success: true,
      resources,
      count: resources.length
    });
  } catch (err) {
    console.error('❌ Error fetching pending resources:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// RESOURCES MANAGEMENT - WRITE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   PUT /api/admin/resources/:id
 * @desc    Update resource details (full edit)
 * @access  Admin
 */
router.put('/resources/:id', async (req, res) => {
  try {
    const errors = validateResourceUpdate(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors
      });
    }

    const allowed = [
      'title', 'description', 'type', 'faculty', 'year',
      'semester', 'module', 'moduleTags', 'isPremium', 'price', 'status'
    ];

    const updates = {};
    allowed.forEach(k => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });

    if (updates.title) updates.title = updates.title.trim();
    if (updates.description) updates.description = updates.description.trim();
    if (updates.module) updates.module = updates.module.trim().toUpperCase();
    if (updates.year) updates.year = Number(updates.year);
    if (updates.semester) updates.semester = Number(updates.semester);

    const premium = updates.isPremium === true || updates.isPremium === 'true';
    updates.isPremium = premium;
    updates.price = premium ? Number(updates.price) : 0;

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('uploader', 'name email');

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    if (resource.calculateTrustScore) {
      resource.calculateTrustScore();
      await resource.save();
    }

    console.log(`✅ Resource ${resource._id} updated`);

    res.json({ success: true, resource });
  } catch (err) {
    console.error('❌ Error updating resource:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/resources/:id/status
 * @desc    Update resource status (approve/reject)
 * @access  Admin
 */
router.put('/resources/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !VALID_STATUS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUS.join(', ')}.`
      });
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    // Send notification to uploader
    try {
      if (status === 'approved') {
        await sendNotification(
          resource.uploader,
          `✅ Your resource "${resource.title}" has been approved and is now live.`,
          'resource_approved',
          `/resources/${resource._id}`
        );
      } else if (status === 'rejected') {
        await sendNotification(
          resource.uploader,
          `❌ Your resource "${resource.title}" was rejected. Please review and re-upload if needed.`,
          'resource_rejected',
          '/upload'
        );
      }
    } catch (notifErr) {
      console.warn('⚠️ Notification failed:', notifErr);
    }

    console.log(`✅ Resource ${resource._id} status changed to: ${status}`);

    res.json({ success: true, resource });
  } catch (err) {
    console.error('❌ Error updating resource status:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/resources/:id/verify
 * @desc    Mark resource as verified
 * @access  Admin
 */
router.put('/resources/:id/verify', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    if (resource.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Only approved resources can be verified.'
      });
    }

    if (resource.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Resource is already verified.'
      });
    }

    resource.isVerified = true;
    resource.verifiedBy = req.user._id;

    if (resource.calculateTrustScore) {
      resource.calculateTrustScore();
    }

    await resource.save();

    // Send notification
    try {
      await sendNotification(
        resource.uploader,
        `⭐ Your resource "${resource.title}" has been verified by an admin. Trust score boosted!`,
        'resource_verified',
        `/resources/${resource._id}`
      );
    } catch (notifErr) {
      console.warn('⚠️ Notification failed:', notifErr);
    }

    console.log(`✅ Resource ${resource._id} verified`);

    res.json({ success: true, resource });
  } catch (err) {
    console.error('❌ Error verifying resource:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/resources/:id/premium
 * @desc    Toggle premium status and set price
 * @access  Admin
 */
router.put('/resources/:id/premium', async (req, res) => {
  try {
    const { isPremium, price } = req.body;
    const premium = isPremium === true || isPremium === 'true';

    if (premium) {
      const p = Number(price);
      if (!price && price !== 0) {
        return res.status(400).json({
          success: false,
          message: 'Price is required for premium resources.'
        });
      }
      if (isNaN(p) || p < MIN_PRICE) {
        return res.status(400).json({
          success: false,
          message: `Price must be at least LKR ${MIN_PRICE}.`
        });
      }
      if (p > MAX_PRICE) {
        return res.status(400).json({
          success: false,
          message: `Price cannot exceed LKR ${MAX_PRICE}.`
        });
      }
      if (!Number.isInteger(p)) {
        return res.status(400).json({
          success: false,
          message: 'Price must be a whole number.'
        });
      }
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { isPremium: premium, price: premium ? Number(price) : 0 },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    console.log(`✅ Resource ${resource._id} premium status: ${premium}`);

    res.json({ success: true, resource });
  } catch (err) {
    console.error('❌ Error updating premium status:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   DELETE /api/admin/resources/:id
 * @desc    Delete resource permanently
 * @access  Admin
 */
router.delete('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found.' });
    }

    // Delete file from filesystem
    if (resource.fileUrl) {
      const rel = resource.fileUrl.startsWith('/') ? resource.fileUrl.slice(1) : resource.fileUrl;
      const abs = path.join(__dirname, '../../', rel);
      if (fs.existsSync(abs)) {
        try {
          fs.unlinkSync(abs);
          console.log(`🗑️ Deleted file: ${abs}`);
        } catch (fileErr) {
          console.warn('⚠️ Failed to delete file:', fileErr);
        }
      }
    }

    await Resource.findByIdAndDelete(req.params.id);

    console.log(`✅ Resource ${req.params.id} deleted`);

    res.json({ success: true, message: 'Resource deleted successfully.' });
  } catch (err) {
    console.error('❌ Error deleting resource:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// QUESTIONS MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/admin/questions/reported
 * @desc    Get all reported questions
 * @access  Admin
 */
router.get('/questions/reported', async (req, res) => {
  try {
    const questions = await Question.find({
      $or: [
        { 'reports.0': { $exists: true } },
        { status: 'reported' },
      ],
    })
      .populate('author', 'name email')
      .populate('reports.user', 'name email')
      .populate('moderation.moderatedBy', 'name email')
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    console.log(`✅ Found ${questions.length} reported questions`);

    res.json({
      success: true,
      questions,
      count: questions.length
    });
  } catch (err) {
    console.error('❌ Error fetching reported questions:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   PUT /api/admin/questions/:id/status
 * @desc    Moderate question (active/resolved/deleted)
 * @access  Admin
 */
router.put('/questions/:id/status', async (req, res) => {
  try {
    const { status, moderationReason = '' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid question ID' });
    }

    if (!QUESTION_MODERATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${QUESTION_MODERATION_STATUSES.join(', ')}`,
      });
    }

    const cleanModerationReason = String(moderationReason || '').trim();

    if (cleanModerationReason.length > 300) {
      return res.status(400).json({
        success: false,
        message: 'Moderation reason must be 300 characters or less',
      });
    }

    if (status !== 'active' && !cleanModerationReason) {
      return res.status(400).json({
        success: false,
        message: 'Moderation reason is required for resolve or delete actions',
      });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    question.status = status;
    question.moderation = {
      moderatedBy: req.user._id,
      moderationReason: cleanModerationReason || (status === 'active' ? 'Report dismissed by admin' : ''),
      moderatedAt: new Date(),
    };

    await question.save();

    console.log(`✅ Question ${question._id} moderated: ${status}`);

    res.json({ success: true, question });
  } catch (err) {
    console.error('❌ Error moderating question:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;