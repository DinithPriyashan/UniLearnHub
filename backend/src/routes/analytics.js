const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Resource = require('../models/Resource');
const User = require('../models/User');
const Question = require('../models/Question');

// ═══════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/analytics/admin
 * @desc    Get admin dashboard analytics
 * @access  Private (Admin)
 */
router.get('/admin', protect, async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // ── Recent activity (last 7 days) ──────────────────────────────────────
    const [recentResources, recentQuestions, recentUsers] = await Promise.all([
      Resource.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Question.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ]);

    // ── Resources by type ──────────────────────────────────────────────────
    const byType = await Resource.aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          downloads: { $sum: { $ifNull: ['$downloadCount', 0] } },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // ── Users by role ──────────────────────────────────────────────────────
    const users = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // ── Revenue from orders / cart purchases ───────────────────────────────
    let revenue = [];
    try {
      // Try to load Order model — if it doesn't exist yet, skip gracefully
      const Order = require('../models/Order');
      revenue = await Order.aggregate([
        {
          $group: {
            _id: '$status',
            total: { $sum: { $ifNull: ['$amount', 0] } },
            count: { $sum: 1 },
          },
        },
      ]);
    } catch {
      // Order model not found — return empty array so dashboard still works
      revenue = [];
    }

    // ── Overall totals ─────────────────────────────────────────────────────
    const [totalResources, totalUsers, totalQuestions, pendingResources] = await Promise.all([
      Resource.countDocuments(),
      User.countDocuments(),
      Question.countDocuments(),
      Resource.countDocuments({ status: 'pending' }),
    ]);

    res.json({
      recentActivity: {
        resources: recentResources,
        questions: recentQuestions,
        users:     recentUsers,
      },
      totals: {
        resources: totalResources,
        users:     totalUsers,
        questions: totalQuestions,
        pending:   pendingResources,
      },
      byType,
      users,
      revenue,
    });

  } catch (error) {
    console.error('❌ Admin analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch analytics', error: error.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// EXAM PATTERN ANALYSIS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/analytics/exam-pattern/:resourceId
 * @desc    Get exam pattern analysis for a resource
 * @access  Private
 */
router.get('/exam-pattern/:resourceId', protect, async (req, res) => {
  try {
    const { resourceId } = req.params;

    const resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.type !== 'past_paper') {
      return res.status(400).json({
        message: 'Exam pattern analysis is only available for past papers',
      });
    }

    const relatedPapers = await Resource.find({
      module:   resource.module,
      type:     'past_paper',
      faculty:  resource.faculty,
      status:   'approved',
    })
      .sort({ year: -1, semester: -1 })
      .limit(10);

    console.log('Found related papers:', relatedPapers.length);

    const analysis = generateAnalysis(resource, relatedPapers);

    res.json({ success: true, analysis });

  } catch (error) {
    console.error('Exam pattern analysis error:', error);
    res.status(500).json({
      message: 'Failed to analyze exam pattern',
      error: error.message,
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// MODULE INSIGHTS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/analytics/module-insights/:module
 * @desc    Get overall insights for a module
 * @access  Private
 */
router.get('/module-insights/:module', protect, async (req, res) => {
  try {
    const { module } = req.params;

    const resources = await Resource.find({
      module,
      type:   'past_paper',
      status: 'approved',
    }).sort({ year: -1 });

    const insights = {
      totalPapers: resources.length,
      yearRange: resources.length > 0
        ? {
            oldest: resources[resources.length - 1]?.year,
            newest: resources[0]?.year,
          }
        : null,
      avgRating:      resources.reduce((s, r) => s + (r.avgRating  || 0), 0) / (resources.length || 1),
      totalDownloads: resources.reduce((s, r) => s + (r.downloads  || 0), 0),
    };

    res.json({ success: true, insights });

  } catch (error) {
    console.error('Module insights error:', error);
    res.status(500).json({ message: 'Failed to get module insights' });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

function generateAnalysis(currentResource, relatedPapers) {
  const topicMap = new Map();

  relatedPapers.forEach(paper => {
    if (paper.moduleTags?.length) {
      paper.moduleTags.forEach(tag => {
        const key = tag.toLowerCase().trim();
        topicMap.set(key, (topicMap.get(key) || 0) + 1);
      });
    }
    if (paper.description) {
      extractKeywords(paper.description).forEach(keyword => {
        const key = keyword.toLowerCase().trim();
        topicMap.set(key, (topicMap.get(key) || 0) + 1);
      });
    }
  });

  const topicFrequency = Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const questionTypes = analyzeQuestionTypes(relatedPapers);

  const difficultyDistribution = [
    { level: 'Easy',   percentage: 30, count: Math.floor(relatedPapers.length * 0.3) },
    { level: 'Medium', percentage: 50, count: Math.floor(relatedPapers.length * 0.5) },
    { level: 'Hard',   percentage: 20, count: Math.floor(relatedPapers.length * 0.2) },
  ];

  const yearMap = new Map();
  relatedPapers.forEach(paper => {
    const key = `${paper.year}-S${paper.semester}`;
    yearMap.set(key, (yearMap.get(key) || 0) + 1);
  });

  const yearTrends = Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year.localeCompare(b.year))
    .slice(-6);

  const summary = generateSummary(currentResource, topicFrequency, relatedPapers.length);

  return {
    topicFrequency,
    questionTypes,
    difficultyDistribution,
    yearTrends,
    summary,
    totalPapersAnalyzed: relatedPapers.length,
    lastUpdated:         new Date(),
    confidenceScore:     calculateConfidenceScore(relatedPapers.length, topicFrequency.length),
  };
}

function extractKeywords(text) {
  if (!text) return [];
  const stopWords = new Set([
    'the','a','an','and','or','but','in','on','at','to','for','of',
    'with','by','from','about','as','into','through','during','including',
    'is','are','was','were','be','been','being','have','has','had',
    'do','does','did','will','would','should','could','may','might',
    'must','can','this','that','these','those',
  ]);
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w))
    .filter((w, i, self) => self.indexOf(w) === i)
    .slice(0, 20);
}

function analyzeQuestionTypes(papers) {
  const types = {
    'Multiple Choice': 0,
    'Short Answer':    0,
    'Essay':           0,
    'Problem Solving': 0,
    'Practical':       0,
  };

  papers.forEach(paper => {
    const combined = `${paper.description || ''} ${paper.title || ''}`.toLowerCase();
    if (combined.includes('mcq') || combined.includes('multiple choice') || combined.includes('objective'))
      types['Multiple Choice']++;
    if (combined.includes('short answer') || combined.includes('brief') || combined.includes('short question'))
      types['Short Answer']++;
    if (combined.includes('essay') || combined.includes('long answer') || combined.includes('discuss'))
      types['Essay']++;
    if (combined.includes('problem') || combined.includes('calculation') || combined.includes('numerical'))
      types['Problem Solving']++;
    if (combined.includes('practical') || combined.includes('lab') || combined.includes('experiment'))
      types['Practical']++;
  });

  const total = Object.values(types).reduce((s, c) => s + c, 0);
  if (total === 0) {
    types['Essay']           = Math.floor(papers.length * 0.4);
    types['Short Answer']    = Math.floor(papers.length * 0.3);
    types['Problem Solving'] = Math.floor(papers.length * 0.3);
  }

  return Object.entries(types)
    .filter(([, count]) => count > 0)
    .map(([type, count]) => ({ type, count }));
}

function generateSummary(resource, topicFrequency, paperCount) {
  if (topicFrequency.length === 0) {
    return `This is a ${resource.module} past paper from Year ${resource.year}, Semester ${resource.semester}. Based on ${paperCount} related paper(s), focus on core module concepts and practice solving previous exam questions.`;
  }
  const topTopics = topicFrequency.slice(0, 3).map(t => t.topic);
  if (paperCount === 1) {
    return `Focus on understanding the fundamental concepts of ${resource.module}. Key areas include: ${topTopics.join(', ')}. Practice past papers and review lecture materials thoroughly.`;
  }
  return `Based on analysis of ${paperCount} past papers, the most frequently tested topics are: ${topTopics.join(', ')}. Prioritize these areas in your study plan and practice time management for better exam performance.`;
}

function calculateConfidenceScore(paperCount, topicCount) {
  let score = 0;
  score += Math.min((paperCount / 10) * 40, 40);
  score += Math.min((topicCount  / 10) * 30, 30);
  score += 30;
  return Math.min(100, Math.round(score));
}

module.exports = router;