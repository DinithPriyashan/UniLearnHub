const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const upload  = require('../middleware/upload');
const {
  getResources,
  getResource,
  uploadResource,
  suggestResourceTags,
  downloadResource,
  rateResource,
  reportResource,
  uploadVersion,
} = require('../controllers/resourceController');

// Note: /suggest-tags must come BEFORE /:id to avoid route collision
router.post('/suggest-tags', protect, suggestResourceTags);

router.get('/',    getResources);
router.get('/:id', getResource);
router.post('/',   protect, upload.single('file'), uploadResource);

router.post('/:id/download', protect, downloadResource);
router.post('/:id/rate',     protect, rateResource);
router.post('/:id/report',   protect, reportResource);
router.post('/:id/version',  protect, upload.single('file'), uploadVersion);

module.exports = router;
