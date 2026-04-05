const express  = require('express');
const router   = express.Router();
const Question = require('../models/Question');
const User     = require('../models/User');
const { protect }          = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// Check for similar questions
const findSimilar = async (title) => {
  const words = title.toLowerCase().split(' ').filter(w => w.length > 3);
  if (!words.length) return [];
  const regex = words.map(w => new RegExp(w, 'i'));
  return await Question.find({
    $or: [{ title: { $in: regex } }, { content: { $in: regex } }],
    status: 'active',
  }).select('title module').limit(3);
};

// GET all questions
router.get('/', async (req, res) => {
  try {
    const { module, faculty, year, page = 1, limit = 10 } = req.query;
    const filter = { status: 'active' };
    if (module) filter.module = new RegExp(module, 'i');
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (year)   filter.year = year;
    const total     = await Question.countDocuments(filter);
    const questions = await Question.find(filter)
      .populate('author', 'name points badges')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));
    res.json({ success: true, questions, total, pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET single question
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('author', 'name points badges faculty')
      .populate('answers.author', 'name points badges');
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });
    res.json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST create question (with duplicate check)
router.post('/', protect, async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;
    const similar = await findSimilar(title);
    if (similar.length > 0) {
      return res.json({ success: true, hasSimilar: true, similar });
    }
    const question = await Question.create({ title, content, module, faculty, year, moduleTags, author: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });
    res.status(201).json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST force create
router.post('/force', protect, async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;
    const question = await Question.create({ title, content, module, faculty, year, moduleTags, author: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });
    res.status(201).json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST add answer — notifies question author
router.post('/:id/answers', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Not found' });
    question.answers.push({ content: req.body.content, author: req.user._id });
    await question.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 15 } });
    await question.populate('answers.author', 'name points badges');

    // Notify question author (not if they answered their own question)
    if (question.author.toString() !== req.user._id.toString()) {
      await sendNotification(
        question.author,
        `💬 ${req.user.name} answered your question: "${question.title}"`,
        'answer_received',
        `/questions/${question._id}`
      );
    }

    res.json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PUT mark best answer — notifies answer author
router.put('/:id/answers/:answerId/best', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Not found' });
    if (question.author.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Only the question author can mark a best answer' });

    question.answers.forEach(a => { a.isBestAnswer = a._id.toString() === req.params.answerId; });
    await question.save();

    const best = question.answers.find(a => a._id.toString() === req.params.answerId);
    if (best) {
      await User.findByIdAndUpdate(best.author, { $inc: { points: 25 } });
      // Notify the best answer author (not if they're the question asker)
      if (best.author.toString() !== req.user._id.toString()) {
        await sendNotification(
          best.author,
          `🏆 Your answer was marked as the best answer on: "${question.title}" (+25 points!)`,
          'best_answer',
          `/questions/${question._id}`
        );
      }
    }

    res.json({ success: true, question });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST upvote question
router.post('/:id/upvote', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    const idx = question.upvotes.indexOf(req.user._id);
    if (idx === -1) question.upvotes.push(req.user._id);
    else            question.upvotes.splice(idx, 1);
    await question.save();
    res.json({ success: true, upvotes: question.upvotes.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST upvote answer
router.post('/:id/answers/:answerId/upvote', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    const answer   = question.answers.id(req.params.answerId);
    if (!answer) return res.status(404).json({ success: false, message: 'Answer not found' });
    const idx = answer.upvotes.indexOf(req.user._id);
    if (idx === -1) answer.upvotes.push(req.user._id);
    else            answer.upvotes.splice(idx, 1);
    await question.save();
    res.json({ success: true, upvotes: answer.upvotes.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST report question
router.post('/:id/report', protect, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Not found' });
    question.reports.push({ user: req.user._id, reason: req.body.reason });
    await question.save();
    res.json({ success: true, message: 'Report submitted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;