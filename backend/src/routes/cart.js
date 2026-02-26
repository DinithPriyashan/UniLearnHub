const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// Get cart (stored on client, we just validate items)
router.post('/validate', protect, async (req, res) => {
  try {
    const { resourceIds } = req.body;
    const resources = await Resource.find({ _id: { $in: resourceIds }, isPremium: true, status: 'approved' });
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Checkout (simulated payment)
router.post('/checkout', protect, async (req, res) => {
  try {
    const { resourceIds, paymentMethod, cardNumber, cardName, expiry, cvv } = req.body;

    // Validate card (simulated)
    if (paymentMethod === 'card') {
      if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16)
        return res.status(400).json({ success: false, message: 'Invalid card number' });
      if (!cvv || cvv.length < 3)
        return res.status(400).json({ success: false, message: 'Invalid CVV' });
    }

    const resources = await Resource.find({ _id: { $in: resourceIds }, isPremium: true });
    const user = await User.findById(req.user._id);
    const transactions = [];

    for (const resource of resources) {
      // Skip already purchased
      if (user.purchasedResources.map(r => r.toString()).includes(resource._id.toString())) continue;
      const tx = await Transaction.create({
        user: req.user._id, resource: resource._id,
        amount: resource.price, paymentMethod,
        cardLast4: cardNumber ? cardNumber.replace(/\s/g, '').slice(-4) : null,
      });
      user.purchasedResources.push(resource._id);
      transactions.push(tx);
    }
    await user.save();
    res.json({ success: true, transactions, message: 'Payment successful!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Purchase history
router.get('/history', protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('resource', 'title type module fileUrl fileName')
      .sort({ createdAt: -1 });
    res.json({ success: true, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
