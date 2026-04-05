const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Resource = require('../models/Resource');

/**
 * @route   GET /api/analytics/exam-pattern/:resourceId
 * @desc    Get exam pattern analysis for a resource
 * @access  Private
 */
router.get('/exam-pattern/:resourceId', protect, async (req, res) => {
  try {
    const { resourceId } = req.params;

    // Check if resource exists
    const resource = await Resource.findById(resourceId);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.type !== 'past_paper') {
      return res.status(400).json({ 
        message: 'Exam pattern analysis is only available for past papers' 
      });
    }

    // Get related past papers for the same module
    const relatedPapers = await Resource.find({
      module: resource.module,
      type: 'past_paper',
      faculty: resource.faculty,
      status: 'approved',
    }).sort({ year: -1, semester: -1 }).limit(10);

    console.log('Found related papers:', relatedPapers.length);

    // Generate analysis
    const analysis = generateAnalysis(resource, relatedPapers);

    res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Exam pattern analysis error:', error);
    res.status(500).json({ 
      message: 'Failed to analyze exam pattern',
      error: error.message 
    });
  }
});

/**
 * Generate exam pattern analysis from resources
 */
function generateAnalysis(currentResource, relatedPapers) {
  // Topic frequency analysis
  const topicMap = new Map();
  
  // Collect topics from all papers
  relatedPapers.forEach(paper => {
    if (paper.moduleTags && paper.moduleTags.length > 0) {
      paper.moduleTags.forEach(tag => {
        const key = tag.toLowerCase().trim();
        topicMap.set(key, (topicMap.get(key) || 0) + 1);
      });
    }
    
    // Also extract from description if available
    if (paper.description) {
      const keywords = extractKeywords(paper.description);
      keywords.forEach(keyword => {
        const key = keyword.toLowerCase().trim();
        topicMap.set(key, (topicMap.get(key) || 0) + 1);
      });
    }
  });

  // Convert to array and sort
  const topicFrequency = Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Question types analysis
  const questionTypes = analyzeQuestionTypes(relatedPapers);

  // Difficulty distribution
  const difficultyDistribution = [
    { level: 'Easy', percentage: 30, count: Math.floor(relatedPapers.length * 0.3) },
    { level: 'Medium', percentage: 50, count: Math.floor(relatedPapers.length * 0.5) },
    { level: 'Hard', percentage: 20, count: Math.floor(relatedPapers.length * 0.2) },
  ];

  // Year trends
  const yearMap = new Map();
  relatedPapers.forEach(paper => {
    const key = `${paper.year}-S${paper.semester}`;
    yearMap.set(key, (yearMap.get(key) || 0) + 1);
  });

  const yearTrends = Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year.localeCompare(b.year))
    .slice(-6);

  // Generate summary
  const summary = generateSummary(currentResource, topicFrequency, relatedPapers.length);

  return {
    topicFrequency,
    questionTypes,
    difficultyDistribution,
    yearTrends,
    summary,
    totalPapersAnalyzed: relatedPapers.length,
    lastUpdated: new Date(),
    confidenceScore: calculateConfidenceScore(relatedPapers.length, topicFrequency.length),
  };
}

/**
 * Extract keywords from text
 */
function extractKeywords(text) {
  if (!text) return [];
  
  // Common stop words to ignore
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'about', 'as', 'into', 'through', 'during', 'including', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those']);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word))
    .filter((word, index, self) => self.indexOf(word) === index);
  
  return words.slice(0, 20);
}

/**
 * Analyze question types
 */
function analyzeQuestionTypes(papers) {
  const types = {
    'Multiple Choice': 0,
    'Short Answer': 0,
    'Essay': 0,
    'Problem Solving': 0,
    'Practical': 0,
  };

  papers.forEach(paper => {
    const desc = (paper.description || '').toLowerCase();
    const title = (paper.title || '').toLowerCase();
    const combined = `${desc} ${title}`;
    
    if (combined.includes('mcq') || combined.includes('multiple choice') || combined.includes('objective')) {
      types['Multiple Choice']++;
    }
    if (combined.includes('short answer') || combined.includes('brief') || combined.includes('short question')) {
      types['Short Answer']++;
    }
    if (combined.includes('essay') || combined.includes('long answer') || combined.includes('discuss')) {
      types['Essay']++;
    }
    if (combined.includes('problem') || combined.includes('calculation') || combined.includes('numerical')) {
      types['Problem Solving']++;
    }
    if (combined.includes('practical') || combined.includes('lab') || combined.includes('experiment')) {
      types['Practical']++;
    }
  });

  // If no specific types found, provide default distribution
  const total = Object.values(types).reduce((sum, count) => sum + count, 0);
  if (total === 0) {
    types['Essay'] = Math.floor(papers.length * 0.4);
    types['Short Answer'] = Math.floor(papers.length * 0.3);
    types['Problem Solving'] = Math.floor(papers.length * 0.3);
  }

  return Object.entries(types)
    .filter(([_, count]) => count > 0)
    .map(([type, count]) => ({ type, count }));
}

/**
 * Generate AI summary
 */
function generateSummary(resource, topicFrequency, paperCount) {
  if (topicFrequency.length === 0) {
    return `This is a ${resource.module} past paper from Year ${resource.year}, Semester ${resource.semester}. Based on ${paperCount} related paper(s), focus on core module concepts and practice solving previous exam questions to prepare effectively.`;
  }

  const topTopics = topicFrequency.slice(0, 3).map(t => t.topic);
  
  if (paperCount === 1) {
    return `Focus on understanding the fundamental concepts of ${resource.module}. Key areas include: ${topTopics.join(', ')}. Practice past papers and review lecture materials thoroughly.`;
  }

  return `Based on analysis of ${paperCount} past papers, the most frequently tested topics are: ${topTopics.join(', ')}. Prioritize these areas in your study plan. Review previous exam patterns and practice time management for better exam performance.`;
}

/**
 * Calculate confidence score based on available data
 */
function calculateConfidenceScore(paperCount, topicCount) {
  let score = 0;
  
  // More papers analyzed = higher confidence
  score += Math.min((paperCount / 10) * 40, 40);
  
  // More topics identified = higher confidence
  score += Math.min((topicCount / 10) * 30, 30);
  
  // Base confidence
  score += 30;
  
  return Math.min(100, Math.round(score));
}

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
      type: 'past_paper',
      status: 'approved',
    }).sort({ year: -1 });

    const insights = {
      totalPapers: resources.length,
      yearRange: resources.length > 0 ? {
        oldest: resources[resources.length - 1]?.year,
        newest: resources[0]?.year,
      } : null,
      avgRating: resources.reduce((sum, r) => sum + (r.avgRating || 0), 0) / resources.length || 0,
      totalDownloads: resources.reduce((sum, r) => sum + (r.downloads || 0), 0),
    };

    res.json({ success: true, insights });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get module insights' });
  }
});

module.exports = router;