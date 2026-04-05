const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { discussionUpload, handleDiscussionUploadError } = require('../middleware/discussionUpload');
const {
  getDiscussions,
  createDiscussion,
  replyToDiscussion,
} = require('../controllers/discussionController');

const uploadFields = discussionUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
]);

router.get('/', protect, getDiscussions);
router.post('/', protect, uploadFields, handleDiscussionUploadError, createDiscussion);
router.post('/:id/replies', protect, uploadFields, handleDiscussionUploadError, replyToDiscussion);

module.exports = router;
