const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { discussionUpload, handleDiscussionUploadError } = require('../middleware/discussionUpload');
const {
  getDiscussions,
  createDiscussion,
  replyToDiscussion,
  updateDiscussion,
  deleteDiscussion,
  deleteReply,
} = require('../controllers/discussionController');

const uploadFields = discussionUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'audio', maxCount: 1 },
]);

router.get('/', protect, getDiscussions);
router.post('/', protect, uploadFields, handleDiscussionUploadError, createDiscussion);
router.put('/:id', protect, updateDiscussion);
router.delete('/:id', protect, deleteDiscussion);
router.post('/:id/replies', protect, uploadFields, handleDiscussionUploadError, replyToDiscussion);
router.delete('/:id/replies/:replyId', protect, deleteReply);

module.exports = router;
