const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const notificationSchema = new mongoose.Schema({
  message:    { type: String, required: true },
  type:       {
    type: String,
    enum: ['resource_approved','resource_rejected','resource_verified',
           'answer_received','best_answer','upvote','purchase','badge','system'],
    default: 'system',
  },
  link:       { type: String, default: '' },   // frontend route to navigate to on click
  read:       { type: Boolean, default: false },
  createdAt:  { type: Date,    default: Date.now },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  faculty: { type: String, default: '' },
  year: { type: Number, default: 1 },
  points: { type: Number, default: 0 },
  badges: [{ name: String, icon: String, earnedAt: { type: Date, default: Date.now } }],
  notifications: [{
    message: { type: String, required: true },
    type: { type: String, default: 'other' }, // e.g. 'resource_approved', 'order', etc.
    link: { type: String, default: '' },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  purchasedResources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
  avatar:             { type: String, default: '' },
  isActive:           { type: Boolean, default: true },
  lastActiveAt:        { type: Date, default: Date.now },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

// Helper: push a notification and keep only the latest 50
userSchema.methods.addNotification = async function ({ message, type = 'system', link = '' }) {
  this.notifications.unshift({ message, type, link });
  if (this.notifications.length > 50) {
    this.notifications = this.notifications.slice(0, 50);
  }
  await this.save();
};

module.exports = mongoose.model('User', userSchema);
