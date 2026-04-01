const Notification = require('../models/Notification');
const User = require('../models/User');

// Create single notification
const createNotification = async (userId, message) => {
  try {
    const notification = new Notification({
      userId,
      message,
      read: false,
    });

    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// Notify all users (except sender)
const notifyNewQandA = async (message, senderId) => {
  try {
    const users = await User.find({ _id: { $ne: senderId } });

    console.log("👤 Users to notify:", users.length); // DEBUG

    if (!users.length) return;

    const promises = users.map((user) =>
      createNotification(user._id, message)
    );

    await Promise.all(promises);
  } catch (error) {
    console.error('Error notifying users:', error);
  }
};

// Get notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      notifications,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
    });
  }
};

// Mark all as read
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to update notifications',
    });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
    });
  }
};

module.exports = {
  notifyNewQandA,
  createNotification,
  getNotifications,
  markAllRead,
  deleteNotification,
};