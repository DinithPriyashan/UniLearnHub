const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  version: Number,
  fileUrl: String,
  uploadedAt: { type: Date, default: Date.now },
  note: String,
});

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['lecture_note', 'past_paper', 'slide', 'other'], required: true },
  faculty: { type: String, required: true },
  year: { type: Number, required: true },
  semester: { type: Number, required: true },
  module: { type: String, required: true },
  moduleTags: [String],
  fileUrl:  { type: String, required: true },
  fileName: { type: String },
  fileSize: { type: Number },
  fileHash: { type: String, default: '' }, // SHA-256 for duplicate detection
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isPremium: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
  trustScore: { type: Number, default: 50 },
  downloads: { type: Number, default: 0 },
  ratings: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, rating: Number, comment: String }],
  avgRating: { type: Number, default: 0 },
  reports: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, reason: String, createdAt: { type: Date, default: Date.now } }],
  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  versions: [versionSchema],
  currentVersion: { type: Number, default: 1 },
  examPatternAnalysis: {
    frequentTopics: [{ topic: String, frequency: Number }],
    questionFormats: [{ format: String, count: Number }],
    analyzedAt: Date,
  },
}, { timestamps: true });

resourceSchema.methods.calculateTrustScore = function () {
  let score = 50;
  score += Math.min(this.downloads * 0.5, 20);
  if (this.avgRating) score += (this.avgRating - 3) * 10;
  if (this.isVerified) score += 20;
  score -= this.reports.length * 5;
  this.trustScore = Math.max(0, Math.min(100, Math.round(score)));
};

module.exports = mongoose.model('Resource', resourceSchema);
