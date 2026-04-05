const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User     = require('../models/User');
const mongoose = require('mongoose');

const QUESTION_MODERATION_STATUSES = ['active', 'resolved', 'deleted'];

// ─── User Management ───────────────────────────────────────────────────────

// @desc    Get all users (paginated, optional role filter)
// @route   GET /api/admin/users
// @access  Admin
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role } = req.query;

    const filter = {};
    if (role) filter.role = role;

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Toggle a user's active / disabled status
// @route   PUT /api/admin/users/:id/toggle
// @access  Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Change a user's role (student ↔ admin)
// @route   PUT /api/admin/users/:id/role
// @access  Admin
exports.changeUserRole = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Resource Moderation ───────────────────────────────────────────────────

// @desc    Get all resources pending admin review
// @route   GET /api/admin/resources/pending
// @access  Admin
exports.getPendingResources = async (req, res) => {
  try {
    const resources = await Resource.find({ status: 'pending' })
      .populate('uploader', 'name email faculty')
      .sort({ createdAt: -1 });

    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Approve or reject a resource
// @route   PUT /api/admin/resources/:id/status
// @access  Admin
exports.updateResourceStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Mark a resource as academically verified
// @route   PUT /api/admin/resources/:id/verify
// @access  Admin
exports.verifyResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { isVerified: true, verifiedBy: req.user._id },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    resource.calculateTrustScore();
    await resource.save();

    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Toggle premium status and set price
// @route   PUT /api/admin/resources/:id/premium
// @access  Admin
exports.togglePremium = async (req, res) => {
  try {
    const { isPremium, price } = req.body;
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { isPremium, price: isPremium ? Number(price) : 0 },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Permanently delete a resource
// @route   DELETE /api/admin/resources/:id
// @access  Admin
exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.json({ success: true, message: 'Resource deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Question Moderation ───────────────────────────────────────────────────

// @desc    Get all questions that have been reported by users
// @route   GET /api/admin/questions/reported
// @access  Admin
exports.getReportedQuestions = async (req, res) => {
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
      .sort({ updatedAt: -1, createdAt: -1 });

    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update a question's moderation status
// @route   PUT /api/admin/questions/:id/status
// @access  Admin
exports.moderateQuestion = async (req, res) => {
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
      moderationReason: cleanModerationReason || 'Report dismissed by admin',
      moderatedAt: new Date(),
    };

    await question.save();

    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
