const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
  getQuestions,
  getQuestion,
  createQuestion,
  forceCreateQuestion,
  addAnswer,
  deleteAnswer,
  markBestAnswer,
  upvoteQuestion,
  upvoteAnswer,
  reportQuestion,
} = require('../controllers/questionController');

// IMPORTANT: /force must come before /:id
router.post('/force', protect, forceCreateQuestion);

router.get('/', getQuestions);
router.get('/:id', getQuestion);
router.post('/', protect, createQuestion);

router.post('/:id/answers', protect, addAnswer);
router.delete('/:id/answers/:answerId', protect, deleteAnswer);
router.put('/:id/answers/:answerId/best', protect, markBestAnswer);
router.post('/:id/answers/:answerId/upvote', protect, upvoteAnswer);

router.post('/:id/upvote', protect, upvoteQuestion);
router.post('/:id/report', protect, reportQuestion);

module.exports = router;