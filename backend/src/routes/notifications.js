const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');

const {
  getNotifications,
  markAllRead,
  deleteNotification,
  getUnreadCount,
  markRead,
} = require('../controllers/notificationController');

// Get all notifications
router.get('/', protect, getNotifications);

// Get unread count
router.get('/unread-count', protect, getUnreadCount);

// Mark all as read
router.put('/read-all', protect, markAllRead);

// Mark single as read
router.put('/:id/read', protect, markRead);

// Delete one notification
router.delete('/:id', protect, deleteNotification);

module.exports = router;