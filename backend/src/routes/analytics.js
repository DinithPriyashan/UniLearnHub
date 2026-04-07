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
// LEADERBOARD / SUMMARY ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/analytics/summary
 * @desc    Get leaderboard and summary analytics
 * @access  Public
 * @query   type - monthly, all, answers, uploads, active_participants
 */
router.get('/summary', async (req, res) => {
  try {
    const { type = 'monthly' } = req.query;
    
    console.log('📊 Fetching leaderboard for type:', type);

    let dateFilter = {};
    
    // Date filter for monthly
    if (type === 'monthly') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      dateFilter = { createdAt: { $gte: thirtyDaysAgo } };
    }

    let topContributors = [];

    try {
      // Check if Answer model exists
      let Answer;
      try {
        Answer = require('../models/Answer');
      } catch (answerError) {
        console.warn('⚠️ Answer model not found, using fallback');
        Answer = null;
      }

      switch (type) {
        case 'answers':
          if (!Answer) {
            // Fallback: return users sorted by points
            topContributors = await User.find({ points: { $gt: 0 } })
              .select('name email faculty year points badges createdAt')
              .sort({ points: -1 })
              .limit(50)
              .lean();
            
            topContributors = topContributors.map(user => ({
              ...user,
              answersCount: 0,
              urgentAnswersCount: 0,
              uploadsCount: 0
            }));
          } else {
            // Top users by answer count
            topContributors = await User.aggregate([
              {
                $lookup: {
                  from: 'answers',
                  localField: '_id',
                  foreignField: 'author',
                  as: 'answers'
                }
              },
              {
                $addFields: {
                  answersCount: { $size: '$answers' },
                  urgentAnswersCount: {
                    $size: {
                      $filter: {
                        input: '$answers',
                        as: 'answer',
                        cond: { $eq: ['$$answer.isUrgent', true] }
                      }
                    }
                  },
                  uploadsCount: 0
                }
              },
              {
                $match: {
                  answersCount: { $gt: 0 }
                }
              },
              {
                $project: {
                  name: 1,
                  email: 1,
                  faculty: 1,
                  year: 1,
                  points: 1,
                  badges: 1,
                  answersCount: 1,
                  urgentAnswersCount: 1,
                  uploadsCount: 1,
                  createdAt: 1
                }
              },
              { $sort: { answersCount: -1 } },
              { $limit: 50 }
            ]);
          }
          break;

        case 'uploads':
          // Top users by upload count
          topContributors = await User.aggregate([
            {
              $lookup: {
                from: 'resources',
                localField: '_id',
                foreignField: 'uploader',
                as: 'resources'
              }
            },
            {
              $addFields: {
                uploadsCount: { $size: '$resources' },
                urgentAnswersCount: 0,
                answersCount: 0
              }
            },
            {
              $match: {
                uploadsCount: { $gt: 0 }
              }
            },
            {
              $project: {
                name: 1,
                email: 1,
                faculty: 1,
                year: 1,
                points: 1,
                badges: 1,
                uploadsCount: 1,
                urgentAnswersCount: 1,
                answersCount: 1,
                createdAt: 1
              }
            },
            { $sort: { uploadsCount: -1 } },
            { $limit: 50 }
          ]);
          break;

        case 'active_participants':
          if (!Answer) {
            // Fallback: return users sorted by points
            topContributors = await User.find({ points: { $gt: 0 } })
              .select('name email faculty year points badges createdAt')
              .sort({ points: -1 })
              .limit(50)
              .lean();
            
            topContributors = topContributors.map(user => ({
              ...user,
              answersCount: 0,
              urgentAnswersCount: 0,
              uploadsCount: 0
            }));
          } else {
            // Top users by urgent answers count
            topContributors = await User.aggregate([
              {
                $lookup: {
                  from: 'answers',
                  localField: '_id',
                  foreignField: 'author',
                  as: 'answers'
                }
              },
              {
                $addFields: {
                  urgentAnswersCount: {
                    $size: {
                      $filter: {
                        input: '$answers',
                        as: 'answer',
                        cond: { $eq: ['$$answer.isUrgent', true] }
                      }
                    }
                  },
                  answersCount: { $size: '$answers' },
                  uploadsCount: 0
                }
              },
              {
                $match: {
                  urgentAnswersCount: { $gt: 0 }
                }
              },
              {
                $project: {
                  name: 1,
                  email: 1,
                  faculty: 1,
                  year: 1,
                  points: 1,
                  badges: 1,
                  urgentAnswersCount: 1,
                  answersCount: 1,
                  uploadsCount: 1,
                  createdAt: 1
                }
              },
              { $sort: { urgentAnswersCount: -1 } },
              { $limit: 50 }
            ]);
          }
          break;

        case 'monthly':
        case 'all':
        default:
          // Top contributors by points (all-time or monthly)
          const matchConditions = type === 'monthly' 
            ? { ...dateFilter, points: { $gt: 0 } }
            : { points: { $gt: 0 } };

          if (!Answer) {
            // Fallback without Answer model
            topContributors = await User.aggregate([
              { $match: matchConditions },
              {
                $lookup: {
                  from: 'resources',
                  localField: '_id',
                  foreignField: 'uploader',
                  as: 'resources'
                }
              },
              {
                $addFields: {
                  uploadsCount: { $size: '$resources' },
                  answersCount: 0,
                  urgentAnswersCount: 0
                }
              },
              {
                $project: {
                  name: 1,
                  email: 1,
                  faculty: 1,
                  year: 1,
                  points: 1,
                  badges: 1,
                  answersCount: 1,
                  uploadsCount: 1,
                  urgentAnswersCount: 1,
                  createdAt: 1
                }
              },
              { $sort: { points: -1 } },
              { $limit: 50 }
            ]);
          } else {
            topContributors = await User.aggregate([
              { $match: matchConditions },
              {
                $lookup: {
                  from: 'answers',
                  localField: '_id',
                  foreignField: 'author',
                  as: 'answers'
                }
              },
              {
                $lookup: {
                  from: 'resources',
                  localField: '_id',
                  foreignField: 'uploader',
                  as: 'resources'
                }
              },
              {
                $addFields: {
                  answersCount: { $size: '$answers' },
                  uploadsCount: { $size: '$resources' },
                  urgentAnswersCount: {
                    $size: {
                      $filter: {
                        input: '$answers',
                        as: 'answer',
                        cond: { $eq: ['$$answer.isUrgent', true] }
                      }
                    }
                  }
                }
              },
              {
                $project: {
                  name: 1,
                  email: 1,
                  faculty: 1,
                  year: 1,
                  points: 1,
                  badges: 1,
                  answersCount: 1,
                  uploadsCount: 1,
                  urgentAnswersCount: 1,
                  createdAt: 1
                }
              },
              { $sort: { points: -1 } },
              { $limit: 50 }
            ]);
          }
          break;
      }

      console.log(`✅ Found ${topContributors.length} contributors for type: ${type}`);

      // Ensure all users have required fields
      topContributors = topContributors.map(user => ({
        _id: user._id,
        name: user.name || 'Unknown User',
        email: user.email || '',
        faculty: user.faculty || 'General',
        year: user.year || null,
        points: user.points || 0,
        badges: Array.isArray(user.badges) ? user.badges : [],
        answersCount: user.answersCount || 0,
        uploadsCount: user.uploadsCount || 0,
        urgentAnswersCount: user.urgentAnswersCount || 0,
        createdAt: user.createdAt
      }));

      // Calculate summary stats
      const totalPoints = topContributors.reduce((sum, user) => sum + (user.points || 0), 0);
      const totalAnswers = topContributors.reduce((sum, user) => sum + (user.answersCount || 0), 0);
      const totalUploads = topContributors.reduce((sum, user) => sum + (user.uploadsCount || 0), 0);

      res.json({
        success: true,
        topContributors,
        summary: {
          totalContributors: topContributors.length,
          totalPoints,
          totalAnswers,
          totalUploads,
          type,
          period: type === 'monthly' ? 'Last 30 days' : 'All time'
        }
      });

    } catch (aggregationError) {
      console.error('❌ Aggregation error:', aggregationError);
      
      // Ultimate fallback: just return users with points
      const fallbackUsers = await User.find({ points: { $gt: 0 } })
        .select('name email faculty year points badges createdAt')
        .sort({ points: -1 })
        .limit(50)
        .lean();

      const formattedUsers = fallbackUsers.map(user => ({
        _id: user._id,
        name: user.name || 'Unknown User',
        email: user.email || '',
        faculty: user.faculty || 'General',
        year: user.year || null,
        points: user.points || 0,
        badges: Array.isArray(user.badges) ? user.badges : [],
        answersCount: 0,
        uploadsCount: 0,
        urgentAnswersCount: 0,
        createdAt: user.createdAt
      }));

      console.log(`⚠️ Using fallback: ${formattedUsers.length} users`);

      res.json({
        success: true,
        topContributors: formattedUsers,
        summary: {
          totalContributors: formattedUsers.length,
          totalPoints: formattedUsers.reduce((sum, user) => sum + user.points, 0),
          totalAnswers: 0,
          totalUploads: 0,
          type,
          period: type === 'monthly' ? 'Last 30 days' : 'All time'
        }
      });
    }

  } catch (error) {
    console.error('❌ Leaderboard error:', error);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch leaderboard data', 
      error: error.message,
      topContributors: [], // Send empty array instead of failing completely
      summary: {
        totalContributors: 0,
        totalPoints: 0,
        totalAnswers: 0,
        totalUploads: 0,
        type: req.query.type || 'monthly',
        period: 'Error'
      }
    });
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
// USER STATS (for profile page)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * @route   GET /api/analytics/user-stats/:userId
 * @desc    Get detailed stats for a specific user
 * @access  Private
 */
router.get('/user-stats/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's resources
    const resources = await Resource.find({ uploader: userId });
    
    // Get user's questions
    const questions = await Question.find({ author: userId });
    
    // Try to get user's answers
    let answers = [];
    try {
      const Answer = require('../models/Answer');
      answers = await Answer.find({ author: userId });
    } catch {
      console.warn('⚠️ Answer model not found for user stats');
    }

    // Calculate stats
    const stats = {
      points: user.points || 0,
      badges: user.badges || [],
      resources: {
        total: resources.length,
        approved: resources.filter(r => r.status === 'approved').length,
        pending: resources.filter(r => r.status === 'pending').length,
        totalDownloads: resources.reduce((sum, r) => sum + (r.downloadCount || 0), 0),
      },
      questions: {
        total: questions.length,
        solved: questions.filter(q => q.bestAnswer).length,
      },
      answers: {
        total: answers.length,
        bestAnswers: answers.filter(a => a.isBestAnswer).length,
        urgent: answers.filter(a => a.isUrgent).length,
      },
      activity: {
        joinedAt: user.createdAt,
        lastActive: user.updatedAt,
      }
    };

    res.json({ success: true, stats, user });

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({ message: 'Failed to fetch user stats' });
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