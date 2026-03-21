const Resource = require('../models/Resource');
const Question = require('../models/Question');

// @desc    Global smart search across resources and questions
// @route   GET /api/search?q=...
// @access  Public
exports.search = async (req, res) => {
  try {
    const {
      q, type, faculty, year,
      semester, isPremium, resourceType,
      page = 1, limit = 10,
    } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const regex = new RegExp(q, 'i');

    // Build base filters
    const resourceFilter = {
      status: 'approved',
      $or: [
        { title:      regex },
        { description: regex },
        { module:     regex },
        { moduleTags: regex },
      ],
    };

    const questionFilter = {
      status: 'active',
      $or: [
        { title:      regex },
        { content:    regex },
        { module:     regex },
        { moduleTags: regex },
      ],
    };

    // Apply optional extra filters
    if (faculty) {
      const fRegex = new RegExp(faculty, 'i');
      resourceFilter.faculty = fRegex;
      questionFilter.faculty = fRegex;
    }
    if (year) {
      resourceFilter.year = year;
      questionFilter.year = year;
    }
    if (semester)   resourceFilter.semester  = semester;
    if (isPremium !== undefined) resourceFilter.isPremium = isPremium === 'true';
    if (resourceType)            resourceFilter.type      = resourceType;

    const [resources, questions] = await Promise.all([
      type !== 'question'
        ? Resource.find(resourceFilter)
            .populate('uploader', 'name')
            .sort({ trustScore: -1, createdAt: -1 })
            .limit(Number(limit))
        : [],
      type !== 'resource'
        ? Question.find(questionFilter)
            .populate('author', 'name')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
        : [],
    ]);

    res.json({ success: true, resources, questions, query: q });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
