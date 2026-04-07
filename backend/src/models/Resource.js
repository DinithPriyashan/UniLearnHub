const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  version: { type: Number, required: true },
  fileUrl: { type: String, required: true },
  fileName: String,
  fileSize: Number,
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: String,
  changeLog: String,
});

const ratingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  helpful: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const reportSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  description: String,
  status: { 
    type: String, 
    enum: ['pending', 'reviewed', 'resolved', 'dismissed'], 
    default: 'pending' 
  },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewNote: String,
  createdAt: { type: Date, default: Date.now },
  resolvedAt: Date,
});

const examPatternSchema = new mongoose.Schema({
  // Topic frequency analysis
  topicFrequency: [{
    topic: { type: String, required: true },
    count: { type: Number, default: 1 },
    percentage: Number,
    lastSeen: Date,
  }],
  
  // Question type distribution
  questionTypes: [{
    type: { 
      type: String, 
      enum: ['Multiple Choice', 'Short Answer', 'Essay', 'Problem Solving', 'Practical', 'True/False', 'Fill in the Blank', 'Case Study', 'Other']
    },
    count: { type: Number, default: 0 },
    percentage: Number,
  }],
  
  // Difficulty distribution
  difficultyDistribution: [{
    level: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
    percentage: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  }],
  
  // Year-wise trends
  yearTrends: [{
    year: String,
    count: { type: Number, default: 0 },
    avgScore: Number,
  }],
  
  // Commonly repeated questions
  repeatedQuestions: [{
    question: String,
    occurrences: Number,
    years: [String],
  }],
  
  // Time allocation suggestions
  timeAllocation: [{
    section: String,
    suggestedMinutes: Number,
    marks: Number,
  }],
  
  // AI-generated insights
  aiInsights: {
    summary: String,
    studyRecommendations: [String],
    focusAreas: [String],
    generatedAt: Date,
    model: String,
  },
  
  // Meta information
  totalPapersAnalyzed: { type: Number, default: 0 },
  analysisVersion: { type: Number, default: 1 },
  analyzedAt: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now },
  confidenceScore: { type: Number, default: 0, min: 0, max: 100 },
});

const resourceSchema = new mongoose.Schema({
  // Basic Information
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  
  // Classification
  type: { 
    type: String, 
    enum: ['lecture_note', 'past_paper', 'slide', 'assignment', 'solution', 'other'], 
    required: true,
    index: true,
  },
  
  // Academic Information
  faculty: { type: String, required: true, index: true },
  year: { type: Number, required: true, min: 1, max: 6, index: true },
  semester: { type: Number, required: true, min: 1, max: 2, index: true },
  module: { type: String, required: true, index: true },
  moduleCode: { type: String, trim: true, uppercase: true },
  moduleTags: [{ type: String, trim: true, lowercase: true }],
  
  // File Information
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number }, // in bytes
  fileType: { type: String }, // pdf, docx, pptx, etc.
  fileHash: { type: String, index: true }, // SHA-256 for duplicate detection
  thumbnailUrl: String,
  
  // Text extraction for analysis
  extractedText: { type: String, default: '' },
  extractedAt: Date,
  
  // Ownership & Access
  uploader: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true,
  },
  isPremium: { type: Boolean, default: false, index: true },
  price: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: 'LKR' },
  
  // Trust & Quality Metrics
  trustScore: { type: Number, default: 50, min: 0, max: 100 },
  qualityScore: { type: Number, default: 0, min: 0, max: 100 },
  downloads: { type: Number, default: 0, min: 0 },
  views: { type: Number, default: 0, min: 0 },
  uniqueDownloaders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  // Ratings & Reviews
  ratings: [ratingSchema],
  avgRating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  ratingDistribution: {
    1: { type: Number, default: 0 },
    2: { type: Number, default: 0 },
    3: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    5: { type: Number, default: 0 },
  },
  
  // Reports & Moderation
  reports: [reportSchema],
  reportCount: { type: Number, default: 0 },
  
  // Verification & Status
  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'flagged', 'archived'], 
    default: 'pending',
    index: true,
  },
  rejectionReason: String,
  
  // Version Control
  versions: [versionSchema],
  currentVersion: { type: Number, default: 1 },
  
  // Exam Pattern Analysis (for past papers)
  examPatternAnalysis: examPatternSchema,
  
  // Additional metadata
  language: { type: String, default: 'en' },
  pageCount: Number,
  estimatedReadTime: Number, // in minutes
  
  // Bookmarks & Favorites
  bookmarkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  bookmarkCount: { type: Number, default: 0 },
  
  // Related resources
  relatedResources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
  
  // SEO & Search
  searchKeywords: [String],
  slug: { type: String, unique: true, sparse: true },
  
  // Analytics
  lastDownloadedAt: Date,
  lastViewedAt: Date,
  popularityScore: { type: Number, default: 0 },
  
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ═══════════════════════════════════════════════════════════════════════════
// Indexes for better query performance
// ═══════════════════════════════════════════════════════════════════════════

resourceSchema.index({ module: 1, type: 1, year: -1, semester: -1 });
resourceSchema.index({ faculty: 1, year: 1, semester: 1 });
resourceSchema.index({ uploader: 1, status: 1 });
resourceSchema.index({ trustScore: -1, avgRating: -1 });
resourceSchema.index({ createdAt: -1 });
resourceSchema.index({ moduleTags: 1 });
resourceSchema.index({ isPremium: 1, status: 1 });
resourceSchema.index({ 'examPatternAnalysis.analyzedAt': -1 });

// Text search index
resourceSchema.index({ 
  title: 'text', 
  description: 'text', 
  moduleTags: 'text',
  extractedText: 'text',
});

// ═══════════════════════════════════════════════════════════════════════════
// Virtual Fields
// ═══════════════════════════════════════════════════════════════════════════

resourceSchema.virtual('downloadCount').get(function() {
  return this.uniqueDownloaders?.length || 0;
});

resourceSchema.virtual('isPopular').get(function() {
  return this.downloads > 50 || this.avgRating >= 4.5;
});

resourceSchema.virtual('needsAnalysis').get(function() {
  if (this.type !== 'past_paper') return false;
  if (!this.examPatternAnalysis?.analyzedAt) return true;
  
  const daysSinceAnalysis = (Date.now() - new Date(this.examPatternAnalysis.analyzedAt)) / (1000 * 60 * 60 * 24);
  return daysSinceAnalysis > 30; // Re-analyze every 30 days
});

// ═══════════════════════════════════════════════════════════════════════════
// Instance Methods
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Calculate and update trust score
 */
resourceSchema.methods.calculateTrustScore = function() {
  let score = 50; // Base score
  
  // Downloads contribution (max 20 points)
  score += Math.min(this.downloads * 0.5, 20);
  
  // Rating contribution (max 25 points)
  if (this.avgRating && this.totalRatings >= 3) {
    score += (this.avgRating - 3) * 10; // -20 to +20 based on rating
  }
  
  // Verification bonus (20 points)
  if (this.isVerified) {
    score += 20;
  }
  
  // Version history bonus (max 10 points)
  if (this.versions && this.versions.length > 1) {
    score += Math.min(this.versions.length * 2, 10);
  }
  
  // Age penalty (newer resources get slight boost)
  const ageInDays = (Date.now() - this.createdAt) / (1000 * 60 * 60 * 24);
  if (ageInDays < 30) {
    score += 5;
  }
  
  // Reports penalty (each report -5 points)
  score -= this.reportCount * 5;
  
  // Quality score contribution
  if (this.qualityScore) {
    score += (this.qualityScore - 50) * 0.2;
  }
  
  // Clamp between 0 and 100
  this.trustScore = Math.max(0, Math.min(100, Math.round(score)));
  
  return this.trustScore;
};

/**
 * Calculate and update quality score based on file and content analysis
 */
resourceSchema.methods.calculateQualityScore = function() {
  let score = 50;
  
  // File size check (too small or too large might be issues)
  if (this.fileSize) {
    const sizeInMB = this.fileSize / (1024 * 1024);
    if (sizeInMB > 0.5 && sizeInMB < 50) {
      score += 10;
    }
  }
  
  // Description quality
  if (this.description && this.description.length > 50) {
    score += 10;
  }
  
  // Tags
  if (this.moduleTags && this.moduleTags.length >= 3) {
    score += 10;
  }
  
  // Text extraction (indicates processable content)
  if (this.extractedText && this.extractedText.length > 100) {
    score += 15;
  }
  
  // Thumbnail availability
  if (this.thumbnailUrl) {
    score += 5;
  }
  
  this.qualityScore = Math.max(0, Math.min(100, Math.round(score)));
  return this.qualityScore;
};

/**
 * Add a new rating
 */
resourceSchema.methods.addRating = async function(userId, rating, comment = '') {
  // Remove existing rating from same user
  this.ratings = this.ratings.filter(r => r.user.toString() !== userId.toString());
  
  // Add new rating
  this.ratings.push({
    user: userId,
    rating,
    comment,
    createdAt: new Date(),
  });
  
  // Update total ratings
  this.totalRatings = this.ratings.length;
  
  // Recalculate average
  const sum = this.ratings.reduce((acc, r) => acc + r.rating, 0);
  this.avgRating = this.totalRatings > 0 ? sum / this.totalRatings : 0;
  
  // Update rating distribution
  this.ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  this.ratings.forEach(r => {
    this.ratingDistribution[r.rating]++;
  });
  
  // Recalculate trust score
  this.calculateTrustScore();
  
  await this.save();
  return this;
};

/**
 * Record a download
 */
resourceSchema.methods.recordDownload = async function(userId) {
  this.downloads++;
  this.lastDownloadedAt = new Date();
  
  if (userId && !this.uniqueDownloaders.includes(userId)) {
    this.uniqueDownloaders.push(userId);
  }
  
  this.calculateTrustScore();
  await this.save();
};

/**
 * Record a view
 */
resourceSchema.methods.recordView = async function() {
  this.views++;
  this.lastViewedAt = new Date();
  await this.save();
};

/**
 * Add report
 */
resourceSchema.methods.addReport = async function(userId, reason, description = '') {
  this.reports.push({
    user: userId,
    reason,
    description,
    createdAt: new Date(),
  });
  
  this.reportCount = this.reports.filter(r => r.status === 'pending').length;
  
  // Auto-flag if too many reports
  if (this.reportCount >= 3 && this.status === 'approved') {
    this.status = 'flagged';
  }
  
  this.calculateTrustScore();
  await this.save();
  return this;
};

/**
 * Update exam pattern analysis
 */
resourceSchema.methods.updateExamAnalysis = async function(analysisData) {
  if (this.type !== 'past_paper') {
    throw new Error('Exam pattern analysis only available for past papers');
  }
  
  this.examPatternAnalysis = {
    ...this.examPatternAnalysis,
    ...analysisData,
    lastUpdated: new Date(),
    analysisVersion: (this.examPatternAnalysis?.analysisVersion || 0) + 1,
  };
  
  await this.save();
  return this;
};

/**
 * Add new version
 */
resourceSchema.methods.addVersion = async function(versionData) {
  const newVersion = this.currentVersion + 1;
  
  this.versions.push({
    version: newVersion,
    ...versionData,
    uploadedAt: new Date(),
  });
  
  this.currentVersion = newVersion;
  this.fileUrl = versionData.fileUrl;
  this.fileName = versionData.fileName || this.fileName;
  
  await this.save();
  return this;
};

// ═══════════════════════════════════════════════════════════════════════════
// Static Methods
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Find resources needing analysis
 */
resourceSchema.statics.findNeedingAnalysis = function() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  return this.find({
    type: 'past_paper',
    status: 'approved',
    $or: [
      { 'examPatternAnalysis.analyzedAt': { $exists: false } },
      { 'examPatternAnalysis.analyzedAt': { $lt: thirtyDaysAgo } },
    ],
  });
};

/**
 * Get popular resources
 */
resourceSchema.statics.getPopular = function(limit = 10) {
  return this.find({ status: 'approved' })
    .sort({ downloads: -1, avgRating: -1 })
    .limit(limit)
    .populate('uploader', 'name email');
};

/**
 * Search resources
 */
resourceSchema.statics.search = function(query, filters = {}) {
  const searchQuery = {
    status: 'approved',
    ...filters,
  };
  
  if (query) {
    searchQuery.$text = { $search: query };
  }
  
  return this.find(searchQuery)
    .sort({ score: { $meta: 'textScore' }, trustScore: -1 })
    .populate('uploader', 'name');
};

// ═══════════════════════════════════════════════════════════════════════════
// Middleware
// ═══════════════════════════════════════════════════════════════════════════

// Pre-save middleware
resourceSchema.pre('save', function(next) {
  // Generate slug if title changed
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  
  // Extract search keywords
  if (this.isModified('title') || this.isModified('description')) {
    const words = new Set([
      ...this.title.toLowerCase().split(/\s+/),
      ...(this.description?.toLowerCase().split(/\s+/) || []),
      ...this.moduleTags,
    ]);
    this.searchKeywords = Array.from(words).filter(w => w.length > 2);
  }
  
  next();
});

// ═══════════════════════════════════════════════════════════════════════════
// Export Model
// ═══════════════════════════════════════════════════════════════════════════

module.exports = mongoose.model('Resource', resourceSchema);