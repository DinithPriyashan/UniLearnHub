const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  validateCart,
  checkout,
  getPurchaseHistory,
} = require('../controllers/cartController');

router.post('/validate', protect, validateCart);
router.post('/checkout', protect, checkout);
router.get('/history',   protect, getPurchaseHistory);

module.exports = router;
