const express     = require('express');
const router      = express.Router();
const Resource    = require('../models/Resource');
const User        = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect }          = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// POST /api/cart/validate
router.post('/validate', protect, async (req, res) => {
  try {
    const { resourceIds } = req.body;
    if (!Array.isArray(resourceIds) || resourceIds.length === 0)
      return res.status(400).json({ success: false, message: 'No resource IDs provided.' });
    const resources = await Resource.find({ _id: { $in: resourceIds }, isPremium: true, status: 'approved' });
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/cart/checkout
router.post('/checkout', protect, async (req, res) => {
  try {
    const { resourceIds, paymentMethod, cardNumber, cardName, expiry, cvv } = req.body;

    if (!Array.isArray(resourceIds) || resourceIds.length === 0)
      return res.status(400).json({ success: false, message: 'Cart is empty.' });

    // Simulated card validation
    if (paymentMethod === 'card') {
      if (!cardNumber || cardNumber.replace(/\s/g, '').length !== 16)
        return res.status(400).json({ success: false, message: 'Invalid card number. Must be 16 digits.' });
      if (!cardName || cardName.trim().length < 2)
        return res.status(400).json({ success: false, message: 'Cardholder name is required.' });
      if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry))
        return res.status(400).json({ success: false, message: 'Expiry must be in MM/YY format.' });
      if (!cvv || cvv.length < 3)
        return res.status(400).json({ success: false, message: 'Invalid CVV.' });
    }

    const resources    = await Resource.find({ _id: { $in: resourceIds }, isPremium: true });
    const user         = await User.findById(req.user._id);
    const transactions = [];

    for (const resource of resources) {
      const alreadyOwned = user.purchasedResources.map(r => r.toString()).includes(resource._id.toString());
      if (alreadyOwned) continue;

      const tx = await Transaction.create({
        user:       req.user._id,
        resource:   resource._id,
        amount:     resource.price,
        paymentMethod,
        cardLast4:  cardNumber ? cardNumber.replace(/\s/g, '').slice(-4) : null,
      });
      user.purchasedResources.push(resource._id);
      transactions.push(tx);
    }

    await user.save();

    // Send a single purchase notification listing all bought resources
    if (transactions.length > 0) {
      const titles = resources
        .filter(r => transactions.some(t => t.resource.toString() === r._id.toString()))
        .map(r => `"${r.title}"`)
        .join(', ');
      await sendNotification(
        req.user._id,
        `🛒 Purchase successful! You now have access to: ${titles}`,
        'purchase',
        '/profile'
      );
    }

    res.json({ success: true, transactions, message: 'Payment successful!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/cart/history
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