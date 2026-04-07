const path     = require('path');
const fs       = require('fs');
const crypto   = require('crypto');
const Resource = require('../models/Resource');
const User     = require('../models/User');
const { createNotification } = require('./notificationController');

// ─── Constants ────────────────────────────────────────────────────────────────
const VALID_TYPES    = ['lecture_note', 'past_paper', 'slide', 'other'];
const VALID_FACULTY  = ['Computing','Engineering','Science','Business','Medicine','Law','Arts & Humanities','Education'];
const MAX_PRICE      = 10000;
const MIN_PRICE      = 1;
const MIN_TITLE_LEN  = 10;
const MAX_TITLE_LEN  = 150;
const MAX_DESC_LEN   = 500;
const MODULE_REGEX  = /^[A-Za-z]{2}\d{4}$/;

// Upload rate limiter — max 10 uploads per user per hour (in-memory, resets on server restart)
const uploadCounts = new Map(); // userId -> { count, resetAt }

const checkUploadRateLimit = (userId) => {
  const now  = Date.now();
  const key  = userId.toString();
  const data = uploadCounts.get(key);

  if (!data || now > data.resetAt) {
    uploadCounts.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return null;
  }
  if (data.count >= 10) {
    const minutesLeft = Math.ceil((data.resetAt - now) / 60000);
    return `Upload limit reached (10 per hour). Try again in ${minutesLeft} minute(s).`;
  }
  data.count += 1;
  return null;
};

// Compute SHA-256 hash of a file for duplicate detection
const hashFile = (filePath) => new Promise((resolve, reject) => {
  const hash   = crypto.createHash('sha256');
  const stream = fs.createReadStream(filePath);
  stream.on('data', d => hash.update(d));
  stream.on('end',  () => resolve(hash.digest('hex')));
  stream.on('error', reject);
});

// ─── Helper: suggest tags ─────────────────────────────────────────────────────
const suggestTags = (title = '', module = '', description = '') => {
  const text = `${title} ${module} ${description}`.toLowerCase();
  const tagMap = {
    'algorithm':        ['algorithms', 'data-structures'],
    'database':         ['database', 'sql'],
    'network':          ['networking', 'protocols'],
    'machine learning': ['ml', 'ai'],
    'calculus':         ['mathematics', 'calculus'],
    'python':           ['python', 'programming'],
    'java':             ['java', 'oop'],
    'web':              ['web-development', 'html-css'],
    'operating system': ['os', 'systems'],
    'security':         ['cybersecurity'],
    'statistics':       ['statistics', 'probability'],
    'physics':          ['physics'],
    'circuit':          ['electronics', 'circuits'],
    'exam':             ['exam-prep', 'past-papers'],
  };
  const tags = new Set();
  for (const [key, vals] of Object.entries(tagMap)) {
    if (text.includes(key)) vals.forEach(v => tags.add(v));
  }
  return Array.from(tags).slice(0, 5);
};

// ─── Helper: validate upload body ────────────────────────────────────────────
const validateUploadBody = ({ title, description, type, faculty, year, semester, module, isPremium, price }) => {
  const errors = [];

  // Title
  const trimTitle = (title || '').trim();
  if (!trimTitle)                        errors.push('Title is required.');
  else if (trimTitle.length < MIN_TITLE_LEN) errors.push(`Title must be at least ${MIN_TITLE_LEN} characters.`);
  else if (trimTitle.length > MAX_TITLE_LEN) errors.push(`Title must not exceed ${MAX_TITLE_LEN} characters.`);

  // Description (optional but bounded)
  if (description && description.trim().length > MAX_DESC_LEN)
    errors.push(`Description must not exceed ${MAX_DESC_LEN} characters.`);
  if (description && description.trim().length > 0 && description.trim().length < 20)
    errors.push('If provided, description must be at least 20 characters.');

  // Type
  if (!type || !VALID_TYPES.includes(type))
    errors.push(`Type must be one of: ${VALID_TYPES.join(', ')}.`);

  // Faculty
  if (!faculty || !VALID_FACULTY.includes(faculty))
    errors.push(`Faculty must be one of: ${VALID_FACULTY.join(', ')}.`);

  // Year
  const yr = Number(year);
  if (!year || isNaN(yr) || yr < 1 || yr > 5)
    errors.push('Year must be between 1 and 5.');

  // Semester
  const sem = Number(semester);
  if (!semester || ![1, 2].includes(sem))
    errors.push('Semester must be 1 or 2.');

  // Module
  const trimModule = (module || '').trim();
  if (!trimModule)
    errors.push('Module code is required.');
  else if (!MODULE_REGEX.test(trimModule))
    errors.push('Module code must be 2–4 letters followed by 3–5 digits (e.g. CS3012).');

  // Premium + price
  if (isPremium === 'true' || isPremium === true) {
    const p = Number(price);
    if (!price || isNaN(p))       errors.push('Price is required for premium resources.');
    else if (p < MIN_PRICE)       errors.push(`Price must be at least LKR ${MIN_PRICE}.`);
    else if (p > MAX_PRICE)       errors.push(`Price must not exceed LKR ${MAX_PRICE}.`);
    else if (!Number.isInteger(p)) errors.push('Price must be a whole number (no decimals).');
  }

  return errors;
};

// ─── GET /api/resources ───────────────────────────────────────────────────────
exports.getResources = async (req, res) => {
  try {
    const { type, faculty, year, semester, module, isPremium, page = 1, limit = 12 } = req.query;
    const filter = { status: 'approved' };
    if (type)                filter.type     = type;
    if (faculty)             filter.faculty  = new RegExp(faculty, 'i');
    if (year)                filter.year     = year;
    if (semester)            filter.semester = semester;
    if (module)              filter.module   = new RegExp(module, 'i');
    if (isPremium !== undefined) filter.isPremium = isPremium === 'true';

    const total     = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name faculty')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({ success: true, resources, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/resources/:id ───────────────────────────────────────────────────
exports.getResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('uploader',   'name faculty')
      .populate('verifiedBy', 'name');
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources (upload) ────────────────────────────────────────────
exports.uploadResource = async (req, res) => {
  // Temp file path (needed for cleanup on validation failure)
  const tempFile = req.file?.path;

  const cleanupTemp = () => {
    if (tempFile && fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
  };

  try {
    // 1. File presence
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file.' });
    }

    // 2. Rate limit check
    const rateLimitError = checkUploadRateLimit(req.user._id);
    if (rateLimitError) {
      cleanupTemp();
      return res.status(429).json({ success: false, message: rateLimitError });
    }

    // 3. Body field validation
    const bodyErrors = validateUploadBody(req.body);
    if (bodyErrors.length > 0) {
      cleanupTemp();
      return res.status(400).json({ success: false, message: bodyErrors[0], errors: bodyErrors });
    }

    const { title, description, type, faculty, year, semester, module, isPremium, price } = req.body;

    // 4. Duplicate file detection (SHA-256 hash check)
    const fileHash = await hashFile(tempFile);
    const existingByHash = await Resource.findOne({ fileHash });
    if (existingByHash) {
      cleanupTemp();
      return res.status(409).json({
        success: false,
        message: 'This exact file has already been uploaded. Please upload a different file.',
      });
    }

    // 5. Duplicate title check (same uploader)
    const trimTitle = title.trim();
    const existingByTitle = await Resource.findOne({
      title:    new RegExp(`^${trimTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      uploader: req.user._id,
    });
    if (existingByTitle) {
      cleanupTemp();
      return res.status(409).json({
        success: false,
        message: 'You have already uploaded a resource with this title.',
      });
    }

    // 6. Create resource
    const suggestedTags = suggestTags(trimTitle, module.trim(), (description || '').trim());

    const resource = await Resource.create({
      title:       trimTitle,
      description: (description || '').trim(),
      type,
      faculty,
      year:        Number(year),
      semester:    Number(semester),
      module:      module.trim().toUpperCase(),
      moduleTags:  suggestedTags,
      fileUrl:     `/uploads/${req.file.filename}`,
      fileName:    req.file.originalname,
      fileSize:    req.file.size,
      fileHash,
      uploader:    req.user._id,
      isPremium:   isPremium === 'true',
      price:       isPremium === 'true' ? Number(price) : 0,
      versions:    [{ version: 1, fileUrl: `/uploads/${req.file.filename}`, note: 'Initial upload' }],
    });

    // 7. Award upload points + badge check
    const user = await User.findById(req.user._id);
    user.points += 10;

    // Award "First Upload" badge on first resource
    const uploadCount = await Resource.countDocuments({ uploader: req.user._id });
    if (uploadCount === 1 && !user.badges.find(b => b.name === 'First Upload')) {
      user.badges.push({ name: 'First Upload', icon: '📁' });
    }
    await user.save();

    await createNotification({
      userId: req.user._id,
      title: 'Points Earned',
      message: 'You earned 10 points for uploading a resource.',
      type: 'points',
      link: `/resources/${resource._id}`,
    });

    res.status(201).json({
      success: true,
      resource,
      suggestedTags,
      message: 'Resource uploaded successfully and is pending admin approval.',
    });
  } catch (err) {
    cleanupTemp();
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/suggest-tags ────────────────────────────────────────
exports.suggestResourceTags = (req, res) => {
  const { title, module, description } = req.body;
  const tags = suggestTags(title || '', module || '', description || '');
  res.json({ success: true, tags });
};

// ─── POST /api/resources/:id/download ────────────────────────────────────────
exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    if (resource.isPremium) {
      const user      = await User.findById(req.user._id);
      const purchased = user.purchasedResources.map(r => r.toString()).includes(resource._id.toString());
      if (!purchased)
        return res.status(403).json({ success: false, message: 'Purchase required to download this resource' });
    }

    const relativePath  = resource.fileUrl.startsWith('/') ? resource.fileUrl.slice(1) : resource.fileUrl;
    const absolutePath  = path.join(__dirname, '../../', relativePath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server.' });
    }

    resource.downloads += 1;
    resource.calculateTrustScore();
    await resource.save();

    const downloadName = resource.fileName || path.basename(absolutePath);
    res.download(absolutePath, downloadName, (err) => {
      if (err && !res.headersSent)
        res.status(500).json({ success: false, message: 'Error sending file' });
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/:id/rate ────────────────────────────────────────────
exports.rateResource = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const r = Number(rating);
    if (!r || r < 1 || r > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });

    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    const existing = resource.ratings.find(x => x.user.toString() === req.user._id.toString());
    if (existing) { existing.rating = r; existing.comment = comment; }
    else resource.ratings.push({ user: req.user._id, rating: r, comment });

    resource.avgRating = resource.ratings.reduce((s, x) => s + x.rating, 0) / resource.ratings.length;
    resource.calculateTrustScore();
    await resource.save();

    res.json({ success: true, avgRating: resource.avgRating, trustScore: resource.trustScore });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/:id/report ──────────────────────────────────────────
exports.reportResource = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason || reason.trim().length < 5)
      return res.status(400).json({ success: false, message: 'Please provide a reason (min 5 characters)' });

    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    const alreadyReported = resource.reports.some(r => r.user.toString() === req.user._id.toString());
    if (alreadyReported)
      return res.status(409).json({ success: false, message: 'You have already reported this resource' });

    resource.reports.push({ user: req.user._id, reason: reason.trim() });
    resource.calculateTrustScore();
    await resource.save();

    res.json({ success: true, message: 'Report submitted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/:id/version ─────────────────────────────────────────
exports.uploadVersion = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file' });

    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    const isOwner = resource.uploader.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorised to update this resource' });

    const newVersion = resource.currentVersion + 1;
    resource.versions.push({ version: newVersion, fileUrl: `/uploads/${req.file.filename}`, note: req.body.note || '' });
    resource.currentVersion = newVersion;
    resource.fileUrl  = `/uploads/${req.file.filename}`;
    resource.fileName = req.file.originalname;

    await resource.save();
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
