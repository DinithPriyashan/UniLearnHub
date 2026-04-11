const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');

const {
  getQuestions,
  getQuestion,
  createQuestion,
  forceCreateQuestion,
  addAnswer,
  submitMcqAnswer,
  markBestAnswer,
  upvoteQuestion,
  upvoteAnswer,
  reportQuestion,
  deleteAnswer,
  deleteQuestion,
  toggleUrgent,
} = require('../controllers/questionController');

// /force must come before /:id
router.post('/force', protect, upload.array('images', 4), handleUploadError, forceCreateQuestion);

router.get('/', getQuestions);
router.get('/:id', getQuestion);
router.post('/', protect, upload.array('images', 4), handleUploadError, createQuestion);

router.delete('/:id', protect, deleteQuestion);

router.post('/:id/answers', protect, addAnswer);
router.post('/:id/mcq-answer', protect, submitMcqAnswer);

router.delete('/:id/answers/:answerId', protect, deleteAnswer);
router.put('/:id/answers/:answerId/best', protect, markBestAnswer);
router.post('/:id/answers/:answerId/upvote', protect, upvoteAnswer);
router.post('/:id/upvote', protect, upvoteQuestion);
router.post('/:id/report', protect, reportQuestion);
router.put('/:id/urgent', protect, toggleUrgent);

module.exports = router;