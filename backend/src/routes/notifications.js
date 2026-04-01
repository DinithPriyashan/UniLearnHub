const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth'); // ✅ CORRECT

const {
  getNotifications,
  markAllRead,
  deleteNotification,
} = require('../controllers/notificationController');

// Get notifications
router.get('/', protect, getNotifications);

// Mark all as read
router.put('/read-all', protect, markAllRead);

// Delete notification
router.delete('/:id', protect, deleteNotification);

module.exports = router;