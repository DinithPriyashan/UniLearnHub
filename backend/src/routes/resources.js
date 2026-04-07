const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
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
/**
 * @route   POST /api/resources/suggest-tags
 * @desc    Get AI-powered tag suggestions based on content
 * @access  Public (works with or without auth)
 * @note    Must be declared BEFORE /:id route to avoid collision
 */
router.post('/suggest-tags', optionalAuth, async (req, res) => {
  try {
    const { title = '', module = '', description = '', content = '' } = req.body;

    console.log('\n📥 Tag Suggestion Request:');
    console.log('  Title:', title);
    console.log('  Module:', module);
    console.log('  Description:', description.substring(0, 100));
    console.log('  Content:', content ? content.substring(0, 100) : '(empty)');
    console.log('  User:', req.user ? req.user.email : 'Guest');
    console.log('  Timestamp:', new Date().toISOString());

    // Validate input
    const hasInput = title || module || description || content;
    
    if (!hasInput) {
      console.log('  ⚠️ No input provided - returning empty tags');
      return res.json({ 
        success: true, 
        tags: [], 
        count: 0,
        message: 'No content provided for tag suggestion'
      });
    }

    // Generate tags using the tag suggester utility
    const tags = suggestTags({ 
      title: title.trim(), 
      module: module.trim(), 
      description: description.trim(), 
      content: content.trim() 
    });

    console.log(`  ✅ Generated ${tags.length} tags:`, tags);

    // Return successful response
    res.json({ 
      success: true, 
      tags,
      count: tags.length,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error('  ❌ Tag suggestion error:', err);
    console.error('  Error stack:', err.stack);
    
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate tag suggestions',
      error: err.message,
      tags: [],
      count: 0
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// RESOURCE CRUD ROUTES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/resources
 * @desc    Get all resources with filters and pagination
 * @access  Public
 * @query   faculty, year, semester, module, type, search, sort, page, limit
 */
router.get('/', getResources);

/**
 * @route   GET /api/resources/:id
 * @desc    Get single resource by ID with full details
 * @access  Public
 */
router.get('/:id', getResource);

/**
 * @route   POST /api/resources
 * @desc    Upload a new resource
 * @access  Private (requires authentication)
 * @body    title, description, type, faculty, year, semester, module, isPremium, price, moduleTags, file
 */
router.post('/',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadResource
);

/**
 * @route   POST /api/resources/:id/download
 * @desc    Download a resource (increments download count)
 * @access  Private (requires authentication)
 */
router.post('/:id/download', protect, downloadResource);

/**
 * @route   POST /api/resources/:id/rate
 * @desc    Rate a resource (1-5 stars)
 * @access  Private (requires authentication)
 * @body    rating (number 1-5)
 */
router.post('/:id/rate', protect, rateResource);

/**
 * @route   POST /api/resources/:id/report
 * @desc    Report a resource for review
 * @access  Private (requires authentication)
 * @body    reason (string)
 */
router.post('/:id/report', protect, reportResource);

/**
 * @route   POST /api/resources/:id/version
 * @desc    Upload a new version of an existing resource
 * @access  Private (requires authentication & ownership)
 * @body    file, versionNotes (optional)
 */
router.post('/:id/version',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadVersion
);

// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLING MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════

// Catch-all for undefined routes within /api/resources
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource route not found: ${req.method} ${req.originalUrl}`,
  });
});

module.exports = router;