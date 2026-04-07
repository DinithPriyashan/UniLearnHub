const path     = require('path');
const fs       = require('fs');
const crypto   = require('crypto');
const Resource = require('../models/Resource');
const User     = require('../models/User');
const { createNotification } = require('./notificationController');

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

const VALID_TYPES = [
  'lecture_note',
  'past_paper',
  'slide',
  'assignment',
  'solution',
  'other'
];

const VALID_FACULTY = [
  'Computing',
  'Engineering',
  'Science',
  'Business',
  'Medicine',
  'Law',
  'Arts & Humanities',
  'Education'
];

const MAX_PRICE      = 10000;
const MIN_PRICE      = 1;
const MIN_TITLE_LEN  = 5;
const MAX_TITLE_LEN  = 200;
const MAX_DESC_LEN   = 1000;
const MODULE_REGEX   = /^[A-Z]{2}[0-9]{4}$/;
const MAX_TAGS       = 15;
const UPLOAD_POINTS  = 10;

// ═══════════════════════════════════════════════════════════════════════════
// RATE LIMITING (In-memory - resets on server restart)
// ═══════════════════════════════════════════════════════════════════════════

const uploadCounts = new Map(); // userId -> { count, resetAt }

const checkUploadRateLimit = (userId) => {
  const now  = Date.now();
  const key  = userId.toString();
  const data = uploadCounts.get(key);

  if (!data || now > data.resetAt) {
    uploadCounts.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return null;
  }

  if (data.count >= 20) {
    const minutesLeft = Math.ceil((data.resetAt - now) / 60000);
    return `Upload limit reached (20 per hour). Try again in ${minutesLeft} minute(s).`;
  }

  data.count += 1;
  return null;
};

// ═══════════════════════════════════════════════════════════════════════════
// FILE HASH (for duplicate detection)
// ═══════════════════════════════════════════════════════════════════════════

const hashFile = (filePath) => new Promise((resolve, reject) => {
  const hash   = crypto.createHash('sha256');
  const stream = fs.createReadStream(filePath);
  stream.on('data', d => hash.update(d));
  stream.on('end',  () => resolve(hash.digest('hex')));
  stream.on('error', reject);
});

// ═══════════════════════════════════════════════════════════════════════════
// VALIDATION HELPERS
// ═══════════════════════════════════════════════════════════════════════════

const validateUploadBody = ({ title, description, type, faculty, year, semester, module, isPremium, price }) => {
  const errors = [];

  // Title validation
  const trimTitle = (title || '').trim();
  if (!trimTitle) {
    errors.push('Title is required.');
  } else if (trimTitle.length < MIN_TITLE_LEN) {
    errors.push(`Title must be at least ${MIN_TITLE_LEN} characters.`);
  } else if (trimTitle.length > MAX_TITLE_LEN) {
    errors.push(`Title must not exceed ${MAX_TITLE_LEN} characters.`);
  }

  // Description validation (optional but bounded)
  if (description && description.trim().length > MAX_DESC_LEN) {
    errors.push(`Description must not exceed ${MAX_DESC_LEN} characters.`);
  }

  // Type validation
  if (!type || !VALID_TYPES.includes(type)) {
    errors.push(`Type must be one of: ${VALID_TYPES.join(', ')}.`);
  }

  // Faculty validation
  if (!faculty || !VALID_FACULTY.includes(faculty)) {
    errors.push(`Faculty must be one of: ${VALID_FACULTY.join(', ')}.`);
  }

  // Year validation
  const yr = parseInt(year);
  if (!year || isNaN(yr) || yr < 1 || yr > 5) {
    errors.push('Year must be between 1 and 5.');
  }

  // Semester validation
  const sem = parseInt(semester);
  if (!semester || ![1, 2].includes(sem)) {
    errors.push('Semester must be 1 or 2.');
  }

  // Module validation
  const trimModule = (module || '').trim().toUpperCase();
  if (!trimModule) {
    errors.push('Module code is required.');
  } else if (!MODULE_REGEX.test(trimModule)) {
    errors.push('Module code must be 2 letters followed by 4 digits (e.g., CS3012).');
  }

  // Premium pricing validation
  const premium = isPremium === 'true' || isPremium === true;
  if (premium) {
    const p = parseFloat(price);
    if (!price || isNaN(p)) {
      errors.push('Price is required for premium resources.');
    } else if (p < MIN_PRICE) {
      errors.push(`Price must be at least LKR ${MIN_PRICE}.`);
    } else if (p > MAX_PRICE) {
      errors.push(`Price must not exceed LKR ${MAX_PRICE}.`);
    } else if (!Number.isInteger(p)) {
      errors.push('Price must be a whole number (no decimals).');
    }
  }

  return errors;
};

// ═══════════════════════════════════════════════════════════════════════════
// CLEANUP HELPER
// ═══════════════════════════════════════════════════════════════════════════

const cleanupTempFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log('🗑️ Cleaned up temp file:', filePath);
    } catch (err) {
      console.error('⚠️ Failed to delete temp file:', err);
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// CONTROLLERS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GET /api/resources
 * Get all resources with filters and pagination
 */
exports.getResources = async (req, res) => {
  try {
    const {
      type,
      faculty,
      year,
      semester,
      module,
      isPremium,
      search,
      sort = 'newest',
      page = 1,
      limit = 12
    } = req.query;

    // Build filter
    const filter = { status: 'approved' };

    if (type && type !== 'all') filter.type = type;
    if (faculty && faculty !== 'all') filter.faculty = new RegExp(faculty, 'i');
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = parseInt(semester);
    if (module) filter.module = new RegExp(module, 'i');
    if (isPremium !== undefined) filter.isPremium = isPremium === 'true';

    // Search filter
    if (search && search.trim()) {
      filter.$or = [
        { title: new RegExp(search.trim(), 'i') },
        { description: new RegExp(search.trim(), 'i') },
        { module: new RegExp(search.trim(), 'i') },
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // Default: newest
    switch (sort) {
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'popular':
        sortOption = { downloads: -1 };
        break;
      case 'rating':
        sortOption = { avgRating: -1 };
        break;
      case 'title':
        sortOption = { title: 1 };
        break;
    }

    const total = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name faculty email')
      .sort(sortOption)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    res.json({
      success: true,
      resources,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      hasMore: parseInt(page) * parseInt(limit) < total
    });
  } catch (err) {
    console.error('❌ Get resources error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/resources/:id
 * Get single resource by ID
 */
exports.getResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('uploader', 'name faculty email')
      .populate('verifiedBy', 'name')
      .populate('ratings.user', 'name');

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    res.json({ success: true, resource });
  } catch (err) {
    console.error('❌ Get resource error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/resources
 * Upload a new resource
 */
exports.uploadResource = async (req, res) => {
  const tempFile = req.file?.path;

  try {
    console.log('\n📥 Upload Request Received');
    console.log('User:', req.user?.email);
    console.log('Body:', req.body);
    console.log('File:', req.file ? {
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path
    } : 'No file');

    // 1. Check file presence
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a file.'
      });
    }

    // 2. Rate limit check
    const rateLimitError = checkUploadRateLimit(req.user._id);
    if (rateLimitError) {
      cleanupTempFile(tempFile);
      return res.status(429).json({ success: false, message: rateLimitError });
    }

    // 3. Validate request body
    const validationErrors = validateUploadBody(req.body);
    if (validationErrors.length > 0) {
      cleanupTempFile(tempFile);
      return res.status(400).json({
        success: false,
        message: validationErrors[0],
        errors: validationErrors
      });
    }

    // 4. Extract and sanitize data
    const {
      title,
      description = '',
      type,
      faculty,
      year,
      semester,
      module,
      isPremium,
      price,
      moduleTags
    } = req.body;

    const trimTitle = title.trim();
    const trimDescription = description.trim();
    const trimModule = module.trim().toUpperCase();

    // 5. Parse tags
    let tags = [];
    if (moduleTags) {
      if (Array.isArray(moduleTags)) {
        tags = moduleTags.filter(t => t && t.trim()).map(t => t.trim().toLowerCase());
      } else if (typeof moduleTags === 'string') {
        tags = moduleTags.split(',').filter(t => t && t.trim()).map(t => t.trim().toLowerCase());
      }
    }
    tags = [...new Set(tags)].slice(0, MAX_TAGS); // Remove duplicates and limit

    console.log('📋 Parsed tags:', tags);

    // 6. Check for duplicate file (hash-based)
    const fileHash = await hashFile(tempFile);
    const existingByHash = await Resource.findOne({ fileHash });
    if (existingByHash) {
      cleanupTempFile(tempFile);
      return res.status(409).json({
        success: false,
        message: 'This exact file has already been uploaded. Please upload a different file.',
        existingResource: existingByHash._id
      });
    }

    // 7. Check for duplicate title (same user)
    const existingByTitle = await Resource.findOne({
      title: new RegExp(`^${trimTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      uploader: req.user._id
    });

    if (existingByTitle) {
      cleanupTempFile(tempFile);
      return res.status(409).json({
        success: false,
        message: 'You have already uploaded a resource with this title. Please use a different title.',
        existingResource: existingByTitle._id
      });
    }

    // 8. Create resource document
    const premium = isPremium === 'true' || isPremium === true;

    const resource = await Resource.create({
      title: trimTitle,
      description: trimDescription,
      type,
      faculty,
      year: parseInt(year),
      semester: parseInt(semester),
      module: trimModule,
      moduleTags: tags,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileHash,
      uploader: req.user._id,
      isPremium: premium,
      price: premium ? parseFloat(price) : 0,
      currentVersion: 1,
      versions: [{
        version: 1,
        fileUrl: `/uploads/${req.file.filename}`,
        uploadedBy: req.user._id,
        uploadedAt: new Date(),
        note: 'Initial upload'
      }],
      status: 'pending' // Requires admin approval
    });

    console.log('✅ Resource created:', resource._id);

    // 9. Award points to user
    const user = await User.findById(req.user._id);
    if (user) {
      user.points = (user.points || 0) + UPLOAD_POINTS;

      // Award "First Upload" badge
      const uploadCount = await Resource.countDocuments({ uploader: req.user._id });
      if (uploadCount === 1) {
        const hasFirstUploadBadge = user.badges?.some(b => b.name === 'First Upload');
        if (!hasFirstUploadBadge) {
          if (!user.badges) user.badges = [];
          user.badges.push({
            name: 'First Upload',
            icon: '🚀',
            description: 'Uploaded your first resource',
            earnedAt: new Date()
          });
          console.log('🏅 Awarded "First Upload" badge');
        }
      }

      await user.save();
      console.log(`⭐ Awarded ${UPLOAD_POINTS} points to user`);
    }

    // 10. Create notification
    try {
      await createNotification({
        userId: req.user._id,
        title: 'Resource Uploaded',
        message: `You earned ${UPLOAD_POINTS} points for uploading "${trimTitle}". Pending admin approval.`,
        type: 'points',
        link: `/resources/${resource._id}`
      });
    } catch (notifErr) {
      console.error('⚠️ Notification creation failed:', notifErr);
      // Don't fail the upload if notification fails
    }

    // 11. Send success response
    res.status(201).json({
      success: true,
      message: 'Resource uploaded successfully! It will be reviewed by our team.',
      resource: {
        _id: resource._id,
        title: resource.title,
        module: resource.module,
        type: resource.type,
        status: resource.status
      },
      points: UPLOAD_POINTS,
      totalPoints: user.points
    });

  } catch (err) {
    console.error('❌ Upload error:', err);
    cleanupTempFile(tempFile);

    // Handle specific Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages[0] || 'Validation failed',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Upload failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

/**
 * POST /api/resources/:id/download
 * Download a resource
 */
exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Check if premium and if user has purchased
    if (resource.isPremium) {
      const user = await User.findById(req.user._id);
      const hasPurchased = user.purchasedResources?.some(
        r => r.toString() === resource._id.toString()
      );

      if (!hasPurchased) {
        return res.status(403).json({
          success: false,
          message: 'You must purchase this premium resource before downloading.',
          price: resource.price
        });
      }
    }

    // Build file path
    const relativePath = resource.fileUrl.startsWith('/')
      ? resource.fileUrl.slice(1)
      : resource.fileUrl;
    const absolutePath = path.join(__dirname, '../../', relativePath);

    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server. It may have been deleted.'
      });
    }

    // Increment download count
    resource.downloads = (resource.downloads || 0) + 1;
    if (resource.calculateTrustScore) {
      resource.calculateTrustScore();
    }
    await resource.save();

    // Send file
    const downloadName = resource.fileName || path.basename(absolutePath);
    res.download(absolutePath, downloadName, (err) => {
      if (err && !res.headersSent) {
        console.error('Download error:', err);
        res.status(500).json({ success: false, message: 'Error downloading file' });
      }
    });
  } catch (err) {
    console.error('❌ Download error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/resources/:id/rate
 * Rate a resource
 */
exports.rateResource = async (req, res) => {
  try {
    const { rating, comment = '' } = req.body;
    const r = parseInt(rating);

    if (!rating || isNaN(r) || r < 1 || r > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5'
      });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Check if user already rated
    const existingRating = resource.ratings?.find(
      x => x.user.toString() === req.user._id.toString()
    );

    if (existingRating) {
      existingRating.rating = r;
      existingRating.comment = comment.trim();
      existingRating.createdAt = new Date();
    } else {
      if (!resource.ratings) resource.ratings = [];
      resource.ratings.push({
        user: req.user._id,
        rating: r,
        comment: comment.trim(),
        createdAt: new Date()
      });
    }

    // Recalculate average rating
    if (resource.ratings.length > 0) {
      const sum = resource.ratings.reduce((acc, curr) => acc + curr.rating, 0);
      resource.avgRating = sum / resource.ratings.length;
    }

    if (resource.calculateTrustScore) {
      resource.calculateTrustScore();
    }

    await resource.save();

    res.json({
      success: true,
      message: existingRating ? 'Rating updated' : 'Rating added',
      avgRating: resource.avgRating,
      trustScore: resource.trustScore
    });
  } catch (err) {
    console.error('❌ Rate error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/resources/:id/report
 * Report a resource
 */
exports.reportResource = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a detailed reason (minimum 10 characters)'
      });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Check if already reported
    const alreadyReported = resource.reports?.some(
      r => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReported) {
      return res.status(409).json({
        success: false,
        message: 'You have already reported this resource'
      });
    }

    if (!resource.reports) resource.reports = [];
    resource.reports.push({
      user: req.user._id,
      reason: reason.trim(),
      createdAt: new Date()
    });

    if (resource.calculateTrustScore) {
      resource.calculateTrustScore();
    }

    await resource.save();

    res.json({
      success: true,
      message: 'Report submitted successfully. Our team will review it.'
    });
  } catch (err) {
    console.error('❌ Report error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/resources/:id/version
 * Upload a new version of a resource
 */
exports.uploadVersion = async (req, res) => {
  const tempFile = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      cleanupTempFile(tempFile);
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Check permission
    const isOwner = resource.uploader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      cleanupTempFile(tempFile);
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this resource'
      });
    }

    // Create new version
    const newVersion = (resource.currentVersion || 1) + 1;

    if (!resource.versions) resource.versions = [];
    resource.versions.push({
      version: newVersion,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: req.user._id,
      uploadedAt: new Date(),
      note: req.body.note || `Version ${newVersion}`
    });

    resource.currentVersion = newVersion;
    resource.fileUrl = `/uploads/${req.file.filename}`;
    resource.fileName = req.file.originalname;
    resource.fileSize = req.file.size;

    await resource.save();

    res.json({
      success: true,
      message: `Version ${newVersion} uploaded successfully`,
      resource,
      version: newVersion
    });
  } catch (err) {
    console.error('❌ Version upload error:', err);
    cleanupTempFile(tempFile);
    res.status(500).json({ success: false, message: err.message });
  }
};