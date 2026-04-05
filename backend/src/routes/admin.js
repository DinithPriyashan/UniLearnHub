const express  = require('express');
const router   = express.Router();
const fs       = require('fs');
const mongoose = require('mongoose');
const path     = require('path');
const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User     = require('../models/User');
const { protect, admin } = require('../middleware/auth');

router.use(protect, admin);

const QUESTION_MODERATION_STATUSES = ['active', 'resolved', 'deleted'];

// ─── Users ────────────────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};
    if (role) filter.role = role;
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
      .limit(Number(limit)).skip((Number(page) - 1) * Number(limit));
    res.json({ success: true, users, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Resources — read ─────────────────────────────────────────────────────────

// All resources (admin manage tab)
router.get('/resources/all', async (req, res) => {
  try {
    const { page = 1, limit = 15, type, faculty, search } = req.query;
    const filter = {};
    if (type)    filter.type    = type;
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (search)  filter.$or = [{ title: new RegExp(search, 'i') }, { module: new RegExp(search, 'i') }];
    const total     = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter).populate('uploader', 'name email')
      .sort({ createdAt: -1 }).limit(Number(limit)).skip((Number(page) - 1) * Number(limit));
    res.json({ success: true, resources, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Pending resources
router.get('/resources/pending', async (req, res) => {
  try {
    const resources = await Resource.find({ status: 'pending' })
      .populate('uploader', 'name email faculty').sort({ createdAt: -1 });
    res.json({ success: true, resources });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Resources — write ────────────────────────────────────────────────────────

router.put('/resources/:id/status', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id/verify', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id, { isVerified: true, verifiedBy: req.user._id }, { new: true }
    );
    if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
    resource.calculateTrustScore();
    await resource.save();
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id/premium', async (req, res) => {
  try {
    const { isPremium, price } = req.body;
    const resource = await Resource.findByIdAndUpdate(
      req.params.id, { isPremium, price: isPremium ? Number(price) : 0 }, { new: true }
    );
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// UPDATE resource (admin only)
router.put('/resources/:id', async (req, res) => {
  try {
    const allowed = ['title','description','type','faculty','year','semester','module','moduleTags','isPremium','price','status'];
    const updates = {};
    allowed.forEach(key => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });
    if (updates.year)     updates.year     = Number(updates.year);
    if (updates.semester) updates.semester = Number(updates.semester);
    if (updates.price)    updates.price    = Number(updates.price);
    if (!updates.isPremium) updates.price  = 0;

    const resource = await Resource.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('uploader', 'name email');
    if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
    resource.calculateTrustScore();
    await resource.save();
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE resource (removes file from disk too)
router.delete('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
    if (resource.fileUrl) {
      const rel = resource.fileUrl.startsWith('/') ? resource.fileUrl.slice(1) : resource.fileUrl;
      const abs = path.join(__dirname, '../../', rel);
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
    }
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Questions ────────────────────────────────────────────────────────────────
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
      .sort({ updatedAt: -1, createdAt: -1 });
    res.json({ success: true, questions });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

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
      moderationReason: cleanModerationReason,
      moderatedAt: new Date(),
    };

    if (status === 'active') {
      question.moderation.moderationReason = cleanModerationReason || 'Report dismissed by admin';
    }

    await question.save();

    res.json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
