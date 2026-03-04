const Resource    = require('../models/Resource');
const User        = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Validate a list of resource IDs for cart display
// @route   POST /api/cart/validate
// @access  Private
exports.validateCart = async (req, res) => {
  try {
    const { resourceIds } = req.body;
    const resources = await Resource.find({
      _id:      { $in: resourceIds },
      isPremium: true,
      status:   'approved',
    });
    res.json({ success: true, resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Simulated checkout — creates transactions and unlocks resources
// @route   POST /api/cart/checkout
// @access  Private
exports.checkout = async (req, res) => {
  try {
    const {
      resourceIds,
      paymentMethod = 'card',
      cardNumber,
      cardName,
      expiry,
      cvv,
    } = req.body;

    // ── Simulated card validation ──────────────────────────────────────────
    if (paymentMethod === 'card') {
      const digits = (cardNumber || '').replace(/\s/g, '');
      if (digits.length !== 16) {
        return res.status(400).json({ success: false, message: 'Invalid card number — must be 16 digits' });
      }
      if (!cvv || cvv.length < 3) {
        return res.status(400).json({ success: false, message: 'Invalid CVV' });
      }
    }

    const resources     = await Resource.find({ _id: { $in: resourceIds }, isPremium: true });
    const user          = await User.findById(req.user._id);
    const transactions  = [];

    for (const resource of resources) {
      // Skip resources the user already owns
      const alreadyOwned = user.purchasedResources
        .map((r) => r.toString())
        .includes(resource._id.toString());

      if (alreadyOwned) continue;

      const tx = await Transaction.create({
        user:        req.user._id,
        resource:    resource._id,
        amount:      resource.price,
        paymentMethod,
        cardLast4:   cardNumber ? cardNumber.replace(/\s/g, '').slice(-4) : null,
        status:      'success',
      });

      user.purchasedResources.push(resource._id);
      transactions.push(tx);
    }

    await user.save();
    res.json({ success: true, transactions, message: 'Payment successful!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get the current user's purchase history
// @route   GET /api/cart/history
// @access  Private
exports.getPurchaseHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .populate('resource', 'title type module fileUrl fileName')
      .sort({ createdAt: -1 });

    res.json({ success: true, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
