/**
 * notificationHelper.js
 * Call sendNotification() from any controller to push a notification to a user.
 * It never throws — a failed notification should never break the main action.
 */
const User = require('../models/User');

/**
 * @param {string}  userId   - Mongoose ObjectId of the recipient
 * @param {string}  message  - Human-readable notification text
 * @param {string}  type     - One of the enum values in notificationSchema
 * @param {string}  link     - Frontend route, e.g. '/resources/63abc...'
 */
const sendNotification = async (userId, message, type = 'system', link = '') => {
  try {
    const user = await User.findById(userId);
    if (!user) return;
    await user.addNotification({ message, type, link });
  } catch (err) {
    console.error('[Notification] Failed to send:', err.message);
  }
};

module.exports = { sendNotification };