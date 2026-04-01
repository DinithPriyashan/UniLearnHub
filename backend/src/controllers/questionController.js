const mongoose = require('mongoose');
const Question = require('../models/Question');
const User = require('../models/User');
const { notifyNewQandA } = require('./notificationController');

// =========================
// Helpers
// =========================
const MODULE_REGEX = /^[A-Z][A-Za-z0-9]{5}$/;

const isValidModuleCode = (module = '') => MODULE_REGEX.test(module.trim());

const normalizeMcqOptions = (options = []) => {
  if (!Array.isArray(options)) return [];

  return options
    .map((opt) => {
      if (typeof opt === 'object' && opt !== null) {
        return { text: String(opt.text || '').trim() };
      }
      return { text: String(opt || '').trim() };
    })
    .filter((opt) => opt.text);
};

const validateQuestionPayload = ({
  title,
  content,
  module,
  questionType,
  mcqOptions = [],
  minTitle = 10,
  minContent = 20,
}) => {
  if (!title || !content || !module || !questionType) {
    return 'Title, content, module, and question type are required';
  }

  if (title.trim().length < minTitle) {
    return `Title must be at least ${minTitle} characters`;
  }

  if (content.trim().length < minContent) {
    return `Question content must be at least ${minContent} characters`;
  }

  if (!isValidModuleCode(module)) {
    return 'Module must be exactly 6 characters and start with a capital letter (example: IT3030)';
  }

  if (!['essay', 'mcq', 'multiple_choice_question'].includes(questionType)) {
    return 'Question type must be either essay, mcq, or multiple_choice_question';
  }

  if (questionType === 'mcq' || questionType === 'multiple_choice_question') {
    const cleanOptions = normalizeMcqOptions(mcqOptions);

    if (cleanOptions.length !== 4) {
      return 'MCQ questions must have exactly 4 answer options';
    }

    const hasShortOption = cleanOptions.some((opt) => opt.text.length < 1);
    if (hasShortOption) {
      return 'All MCQ options are required';
    }

    const uniqueTexts = new Set(
      cleanOptions.map((opt) => opt.text.toLowerCase())
    );

    if (uniqueTexts.size !== 4) {
      return 'MCQ options must be different from each other';
    }
  }

  return null;
};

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
    .select('title module faculty year createdAt questionType')
    .limit(3);
};

// =========================
// Helper: award best answer points safely
// =========================
const rewardBestAnswerIfChanged = async (question, previousBestAnswerId, newBestAnswer) => {
  if (!newBestAnswer) return;

  const newBestId = newBestAnswer._id.toString();
  const oldBestId = previousBestAnswerId ? previousBestAnswerId.toString() : null;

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

  if (question.answers.length < 3) return;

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
    const {
      module,
      faculty,
      year,
      page = 1,
      limit = 10,
      search = '',
      questionType,
    } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 10, 1);

    const filter = { status: 'active' };

    if (module && module.trim()) {
      filter.module = { $regex: module.trim(), $options: 'i' };
    }

    if (faculty && faculty.trim()) {
      filter.faculty = faculty.trim();
    }

    if (year) {
      filter.year = Number(year);
    }

    if (questionType && ['essay', 'mcq', 'multiple_choice_question'].includes(questionType)) {
      filter.questionType = questionType;
    }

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
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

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

// Create question with duplicate check
exports.createQuestion = async (req, res) => {
  try {
    const {
      title,
      content,
      module,
      faculty,
      year,
      moduleTags,
      questionType,
      mcqOptions,
    } = req.body;

    const validationError = validateQuestionPayload({
      title,
      content,
      module,
      questionType,
      mcqOptions,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const similar = await findSimilarQuestions(title);

    const cleanOptions =
      questionType === 'mcq' || questionType === 'multiple_choice_question'
        ? normalizeMcqOptions(mcqOptions)
        : [];

    const question = await Question.create({
      title: title.trim(),
      content: content.trim(),
      module: module.trim().toUpperCase(),
      faculty: faculty ? faculty.trim() : '',
      year: year ? Number(year) : undefined,
      moduleTags: Array.isArray(moduleTags) ? moduleTags : [],
      questionType,
      mcqOptions: cleanOptions,
      author: req.user._id,
      similarQuestions: similar.map((q) => q._id),
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });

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
    const {
      title,
      content,
      module,
      faculty,
      year,
      moduleTags,
      questionType,
      mcqOptions,
    } = req.body;

    const validationError = validateQuestionPayload({
      title,
      content,
      module,
      questionType,
      mcqOptions,
      minTitle: 20,
      minContent: 40,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const similar = await findSimilarQuestions(title);
    const cleanOptions = questionType === 'mcq' || questionType === 'multiple_choice_question'
     ? normalizeMcqOptions(mcqOptions) : [];

    const question = await Question.create({
      title: title.trim(),
      content: content.trim(),
      module: module.trim().toUpperCase(),
      faculty: faculty ? faculty.trim() : '',
      year: year ? Number(year) : undefined,
      moduleTags: Array.isArray(moduleTags) ? moduleTags : [],
      questionType,
      mcqOptions: cleanOptions,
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
// Delete question (only owner)
// =========================
exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question ID',
      });
    }

    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can delete only your own question',
      });
    }

    await Question.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to delete question',
    });
  }
};

// =========================
// Add answer (essay only)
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

    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found',
      });
    }

    if (question.questionType === 'mcq' ||
      question.questionType === 'multiple_choice_question') {
      return res.status(400).json({
        success: false,
        message: 'MCQ questions do not accept long text answers. Please select one option.',
      });
    }

    if (!content || content.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Answer must be at least 50 characters',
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

    if (question.answers.length >= 5) {
      return res.status(400).json({
        success: false,
        message: 'This question already has the maximum of 5 answers',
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
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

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
// Submit MCQ answer
// =========================
exports.submitMcqAnswer = async (req, res) => {
  try {
    const { selectedOptions = [] } = req.body;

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

    if (
      question.questionType !== 'mcq' &&
      question.questionType !== 'multiple_choice_question'
    ) {
      return res.status(400).json({
        success: false,
        message: 'This is not an MCQ question',
      });
    }

    if (!Array.isArray(selectedOptions) || selectedOptions.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one answer',
      });
    }

    const validOptionTexts = (question.mcqOptions || []).map((opt) => opt.text);

    const cleanedSelections = selectedOptions
      .map((opt) => String(opt).trim())
      .filter((opt) => validOptionTexts.includes(opt));

    if (cleanedSelections.length < 1) {
      return res.status(400).json({
        success: false,
        message: 'Selected answers are invalid',
      });
    }

    if (question.questionType === 'mcq' && cleanedSelections.length !== 1) {
      return res.status(400).json({
        success: false,
        message: 'Please select only one answer for MCQ questions',
      });
    }

    if (question.questionType === 'multiple_choice_question') {
      const uniqueSelections = new Set(
        cleanedSelections.map((opt) => opt.toLowerCase())
      );

      if (uniqueSelections.size !== cleanedSelections.length) {
        return res.status(400).json({
          success: false,
          message: 'Duplicate selected answers are not allowed',
        });
      }
    }

    // Allow only one answer per user
    const alreadyAnswered = question.mcqResponses.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyAnswered) {
      return res.status(400).json({
        success: false,
        message: 'You have already answered this question. Only one submission is allowed.',
      });
    }

    if (question.questionType === 'mcq') {
      question.mcqResponses.push({
        user: req.user._id,
        selectedOption: cleanedSelections[0],
        selectedOptions: [],
      });
    } else {
      question.mcqResponses.push({
        user: req.user._id,
        selectedOption: null,
        selectedOptions: cleanedSelections,
      });
    }

    await question.save();

    let points = 5;

    const correctAnswers = (question.mcqOptions || [])
      .filter((opt) => opt.correct)
      .map((opt) => opt.text);

    const isCorrect =
      cleanedSelections.every((opt) => correctAnswers.includes(opt)) &&
      cleanedSelections.length === correctAnswers.length;

    if (isCorrect) {
      points += 5;
    }

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { points },
    });

    const updatedQuestion = await Question.findById(req.params.id)
      .populate('author', 'name points badges faculty year role')
      .populate('answers.author', 'name points badges faculty year role')
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

    res.json({
      success: true,
      message: isCorrect
        ? `Correct! +${points} points`
        : `Answer submitted successfully! +${points} points`,
      question: updatedQuestion,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to submit MCQ answer',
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
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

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
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

    res.json({
      success: true,
      message,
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
      .populate('answers.comments.author', 'name points badges faculty year role')
      .populate('mcqResponses.user', 'name');

    res.json({
      success: true,
      message,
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

    question.status = 'reported';
    await question.save();

    res.json({
      success: true,
      message: 'Question reported successfully',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Failed to report question',
    });
  }
};

