const Resource = require('../models/Resource');
const User = require('../models/User');

// ─── Helper ────────────────────────────────────────────────────────────────

/**
 * Suggest module tags from title, module code, and description
 * using a simple keyword-to-tag mapping.
 */
const suggestTags = (title = '', module = '', description = '') => {
  const text = `${title} ${module} ${description}`.toLowerCase();

  const tagMap = {
    algorithm:          ['algorithms', 'data-structures'],
    database:           ['database', 'sql'],
    network:            ['networking', 'protocols'],
    'machine learning': ['ml', 'ai'],
    calculus:           ['mathematics', 'calculus'],
    python:             ['python', 'programming'],
    java:               ['java', 'oop'],
    web:                ['web-development', 'html-css'],
    'operating system': ['os', 'systems'],
    security:           ['cybersecurity'],
    statistics:         ['statistics', 'probability'],
    physics:            ['physics'],
    circuit:            ['electronics', 'circuits'],
    exam:               ['exam-prep', 'past-papers'],
  };

  const tags = new Set();
  for (const [key, vals] of Object.entries(tagMap)) {
    if (text.includes(key)) vals.forEach((v) => tags.add(v));
  }
  return Array.from(tags).slice(0, 5);
};

// ─── Controllers ───────────────────────────────────────────────────────────

// @desc    Get all approved resources (with optional filters)
// @route   GET /api/resources
// @access  Public
exports.getResources = async (req, res) => {
  try {
    const {
      type, faculty, year, semester, module,
      isPremium, page = 1, limit = 12,
    } = req.query;

    const filter = { status: 'approved' };
    if (type)     filter.type     = type;
    if (faculty)  filter.faculty  = new RegExp(faculty, 'i');
    if (year)     filter.year     = year;
    if (semester) filter.semester = semester;
    if (module)   filter.module   = new RegExp(module, 'i');
    if (isPremium !== undefined) filter.isPremium = isPremium === 'true';

    const total     = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name faculty')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({
      success: true,
      resources,
      total,
      page:  Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get a single resource by ID
// @route   GET /api/resources/:id
// @access  Public
exports.getResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('uploader',   'name faculty')
      .populate('verifiedBy', 'name');

    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upload a new resource
// @route   POST /api/resources
// @access  Private
exports.uploadResource = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const {
      title, description, type, faculty,
      year, semester, module, isPremium, price,
    } = req.body;

    const suggestedTags = suggestTags(title, module, description);

    const resource = await Resource.create({
      title,
      description,
      type,
      faculty,
      year:      Number(year),
      semester:  Number(semester),
      module,
      moduleTags: suggestedTags,
      fileUrl:   `/uploads/${req.file.filename}`,
      fileName:  req.file.originalname,
      fileSize:  req.file.size,
      uploader:  req.user._id,
      isPremium: isPremium === 'true',
      price:     isPremium === 'true' ? Number(price) || 0 : 0,
      versions:  [{ version: 1, fileUrl: `/uploads/${req.file.filename}`, note: 'Initial upload' }],
    });

    // Award points for uploading
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });

    res.status(201).json({ success: true, resource, suggestedTags });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Suggest tags for a resource based on keywords
// @route   POST /api/resources/suggest-tags
// @access  Private
exports.suggestResourceTags = (req, res) => {
  const { title, module, description } = req.body;
  const tags = suggestTags(title, module, description);
  res.json({ success: true, tags });
};

// @desc    Download a resource (increments counter, checks purchase)
// @route   POST /api/resources/:id/download
// @access  Private
exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (resource.isPremium) {
      const user = await User.findById(req.user._id);
      const purchased = user.purchasedResources
        .map((r) => r.toString())
        .includes(resource._id.toString());

      if (!purchased) {
        return res.status(403).json({ success: false, message: 'Purchase required to download this resource' });
      }
    }

    resource.downloads += 1;
    resource.calculateTrustScore();
    await resource.save();

    res.json({ success: true, fileUrl: resource.fileUrl, fileName: resource.fileName });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Rate a resource
// @route   POST /api/resources/:id/rate
// @access  Private
exports.rateResource = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const existing = resource.ratings.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (existing) {
      existing.rating  = rating;
      existing.comment = comment;
    } else {
      resource.ratings.push({ user: req.user._id, rating, comment });
    }

    resource.avgRating =
      resource.ratings.reduce((sum, r) => sum + r.rating, 0) / resource.ratings.length;
    resource.calculateTrustScore();
    await resource.save();

    res.json({
      success: true,
      avgRating:  resource.avgRating,
      trustScore: resource.trustScore,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Report a resource
// @route   POST /api/resources/:id/report
// @access  Private
exports.reportResource = async (req, res) => {
  try {
    const { reason } = req.body;

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    resource.reports.push({ user: req.user._id, reason });
    resource.calculateTrustScore();
    await resource.save();

    res.json({ success: true, message: 'Report submitted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upload a new version of an existing resource
// @route   POST /api/resources/:id/version
// @access  Private (uploader or admin)
exports.uploadVersion = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const isOwner = resource.uploader.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised to update this resource' });
    }

    const newVersion = resource.currentVersion + 1;
    resource.versions.push({
      version: newVersion,
      fileUrl: `/uploads/${req.file.filename}`,
      note:    req.body.note || '',
    });
    resource.currentVersion = newVersion;
    resource.fileUrl  = `/uploads/${req.file.filename}`;
    resource.fileName = req.file.originalname;

    await resource.save();
    res.json({ success: true, resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
