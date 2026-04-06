const express = require('express');
const router  = express.Router();
const { protect }                = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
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

// /suggest-tags must be declared BEFORE /:id to avoid route collision
router.post('/suggest-tags', protect, suggestResourceTags);

router.get('/',    getResources);
router.get('/:id', getResource);

// upload.single('file') runs multer, handleUploadError catches multer errors cleanly
router.post('/',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadResource
);

router.post('/:id/download', protect, downloadResource);
router.post('/:id/rate',     protect, rateResource);
router.post('/:id/report',   protect, reportResource);

router.post('/:id/version',
  protect,
  upload.single('file'),
  handleUploadError,
  uploadVersion
);

module.exports = router;
