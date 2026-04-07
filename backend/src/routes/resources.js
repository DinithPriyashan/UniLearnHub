const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth'); // Import optionalAuth
const { upload, handleUploadError } = require('../middleware/upload');
const { suggestTags } = require('../utils/tagSuggester');
const {
  getResources,
  getResource,
  uploadResource,
  downloadResource,
  rateResource,
  reportResource,
  uploadVersion,
} = require('../controllers/resourceController');

// ═══════════════════════════════════════════════════════════════════════════
// TAG SUGGESTION ENDPOINT
// ═══════════════════════════════════════════════════════════════════════════
// POST /api/resources/suggest-tags
// Used by UploadPage and AskQuestionPage for live suggestions.
// Works with or without authentication (optionalAuth instead of protect)
// /suggest-tags must be declared BEFORE /:id to avoid route collision.

router.post('/suggest-tags', optionalAuth, (req, res) => {
  try {
    const { title = '', module = '', description = '', content = '' } = req.body;

    console.log('\n📥 Tag Suggestion Request:');
    console.log('  Title:', title);
    console.log('  Module:', module);
    console.log('  Description:', description.substring(0, 100));
    console.log('  Content:', content.substring(0, 100));
    console.log('  User:', req.user ? req.user.email : 'Guest');

    // If no input provided, return empty tags
    if (!title && !module && !description && !content) {
      console.log('  ⚠️ No input provided');
      return res.json({ success: true, tags: [], count: 0 });
    }

    // Generate tags using the tag suggester utility
    const tags = suggestTags({ title, module, description, content });

    console.log(`  ✅ Generated ${tags.length} tags:`, tags);

    res.json({ 
      success: true, 
      tags,
      count: tags.length
    });
  } catch (err) {
    console.error('  ❌ Tag suggestion error:', err);
    res.status(500).json({ 
      success: false, 
      message: err.message,
      tags: []
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// RESOURCE ROUTES
// ═══════════════════════════════════════════════════════════════════════════

// Get all resources (public)
router.get('/', getResources);

// Get single resource (public)
router.get('/:id', getResource);

// Upload new resource (requires auth)
router.post('/',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadResource
);

// Download resource (requires auth)
router.post('/:id/download', protect, downloadResource);

// Rate resource (requires auth)
router.post('/:id/rate', protect, rateResource);

// Report resource (requires auth)
router.post('/:id/report', protect, reportResource);

// Upload new version (requires auth)
router.post('/:id/version',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadVersion
);

module.exports = router;