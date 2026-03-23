const mongoose = require('mongoose');
const Question = require('../models/Question');
const User = require('../models/User');

// =========================
// Helper: Find similar questions
// =========================
const findSimilarQuestions = async (title = '') => {
  const words = title
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(' ')
    .filter((w) => w.length > 3);

  if (!words.length) return [];

  const regexConditions = words.flatMap((w) => [
    { title: { $regex: w, $options: 'i' } },
    { content: { $regex: w, $options: 'i' } },
  ]);

  return await Question.find({
    status: 'active',
    $or: regexConditions,
  })
    .select('title module faculty year createdAt')
    .limit(3);
};

// =========================
// Helper: award best answer points safely
// =========================
const rewardBestAnswerIfChanged = async (question, previousBestAnswerId, newBestAnswer) => {
  if (!newBestAnswer) return;

  const newBestId = newBestAnswer._id.toString();
  const oldBestId = previousBestAnswerId ? previousBestAnswerId.toString() : null;

  // reward only if best answer changed
  if (oldBestId === newBestId) return;

  await User.findByIdAndUpdate(newBestAnswer.author, {
    $inc: { points: 25 },
    $push: {
      badges: {
        name: 'Best Answer',
        icon: '🎖️',
        earnedAt: new Date(),
      },
    },
  });
};

// =========================
// Helper: Recalculate best answer automatically
// =========================
const recalculateBestAnswer = async (question) => {
  if (!question || !question.answers) return;

  const previousBest = question.answers.find((a) => a.isBestAnswer);
  const previousBestAnswerId = previousBest ? previousBest._id : null;

  question.answers.forEach((answer) => {
    answer.isBestAnswer = false;
  });

  if (question.answers.length < 3) {
    return;
  }

  let bestAnswer = null;
  let maxLikes = -1;

  for (const answer of question.answers) {
    const likeCount = answer.upvotes ? answer.upvotes.length : 0;

    if (likeCount > maxLikes) {
      maxLikes = likeCount;
      bestAnswer = answer;
    } else if (likeCount === maxLikes && bestAnswer) {
      if (new Date(answer.createdAt) < new Date(bestAnswer.createdAt)) {
        bestAnswer = answer;
      }
    }
  }

  if (bestAnswer) {
    bestAnswer.isBestAnswer = true;
    await rewardBestAnswerIfChanged(question, previousBestAnswerId, bestAnswer);
  }
};

// =========================
// Get all questions
// =========================
exports.getQuestions = async (req, res) => {
  try {
    const { module, faculty, year, page = 1, limit = 10, search = '' } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 10, 1);

    const filter = { status: 'active' };

    if (module) filter.module = new RegExp(module, 'i');
    if (faculty) filter.faculty = new RegExp(faculty, 'i');
    if (year) filter.year = Number(year);

    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { content: { $regex: search.trim(), $options: 'i' } },
        { module: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const total = await Question.countDocuments(filter);

    const questions = await Question.find(filter)
      .populate('author', 'name points badges faculty year role')
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum);

    res.json({
      success: true,
      questions,
      total,
      currentPage: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch questions',
    });
  }
};

// =========================
// Get single question
// =========================
exports.getQuestion = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question ID',
      });
    }

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role');

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    res.json({
      success: true,
      question,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch question',
    });
  }
};

// =========================
// Create question with duplicate check
// =========================
exports.createQuestion = async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;

    if (!title || !content || !module) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and module are required',
      });
    }

    if (title.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Title must be at least 10 characters',
      });
    }

    if (content.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Question content must be at least 20 characters',
      });
    }

    const similar = await findSimilarQuestions(title);

    if (similar.length > 0) {
      return res.status(200).json({
        success: true,
        hasSimilar: true,
        similar,
        message: 'Similar questions found. Consider checking them first.',
      });
    }

    const question = await Question.create({
      title: title.trim(),
      content: content.trim(),
      module: module.trim(),
      faculty: faculty ? faculty.trim() : '',
      year: year ? Number(year) : undefined,
      moduleTags: Array.isArray(moduleTags) ? moduleTags : [],
      author: req.user._id,
      similarQuestions: similar.map((q) => q._id),
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points: 5 },
    });

    const populatedQuestion = await Question.findById(question._id).populate(
      'author',
      'name points badges faculty year role'
    );

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      question: populatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to create question',
    });
  }
};

// =========================
// Force create question
// =========================
exports.forceCreateQuestion = async (req, res) => {
  try {
    const { title, content, module, faculty, year, moduleTags } = req.body;

    if (!title || !content || !module) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and module are required',
      });
    }

    if (title.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Title must be at least 10 characters',
      });
    }

    if (content.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Question content must be at least 20 characters',
      });
    }

    const similar = await findSimilarQuestions(title);

    const question = await Question.create({
      title: title.trim(),
      content: content.trim(),
      module: module.trim(),
      faculty: faculty ? faculty.trim() : '',
      year: year ? Number(year) : undefined,
      moduleTags: Array.isArray(moduleTags) ? moduleTags : [],
      author: req.user._id,
      similarQuestions: similar.map((q) => q._id),
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points: 5 },
    });

    const populatedQuestion = await Question.findById(question._id).populate(
      'author',
      'name points badges faculty year role'
    );

    res.status(201).json({
      success: true,
      message: 'Question created successfully',
      question: populatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to force create question',
    });
  }
};

// =========================
// Add answer
// =========================
exports.addAnswer = async (req, res) => {
  try {
    const { content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question ID',
      });
    }

    if (!content || content.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Answer must be at least 10 characters',
      });
    }

    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    if (question.isClosed) {
      return res.status(400).json({
        success: false,
        message: 'This question is closed',
      });
    }

    if (question.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This question is not available for answering',
      });
    }

    if (question.answers.length >= 10) {
      return res.status(400).json({
        success: false,
        message: 'This question already has the maximum of 10 answers',
      });
    }

    question.answers.push({
      content: content.trim(),
      author: req.user._id,
    });

    await recalculateBestAnswer(question);
    await question.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points: 15 },
    });

    const updatedQuestion = await Question.findById(req.params.id)
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role');

    res.json({
      success: true,
      message: 'Answer added successfully',
      question: updatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to add answer',
    });
  }
};

// =========================
// Delete answer (only owner)
// =========================
exports.deleteAnswer = async (req, res) => {
  try {
    const { id, answerId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(answerId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID provided',
      });
    }

    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    const answer = question.answers.id(answerId);

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found',
      });
    }

    if (answer.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can delete only your own answer',
      });
    }

    question.answers.pull(answerId);

    await recalculateBestAnswer(question);
    await question.save();

    const updatedQuestion = await Question.findById(id)
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role');

    res.json({
      success: true,
      message: 'Answer deleted successfully',
      question: updatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to delete answer',
    });
  }
};

// =========================
// Auto best answer only
// =========================
exports.markBestAnswer = async (req, res) => {
  return res.status(400).json({
    success: false,
    message: 'Best answer is selected automatically based on answer likes',
  });
};

// =========================
// Like question
// =========================
exports.upvoteQuestion = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question ID',
      });
    }

    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    if (question.author.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot like your own question',
      });
    }

    const existingIndex = question.upvotes.findIndex(
      (userId) => userId.toString() === req.user._id.toString()
    );

    let message = '';

    if (existingIndex === -1) {
      question.upvotes.push(req.user._id);
      message = 'Question liked successfully';
    } else {
      question.upvotes.splice(existingIndex, 1);
      message = 'Question like removed successfully';
    }

    await question.save();

    const updatedQuestion = await Question.findById(req.params.id)
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role');

    res.json({
      success: true,
      message,
      likes: question.upvotes.length,
      upvotes: question.upvotes.length,
      question: updatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to update question like',
    });
  }
};

// =========================
// Like answer
// =========================
exports.upvoteAnswer = async (req, res) => {
  try {
    const { id, answerId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(answerId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID provided',
      });
    }

    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    const answer = question.answers.id(answerId);

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found',
      });
    }

    if (answer.author.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot like your own answer',
      });
    }

    const existingIndex = answer.upvotes.findIndex(
      (userId) => userId.toString() === req.user._id.toString()
    );

    let message = '';

    if (existingIndex === -1) {
      answer.upvotes.push(req.user._id);
      message = 'Answer liked successfully';
    } else {
      answer.upvotes.splice(existingIndex, 1);
      message = 'Answer like removed successfully';
    }

    await recalculateBestAnswer(question);
    await question.save();

    const updatedQuestion = await Question.findById(id)
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role');

    res.json({
      success: true,
      message,
      likes: answer.upvotes.length,
      upvotes: answer.upvotes.length,
      question: updatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to update answer like',
    });
  }
};

// =========================
// Report question
// =========================
exports.reportQuestion = async (req, res) => {
  try {
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question ID',
      });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Report reason is required',
      });
    }

    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    const alreadyReported = question.reports.some(
      (report) => report.user.toString() === req.user._id.toString()
    );

    if (alreadyReported) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this question',
      });
    }

    question.reports.push({
      user: req.user._id,
      reason: reason.trim(),
    });

    await question.save();

    res.json({
      success: true,
      message: 'Report submitted successfully',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to report question',
    });
  }
};