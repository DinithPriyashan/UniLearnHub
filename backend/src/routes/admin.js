const express  = require('express');
const router   = express.Router();
const fs       = require('fs');
const mongoose = require('mongoose');
const path     = require('path');
const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User     = require('../models/User');
const { protect, admin }       = require('../middleware/auth');
const { sendNotification }     = require('../utils/notificationHelper');

router.use(protect, admin);

const QUESTION_MODERATION_STATUSES = ['active', 'resolved', 'deleted'];

// ─── Users ────────────────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};
    if (role) {
      if (!VALID_ROLES.includes(role))
        return res.status(400).json({ success: false, message: `Role must be one of: ${VALID_ROLES.join(', ')}.` });
      filter.role = role;
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
      .limit(Number(limit)).skip((Number(page) - 1) * Number(limit));
    res.json({ success: true, users, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id/toggle', async (req, res) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });
    if (target._id.toString() === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'You cannot disable your own account.' });
    if (target.role === 'admin' && target.isActive) {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1)
        return res.status(400).json({ success: false, message: 'Cannot disable the last active admin account.' });
    }
    target.isActive = !target.isActive;
    await target.save();
    res.json({ success: true, user: target });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !VALID_ROLES.includes(role))
      return res.status(400).json({ success: false, message: `Role must be one of: ${VALID_ROLES.join(', ')}.` });
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });
    if (target._id.toString() === req.user._id.toString() && role !== 'admin')
      return res.status(400).json({ success: false, message: 'You cannot demote your own admin account.' });
    if (target.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1)
        return res.status(400).json({ success: false, message: 'Cannot demote the last admin account.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Resources — read ─────────────────────────────────────────────────────────
router.get('/resources/all', async (req, res) => {
  try {
    const { page = 1, limit = 15, type, faculty, search } = req.query;
    const filter = {};
    if (type)    filter.type    = type;
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (search)  filter.$or = [{ title: new RegExp(search,'i') }, { module: new RegExp(search,'i') }];
    const total     = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter).populate('uploader','name email')
      .sort({ createdAt: -1 }).limit(Number(limit)).skip((Number(page)-1)*Number(limit));
    res.json({ success: true, resources, total, pages: Math.ceil(total/limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/resources/pending', async (req, res) => {
  try {
    const resources = await Resource.find({ status: 'pending' })
      .populate('uploader','name email faculty').sort({ createdAt: -1 });
    res.json({ success: true, resources });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ─── Resources — write (with notifications) ───────────────────────────────────

router.put('/resources/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !VALID_STATUS.includes(status))
      return res.status(400).json({ success: false, message: `Status must be one of: ${VALID_STATUS.join(', ')}.` });

    const resource = await Resource.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

    // Notify the uploader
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

    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id/verify', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    if (resource.status !== 'approved')
      return res.status(400).json({ success: false, message: 'Only approved resources can be verified.' });
    if (resource.isVerified)
      return res.status(400).json({ success: false, message: 'Resource is already verified.' });

    resource.isVerified = true;
    resource.verifiedBy = req.user._id;
    resource.calculateTrustScore();
    await resource.save();

    // Notify the uploader
    await sendNotification(
      resource.uploader,
      `⭐ Your resource "${resource.title}" has been verified by an admin. Trust score boosted!`,
      'resource_verified',
      `/resources/${resource._id}`
    );

    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id/premium', async (req, res) => {
  try {
    const { isPremium, price } = req.body;
    const premium = isPremium === true || isPremium === 'true';
    if (premium) {
      const p = Number(price);
      if (!price && price !== 0)   return res.status(400).json({ success: false, message: 'Price is required for premium resources.' });
      if (isNaN(p) || p < MIN_PRICE) return res.status(400).json({ success: false, message: `Price must be at least LKR ${MIN_PRICE}.` });
      if (p > MAX_PRICE)           return res.status(400).json({ success: false, message: `Price cannot exceed LKR ${MAX_PRICE}.` });
      if (!Number.isInteger(p))    return res.status(400).json({ success: false, message: 'Price must be a whole number.' });
    }
    const resource = await Resource.findByIdAndUpdate(
      req.params.id, { isPremium: premium, price: premium ? Number(price) : 0 }, { new: true }
    );
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id', async (req, res) => {
  try {
    const errors = validateResourceUpdate(req.body);
    if (errors.length > 0)
      return res.status(400).json({ success: false, message: errors[0], errors });

    const allowed = ['title','description','type','faculty','year','semester','module','moduleTags','isPremium','price','status'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    if (updates.title)       updates.title       = updates.title.trim();
    if (updates.description) updates.description = updates.description.trim();
    if (updates.module)      updates.module      = updates.module.trim().toUpperCase();
    if (updates.year)        updates.year        = Number(updates.year);
    if (updates.semester)    updates.semester    = Number(updates.semester);
    const premium   = updates.isPremium === true || updates.isPremium === 'true';
    updates.isPremium = premium;
    updates.price     = premium ? Number(updates.price) : 0;

    const resource = await Resource.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('uploader','name email');
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    resource.calculateTrustScore();
    await resource.save();
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/resources/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    if (resource.fileUrl) {
      const rel = resource.fileUrl.startsWith('/') ? resource.fileUrl.slice(1) : resource.fileUrl;
      const abs = path.join(__dirname, '../../', rel);
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
    }
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted successfully.' });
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
