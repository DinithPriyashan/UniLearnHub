const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  getNotifications,
  markAllRead,
  deleteNotification,
} = require('../controllers/notificationController');

router.get('/',        protect, getNotifications);
router.put('/read',    protect, markAllRead);
router.delete('/:id',  protect, deleteNotification);

module.exports = router;
