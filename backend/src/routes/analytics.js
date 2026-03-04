const express = require('express');
const router  = express.Router();
const { protect, admin } = require('../middleware/auth');
const {
  getSummary,
  getAdminAnalytics,
  getExamPattern,
} = require('../controllers/analyticsController');

router.get('/summary',                   getSummary);
router.get('/admin',     protect, admin, getAdminAnalytics);
router.get('/exam-pattern/:resourceId',  protect, getExamPattern);

module.exports = router;
