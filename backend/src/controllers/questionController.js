const Question = require('../models/Question');
const User     = require('../models/User');

// ─── Helper ────────────────────────────────────────────────────────────────

/**
 * Find questions with titles or content that share significant words
 * with the given title — used for duplicate detection.
 */
const findSimilarQuestions = async (title) => {
  const words = title.toLowerCase().split(' ').filter((w) => w.length > 3);
  if (!words.length) return [];

  const regex = words.map((w) => new RegExp(w, 'i'));
  return Question.find({
    $or: [{ title: { $in: regex } }, { content: { $in: regex } }],
    status: 'active',
  })
    .select('title module')
    .limit(3);
};

// ─── Controllers ───────────────────────────────────────────────────────────

// @desc    Get all active questions (with optional filters)
// @route   GET /api/questions
// @access  Public
exports.getQuestions = async (req, res) => {
  try {
    const { module, faculty, year, page = 1, limit = 10 } = req.query;

    const filter = { status: 'active' };
    if (module)  filter.module  = new RegExp(module,  'i');
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (year)    filter.year    = year;

    const total     = await Question.countDocuments(filter);
    const questions = await Question.find(filter)
      .populate('author', 'name points badges')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    res.json({
      success: true,
      questions,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get a single question (increments view count)
// @route   GET /api/questions/:id
// @access  Public
exports.getQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('author',          'name points badges faculty')
      .populate('answers.author',  'name points badges');

    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }
    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create a question (checks for duplicates first)
// @route   POST /api/questions
// @access  Private
exports.createQuestion = async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;

    const similar = await findSimilarQuestions(title);
    if (similar.length > 0) {
      return res.status(200).json({
        success:   true,
        hasSimilar: true,
        similar,
        message:   'Similar questions found. Consider checking them first.',
      });
    }

    const question = await Question.create({
      title, content, module, faculty, year, moduleTags,
      author: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });

    res.status(201).json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Force-create a question (user acknowledged duplicate warning)
// @route   POST /api/questions/force
// @access  Private
exports.forceCreateQuestion = async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;

    const question = await Question.create({
      title, content, module, faculty, year, moduleTags,
      author: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });

    res.status(201).json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Add an answer to a question
// @route   POST /api/questions/:id/answers
// @access  Private
exports.addAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    question.answers.push({ content: req.body.content, author: req.user._id });
    await question.save();

    // Award points for answering
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 15 } });

    await question.populate('answers.author', 'name points badges');
    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Mark an answer as the best answer
// @route   PUT /api/questions/:id/answers/:answerId/best
// @access  Private (question author only)
exports.markBestAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the question author can mark the best answer',
      });
    }

    question.answers.forEach((a) => {
      a.isBestAnswer = a._id.toString() === req.params.answerId;
    });
    await question.save();

    // Award extra points to the author of the best answer
    const best = question.answers.find(
      (a) => a._id.toString() === req.params.answerId
    );
    if (best) {
      await User.findByIdAndUpdate(best.author, { $inc: { points: 25 } });
    }

    res.json({ success: true, question });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upvote (or remove upvote from) a question
// @route   POST /api/questions/:id/upvote
// @access  Private
exports.upvoteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const idx = question.upvotes.indexOf(req.user._id);
    if (idx === -1) question.upvotes.push(req.user._id);
    else            question.upvotes.splice(idx, 1);

    await question.save();
    res.json({ success: true, upvotes: question.upvotes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Upvote (or remove upvote from) an answer
// @route   POST /api/questions/:id/answers/:answerId/upvote
// @access  Private
exports.upvoteAnswer = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const answer = question.answers.id(req.params.answerId);
    if (!answer) {
      return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    const idx = answer.upvotes.indexOf(req.user._id);
    if (idx === -1) answer.upvotes.push(req.user._id);
    else            answer.upvotes.splice(idx, 1);

    await question.save();
    res.json({ success: true, upvotes: answer.upvotes.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Report a question
// @route   POST /api/questions/:id/report
// @access  Private
exports.reportQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    question.reports.push({ user: req.user._id, reason: req.body.reason });
    await question.save();

    res.json({ success: true, message: 'Report submitted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
