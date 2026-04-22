const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const { discussionUpload, handleDiscussionUploadError } = require('../middleware/discussionUpload');
const {
  getDiscussions,
  createDiscussion,
  replyToDiscussion,
  deleteDiscussion,
} = require('../controllers/discussionController');

const uploadFields = discussionUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
]);

router.get('/', protect, getDiscussions);
router.post('/', protect, uploadFields, handleDiscussionUploadError, createDiscussion);
router.post('/:id/replies', protect, uploadFields, handleDiscussionUploadError, replyToDiscussion);
router.delete('/:id', protect, admin, deleteDiscussion);

module.exports = router;
