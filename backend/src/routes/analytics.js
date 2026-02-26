const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Question = require('../models/Question');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect, admin } = require('../middleware/auth');

// Public analytics
router.get('/summary', async (req, res) => {
  try {
    const [totalResources, totalQuestions, totalUsers, totalTransactions] = await Promise.all([
      Resource.countDocuments({ status: 'approved' }),
      Question.countDocuments({ status: 'active' }),
      User.countDocuments(),
      Transaction.countDocuments({ status: 'success' }),
    ]);
    const topResources = await Resource.find({ status: 'approved' }).sort({ downloads: -1 }).limit(5).select('title downloads trustScore module');
    const topContributors = await User.find().sort({ points: -1 }).limit(5).select('name points badges faculty');
    res.json({ success: true, totalResources, totalQuestions, totalUsers, totalTransactions, topResources, topContributors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin analytics
router.get('/admin', protect, admin, async (req, res) => {
  try {
    const [resources, questions, users, revenue] = await Promise.all([
      Resource.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Question.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Transaction.aggregate([{ $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    ]);
    // Resources by type
    const byType = await Resource.aggregate([{ $match: { status: 'approved' } }, { $group: { _id: '$type', count: { $sum: 1 }, downloads: { $sum: '$downloads' } } }]);
    // Recent activity (last 7 days)
    const last7days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentResources = await Resource.countDocuments({ createdAt: { $gte: last7days } });
    const recentQuestions = await Question.countDocuments({ createdAt: { $gte: last7days } });
    const recentUsers = await User.countDocuments({ createdAt: { $gte: last7days } });
    res.json({ success: true, resources, questions, users, revenue, byType, recentActivity: { resources: recentResources, questions: recentQuestions, users: recentUsers } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Exam pattern analysis for a resource
router.get('/exam-pattern/:resourceId', protect, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
    // Simulated analysis based on metadata
    const analysis = {
      frequentTopics: [
        { topic: 'Data Structures', frequency: 45 },
        { topic: 'Algorithm Complexity', frequency: 38 },
        { topic: 'Sorting Algorithms', frequency: 32 },
        { topic: 'Graph Theory', frequency: 25 },
        { topic: 'Dynamic Programming', frequency: 20 },
      ],
      questionFormats: [
        { format: 'Multiple Choice', count: 40 },
        { format: 'Short Answer', count: 25 },
        { format: 'Essay', count: 15 },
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
});

module.exports = router;
