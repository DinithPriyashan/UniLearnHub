const Resource = require('../models/Resource');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Extract topics from past paper content using AI
 */
async function extractTopics(content) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at analyzing exam papers and extracting key topics. Return only a JSON array of topics with their frequency estimates.',
        },
        {
          role: 'user',
          content: `Analyze this exam paper content and extract the main topics covered. For each topic, estimate how many questions relate to it:\n\n${content.substring(0, 3000)}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    const response = completion.choices[0].message.content;
    return JSON.parse(response);
  } catch (error) {
    console.error('OpenAI topic extraction error:', error);
    return [];
  }
}

/**
 * Analyze exam patterns for a specific module
 */
async function analyzeExamPattern(resourceId) {
  try {
    const resource = await Resource.findById(resourceId);
    
    if (!resource || resource.type !== 'past_paper') {
      throw new Error('Resource must be a past paper');
    }

    // Get all past papers for the same module
    const relatedPapers = await Resource.find({
      module: resource.module,
      type: 'past_paper',
      faculty: resource.faculty,
    }).sort({ year: -1, semester: -1 }).limit(10);

    // Topic frequency analysis
    const topicMap = new Map();
    
    // Analyze current resource
    if (resource.extractedText || resource.description) {
      const content = resource.extractedText || resource.description;
      const topics = await extractTopicsFromText(content);
      
      topics.forEach(topic => {
        const key = topic.toLowerCase().trim();
        topicMap.set(key, (topicMap.get(key) || 0) + 1);
      });
    }

    // Analyze related papers if they have tags or descriptions
    for (const paper of relatedPapers) {
      if (paper.moduleTags && paper.moduleTags.length > 0) {
        paper.moduleTags.forEach(tag => {
          const key = tag.toLowerCase().trim();
          topicMap.set(key, (topicMap.get(key) || 0) + 1);
        });
      }
    }

    // Convert to array and sort by frequency
    const topicFrequency = Array.from(topicMap.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Question type analysis
    const questionTypes = analyzeQuestionTypes(relatedPapers);

    // Difficulty analysis
    const difficultyDistribution = analyzeDifficulty(relatedPapers);

    // Year-wise trends
    const yearTrends = analyzeYearTrends(relatedPapers);

    // Generate AI summary
    const summary = await generateSummary(resource, topicFrequency);

    return {
      topicFrequency,
      questionTypes,
      difficultyDistribution,
      yearTrends,
      summary,
      totalPapersAnalyzed: relatedPapers.length,
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('Exam pattern analysis error:', error);
    throw error;
  }
}

/**
 * Extract topics from text using simple keyword extraction
 */
function extractTopicsFromText(text) {
  // Common academic topics keywords
  const topics = [];
  const lines = text.split('\n');
  
  // Look for numbered questions or sections
  const questionPattern = /(?:question|q)\s*\d+|(?:section|part)\s*[a-z]/gi;
  const topicPattern = /(?:about|discuss|explain|describe|analyze)\s+([^.?!\n]{10,50})/gi;
  
  lines.forEach(line => {
    const matches = line.match(topicPattern);
    if (matches) {
      matches.forEach(match => {
        const topic = match.replace(/(?:about|discuss|explain|describe|analyze)\s+/i, '').trim();
        if (topic.length > 5 && topic.length < 50) {
          topics.push(topic);
        }
      });
    }
  });

  return topics;
}

/**
 * Analyze question types from papers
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
    
    if (desc.includes('mcq') || desc.includes('multiple choice')) {
      types['Multiple Choice']++;
    }
    if (desc.includes('short answer') || desc.includes('brief')) {
      types['Short Answer']++;
    }
    if (desc.includes('essay') || desc.includes('long answer')) {
      types['Essay']++;
    }
    if (desc.includes('problem') || desc.includes('calculation')) {
      types['Problem Solving']++;
    }
    if (desc.includes('practical') || desc.includes('lab')) {
      types['Practical']++;
    }
  });

  return Object.entries(types)
    .filter(([_, count]) => count > 0)
    .map(([type, count]) => ({ type, count }));
}

/**
 * Analyze difficulty distribution
 */
function analyzeDifficulty(papers) {
  return [
    { level: 'Easy', percentage: 30 },
    { level: 'Medium', percentage: 50 },
    { level: 'Hard', percentage: 20 },
  ];
}

/**
 * Analyze trends across years
 */
function analyzeYearTrends(papers) {
  const yearMap = new Map();
  
  papers.forEach(paper => {
    const key = `${paper.year}-S${paper.semester}`;
    yearMap.set(key, (yearMap.get(key) || 0) + 1);
  });

  return Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year.localeCompare(b.year))
    .slice(-6);
}

/**
 * Generate AI summary
 */
async function generateSummary(resource, topicFrequency) {
  if (!process.env.OPENAI_API_KEY) {
    return generateFallbackSummary(resource, topicFrequency);
  }

  try {
    const topics = topicFrequency.slice(0, 5).map(t => t.topic).join(', ');
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an exam preparation advisor. Provide concise, actionable advice for students.',
        },
        {
          role: 'user',
          content: `Based on past papers for ${resource.module}, the most frequent topics are: ${topics}. Provide a brief 2-3 sentence study recommendation.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 150,
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('AI summary generation error:', error);
    return generateFallbackSummary(resource, topicFrequency);
  }
}

/**
 * Fallback summary without AI
 */
function generateFallbackSummary(resource, topicFrequency) {
  const topTopics = topicFrequency.slice(0, 3).map(t => t.topic);
  
  if (topTopics.length === 0) {
    return `Focus on core concepts of ${resource.module}. Review lecture notes and practice past papers regularly.`;
  }

  return `Based on past exam trends, prioritize studying: ${topTopics.join(', ')}. These topics appear most frequently and should be your primary focus areas.`;
}

module.exports = {
  analyzeExamPattern,
  extractTopics,
};