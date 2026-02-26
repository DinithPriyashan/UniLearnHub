const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect, admin } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, admin);

// Get all users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};
    if (role) filter.role = role;
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 })
      .limit(Number(limit)).skip((Number(page) - 1) * Number(limit));
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle user active status
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Change user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get pending resources
router.get('/resources/pending', async (req, res) => {
  try {
    const resources = await Resource.find({ status: 'pending' }).populate('uploader', 'name email faculty').sort({ createdAt: -1 });
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Approve/reject resource
router.put('/resources/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const resource = await Resource.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Verify resource
router.put('/resources/:id/verify', async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id,
      { isVerified: true, verifiedBy: req.user._id }, { new: true });
    resource.calculateTrustScore();
    await resource.save();
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle premium
router.put('/resources/:id/premium', async (req, res) => {
  try {
    const { isPremium, price } = req.body;
    const resource = await Resource.findByIdAndUpdate(req.params.id,
      { isPremium, price: isPremium ? Number(price) : 0 }, { new: true });
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete resource
router.delete('/resources/:id', async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get reported questions
router.get('/questions/reported', async (req, res) => {
  try {
    const questions = await Question.find({ 'reports.0': { $exists: true } }).populate('author', 'name email');
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Moderate question
router.put('/questions/:id/status', async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
