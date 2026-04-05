const Resource    = require('../models/Resource');
const Question    = require('../models/Question');
const User        = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Public summary — totals, top resources, top contributors
// @route   GET /api/analytics/summary
// @access  Public
exports.getSummary = async (req, res) => {
  try {
    const [totalResources, totalQuestions, totalUsers, totalTransactions] =
      await Promise.all([
        Resource.countDocuments({ status: 'approved' }),
        Question.countDocuments({ status: 'active' }),
        User.countDocuments(),
        Transaction.countDocuments({ status: 'success' }),
      ]);

    const topResources = await Resource.find({ status: 'approved' })
      .sort({ downloads: -1 })
      .limit(5)
      .select('title downloads trustScore module');

    const type = req.query.type;
    let sortOption = { points: -1 };
    if (type === 'active_participants') {
      sortOption = { urgentAnswersCount: -1, points: -1 };
    }

    const topContributors = await User.find()
      .sort(sortOption)
      .limit(20)
      .select('name points badges faculty urgentAnswersCount');

    res.json({
      success: true,
      totalResources,
      totalQuestions,
      totalUsers,
      totalTransactions,
      topResources,
      topContributors,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Admin-level analytics — aggregations, recent activity, revenue
// @route   GET /api/analytics/admin
// @access  Admin
exports.getAdminAnalytics = async (req, res) => {
  try {
    const [resources, questions, users, revenue] = await Promise.all([
      Resource.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Question.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      Transaction.aggregate([
        { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
    ]);

    // Resources broken down by type
    const byType = await Resource.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$type', count: { $sum: 1 }, downloads: { $sum: '$downloads' } } },
    ]);

    // Activity in the last 7 days
    const since7days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [recentResources, recentQuestions, recentUsers] = await Promise.all([
      Resource.countDocuments({ createdAt: { $gte: since7days } }),
      Question.countDocuments({ createdAt: { $gte: since7days } }),
      User.countDocuments({ createdAt: { $gte: since7days } }),
    ]);

    res.json({
      success: true,
      resources,
      questions,
      users,
      revenue,
      byType,
      recentActivity: {
        resources: recentResources,
        questions: recentQuestions,
        users:     recentUsers,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Analyse exam patterns for a past-paper resource
// @route   GET /api/analytics/exam-pattern/:resourceId
// @access  Private
exports.getExamPattern = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    // Simulated analysis — in production this would process the actual file
    const analysis = {
      frequentTopics: [
        { topic: 'Data Structures',      frequency: 45 },
        { topic: 'Algorithm Complexity', frequency: 38 },
        { topic: 'Sorting Algorithms',   frequency: 32 },
        { topic: 'Graph Theory',         frequency: 25 },
        { topic: 'Dynamic Programming',  frequency: 20 },
      ],
      questionFormats: [
        { format: 'Multiple Choice', count: 40 },
        { format: 'Short Answer',    count: 25 },
        { format: 'Essay',           count: 15 },
        { format: 'Problem Solving', count: 20 },
      ],
      analyzedAt: new Date(),
    };

    resource.examPatternAnalysis = analysis;
    await resource.save();

    res.json({ success: true, analysis });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
