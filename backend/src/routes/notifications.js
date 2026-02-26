const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('notifications');
  res.json({ success: true, notifications: user.notifications.sort((a, b) => b.createdAt - a.createdAt) });
});

router.put('/read', protect, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set: { 'notifications.$[].read': true } });
  res.json({ success: true });
});

router.delete('/:id', protect, async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { notifications: { _id: req.params.id } } });
  res.json({ success: true });
});

module.exports = router;
