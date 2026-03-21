const express = require('express');
const router  = express.Router();
const { protect, admin } = require('../middleware/auth');
const {
  getUsers,
  toggleUserStatus,
  changeUserRole,
  getPendingResources,
  updateResourceStatus,
  verifyResource,
  togglePremium,
  deleteResource,
  getReportedQuestions,
  moderateQuestion,
} = require('../controllers/adminController');

// All routes in this file require authentication + admin role
router.use(protect, admin);

// Users
router.get('/users',              getUsers);
router.put('/users/:id/toggle',   toggleUserStatus);
router.put('/users/:id/role',     changeUserRole);

// Resources
router.get('/resources/pending',       getPendingResources);
router.put('/resources/:id/status',    updateResourceStatus);
router.put('/resources/:id/verify',    verifyResource);
router.put('/resources/:id/premium',   togglePremium);
router.delete('/resources/:id',        deleteResource);

// Questions
router.get('/questions/reported',    getReportedQuestions);
router.put('/questions/:id/status',  moderateQuestion);

module.exports = router;
