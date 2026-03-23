const path     = require('path');
const fs       = require('fs');
const Resource = require('../models/Resource');
const User     = require('../models/User');

// ─── Helper: suggest tags from keywords ───────────────────────────────────────
const suggestTags = (title = '', module = '', description = '') => {
  const text = `${title} ${module} ${description}`.toLowerCase();
  const tagMap = {
    'algorithm':          ['algorithms', 'data-structures'],
    'database':           ['database', 'sql'],
    'network':            ['networking', 'protocols'],
    'machine learning':   ['ml', 'ai'],
    'calculus':           ['mathematics', 'calculus'],
    'python':             ['python', 'programming'],
    'java':               ['java', 'oop'],
    'web':                ['web-development', 'html-css'],
    'operating system':   ['os', 'systems'],
    'security':           ['cybersecurity'],
    'statistics':         ['statistics', 'probability'],
    'physics':            ['physics'],
    'circuit':            ['electronics', 'circuits'],
    'exam':               ['exam-prep', 'past-papers'],
  };
  const tags = new Set();
  for (const [key, vals] of Object.entries(tagMap)) {
    if (text.includes(key)) vals.forEach(v => tags.add(v));
  }
  return Array.from(tags).slice(0, 5);
};

// ─── GET /api/resources ───────────────────────────────────────────────────────
exports.getResources = async (req, res) => {
  try {
    const { type, faculty, year, semester, module, isPremium, page = 1, limit = 12 } = req.query;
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
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file' });

    const { title, description, type, faculty, year, semester, module, isPremium, price } = req.body;
    const suggestedTags = suggestTags(title, module, description);

    const resource = await Resource.create({
      title, description, type, faculty,
      year:      Number(year),
      semester:  Number(semester),
      module,
      moduleTags:  suggestedTags,
      fileUrl:   `/uploads/${req.file.filename}`,
      fileName:  req.file.originalname,
      fileSize:  req.file.size,
      uploader:  req.user._id,
      isPremium: isPremium === 'true',
      price:     isPremium === 'true' ? Number(price) || 0 : 0,
      versions:  [{ version: 1, fileUrl: `/uploads/${req.file.filename}`, note: 'Initial upload' }],
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });
    res.status(201).json({ success: true, resource, suggestedTags });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/suggest-tags ────────────────────────────────────────
exports.suggestResourceTags = (req, res) => {
  const { title, module, description } = req.body;
  const tags = suggestTags(title, module, description);
  res.json({ success: true, tags });
};

// ─── POST /api/resources/:id/download ────────────────────────────────────────
// Streams the file as an attachment so the browser downloads it instead of
// opening it in a new tab.
exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    // Check purchase for premium resources
    if (resource.isPremium) {
      const user = await User.findById(req.user._id);
      const purchased = user.purchasedResources.map(r => r.toString()).includes(resource._id.toString());
      if (!purchased) {
        return res.status(403).json({ success: false, message: 'Purchase required to download this resource' });
      }
    }

    // Build absolute path to the file on disk
    // fileUrl is stored as  /uploads/<filename>
    const relativePath = resource.fileUrl.startsWith('/')
      ? resource.fileUrl.slice(1)          // remove leading slash  →  uploads/<filename>
      : resource.fileUrl;

    const absolutePath = path.join(__dirname, '../../', relativePath);

    // Check the file actually exists before trying to stream it
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server. It may have been a demo entry.' });
    }

    // Increment download counter + recalculate trust score
    resource.downloads += 1;
    resource.calculateTrustScore();
    await resource.save();

    // Send file as a download attachment
    const downloadName = resource.fileName || path.basename(absolutePath);
    res.download(absolutePath, downloadName, (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ success: false, message: 'Error sending file' });
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/resources/:id/rate ────────────────────────────────────────────
exports.rateResource = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    const existing = resource.ratings.find(r => r.user.toString() === req.user._id.toString());
    if (existing) { existing.rating = rating; existing.comment = comment; }
    else resource.ratings.push({ user: req.user._id, rating, comment });

    resource.avgRating = resource.ratings.reduce((s, r) => s + r.rating, 0) / resource.ratings.length;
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
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    resource.reports.push({ user: req.user._id, reason: req.body.reason });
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
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    const isOwner = resource.uploader.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised to update this resource' });
    }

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