const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
