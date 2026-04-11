const Notification = require('../models/Notification');
const User = require('../models/User');

const createNotification = async ({
  userId,
  title,
  message,
  type = 'system',
  link = '',
}) => {
  try {
    console.log('🔔 createNotification called:', {
      userId: String(userId),
      title,
      type,
      link,
    });

    const notification = new Notification({
      userId,
      title,
      message,
      type,
      link,
      read: false,
    });

    await notification.save();

    console.log('✅ notification saved:', notification._id.toString());

    return notification;
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    return null;
  }
};

// Notify all users (for testing)
const notifyNewQandA = async ({
  title,
  message,
  senderId,
  type = 'question',
  link = '',
}) => {
  try {
    console.log('📢 notifyNewQandA called with senderId:', String(senderId));

    const users = await User.find({ _id: { $ne: senderId } }).select('_id name email');

    console.log(
      '👤 Users to notify:',
      users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
      }))
    );

    if (!users.length) return;

    const promises = users.map((user) =>
      createNotification({
        userId: user._id,
        title,
        message,
        type,
        link,
      })
    );

    await Promise.all(promises);

    console.log('✅ notifyNewQandA finished');
  } catch (error) {
    console.error('❌ Error notifying users:', error);
  }
};


// Notify all users
const notifyAllUsers = async ({
  title,
  message,
  senderId,
  type = 'system',
  link = '',
}) => {
  try {
    const users = await User.find({ _id: { $ne: senderId } }).select('_id name email');
    if (!users.length) return;
    const promises = users.map((user) =>
      createNotification({
        userId: user._id,
        title,
        message,
        type,
        link,
      })
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('❌ Error notifying users:', error);
  }
};

// Get notifications
const getNotifications = async (req, res) => {
  try {
    console.log('📥 getNotifications for user:', {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
    });

    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    console.log('📦 notifications found:', notifications.length);
    console.log(
      '📝 notifications:',
      notifications.map((n) => ({
        id: n._id.toString(),
        userId: n.userId.toString(),
        title: n.title,
      }))
    );

    res.json({
      success: true,
      notifications,
    });
  } catch (err) {
    console.error('❌ getNotifications error:', err);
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
    const deleted = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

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

// Get unread count
const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.user._id,
      read: false
    });
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to count notifications' });
  }
};

// Mark single as read
const markRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { read: true } },
      { new: true }
    );
    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to mark as read' });
  }
};

module.exports = {
  notifyNewQandA,
  notifyAllUsers,
  createNotification,
  getNotifications,
  markAllRead,
  deleteNotification,
  getUnreadCount,
  markRead,
};