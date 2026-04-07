// ═══════════════════════════════════════════════════════════════════════════
// SMART TAG SUGGESTION SYSTEM - KEYWORD-BASED RULES
// ═══════════════════════════════════════════════════════════════════════════

const TAG_KEYWORDS = {
  // Computer Science & Programming
  'computer-science': ['computer science', 'cs', 'computing', 'computational'],
  'programming': ['programming', 'coding', 'code', 'software development', 'development'],
  'algorithms': ['algorithm', 'algorithms', 'sorting', 'searching', 'complexity'],
  'data-structures': ['data structure', 'data structures', 'array', 'linked list', 'tree', 'graph', 'stack', 'queue', 'hash'],
  'object-oriented': ['oop', 'object oriented', 'object-oriented', 'class', 'inheritance', 'polymorphism'],
  'database': ['database', 'db', 'sql', 'mysql', 'postgresql', 'mongodb', 'nosql', 'query', 'queries'],
  'web-development': ['web development', 'web', 'html', 'css', 'javascript', 'react', 'angular', 'vue', 'frontend', 'backend'],
  'machine-learning': ['machine learning', 'ml', 'neural network', 'deep learning', 'classification', 'regression'],
  'artificial-intelligence': ['artificial intelligence', 'ai', 'expert system', 'intelligent systems'],
  'networking': ['network', 'networking', 'tcp', 'ip', 'http', 'protocol', 'router', 'socket'],
  'security': ['security', 'encryption', 'cryptography', 'authentication', 'cybersecurity'],
  'operating-systems': ['operating system', 'os', 'kernel', 'process', 'thread', 'memory management'],
  'software-engineering': ['software engineering', 'sdlc', 'agile', 'scrum', 'testing', 'design pattern'],
  'data-science': ['data science', 'analytics', 'visualization', 'big data', 'pandas'],
  
  // Mathematics
  'calculus': ['calculus', 'derivative', 'derivatives', 'integral', 'integrals', 'differentiation', 'integration'],
  'algebra': ['algebra', 'algebraic', 'matrix', 'matrices', 'vector', 'vectors', 'linear', 'equation', 'equations'],
  'statistics': ['statistics', 'statistical', 'probability', 'distribution', 'regression', 'hypothesis'],
  'discrete-math': ['discrete', 'discrete mathematics', 'discrete math', 'combinatorics', 'graph theory', 'set theory'],
  'geometry': ['geometry', 'geometric', 'trigonometry', 'triangle', 'circle', 'angle'],
  'mathematics': ['mathematics', 'math', 'maths', 'mathematical'],
  
  // Engineering
  'electrical-engineering': ['electrical engineering', 'electrical', 'ee'],
  'mechanical-engineering': ['mechanical engineering', 'mechanical', 'me'],
  'civil-engineering': ['civil engineering', 'civil', 'ce'],
  'circuits': ['circuit', 'circuits', 'resistor', 'capacitor', 'inductor', 'voltage', 'current', 'electronics'],
  'mechanics': ['mechanics', 'force', 'motion', 'energy', 'momentum', 'dynamics', 'kinematics'],
  'thermodynamics': ['thermodynamics', 'heat', 'temperature', 'entropy'],
  'signal-processing': ['signal processing', 'signal', 'fourier', 'transform', 'filter'],
  
  // Sciences
  'physics': ['physics', 'quantum', 'relativity', 'particle', 'wave', 'electromagnetic'],
  'chemistry': ['chemistry', 'chemical', 'reaction', 'molecule', 'atom', 'compound', 'organic', 'inorganic'],
  'biology': ['biology', 'biological', 'cell', 'dna', 'genetics', 'organism', 'evolution'],
  
  // Business & Economics
  'business': ['business', 'commerce', 'trade', 'corporate'],
  'finance': ['finance', 'financial', 'investment', 'stock', 'banking', 'capital'],
  'accounting': ['accounting', 'audit', 'ledger', 'balance sheet', 'debit', 'credit'],
  'management': ['management', 'leadership', 'organization', 'strategy', 'planning'],
  'economics': ['economics', 'economic', 'market', 'supply', 'demand', 'inflation', 'gdp'],
  'marketing': ['marketing', 'advertising', 'brand', 'promotion', 'consumer'],
  
  // Document Types
  'past-paper': ['past paper', 'past papers', 'exam', 'examination', 'test', 'question paper', 'questions'],
  'lecture-notes': ['lecture', 'lectures', 'notes', 'note', 'class notes'],
  'slides': ['slide', 'slides', 'presentation', 'ppt', 'powerpoint'],
  'assignment': ['assignment', 'assignments', 'homework', 'exercise', 'exercises'],
  'solution': ['solution', 'solutions', 'answer', 'answers', 'solved'],
  'tutorial': ['tutorial', 'tutorials', 'guide', 'walkthrough', 'how to'],
  'project': ['project', 'projects', 'case study', 'implementation'],
  'summary': ['summary', 'overview', 'recap', 'review'],
  
  // Difficulty Level
  'beginner': ['beginner', 'beginners', 'introduction', 'intro', 'introductory', 'basic', 'basics', 'fundamental', 'fundamentals'],
  'intermediate': ['intermediate', 'middle', 'moderate'],
  'advanced': ['advanced', 'expert', 'master', 'complex'],
  
  // Year Level
  'year-1': ['year 1', 'year-1', 'first year', 'freshman', '1st year'],
  'year-2': ['year 2', 'year-2', 'second year', 'sophomore', '2nd year'],
  'year-3': ['year 3', 'year-3', 'third year', '3rd year'],
  'year-4': ['year 4', 'year-4', 'fourth year', 'final year', '4th year'],
  'year-5': ['year 5', 'year-5', 'fifth year', '5th year'],
  
  // Additional Topics
  'design': ['design', 'designing', 'architecture', 'architectural'],
  'analysis': ['analysis', 'analyze', 'analytical'],
  'theory': ['theory', 'theoretical', 'concept', 'concepts'],
  'practical': ['practical', 'hands-on', 'lab', 'laboratory', 'experiment'],
  'research': ['research', 'study', 'investigation', 'survey'],
  'optimization': ['optimization', 'optimize', 'optimizing'],
  'modeling': ['modeling', 'model', 'simulation'],
  'systems': ['system', 'systems'],
  'methods': ['method', 'methods', 'methodology'],
  'normalization': ['normalization', 'normalize', 'normal form'],
};

const MODULE_PREFIX_TAGS = {
  'CS': ['computer-science', 'programming'],
  'IT': ['computer-science', 'programming'],
  'SE': ['software-engineering', 'programming'],
  'IS': ['computer-science', 'data-science'],
  'EE': ['electrical-engineering', 'circuits'],
  'ME': ['mechanical-engineering', 'mechanics'],
  'CE': ['civil-engineering'],
  'CH': ['chemistry'],
  'PH': ['physics'],
  'MA': ['mathematics', 'algebra'],
  'MT': ['mathematics'],
  'ST': ['statistics'],
  'BU': ['business'],
  'BM': ['business', 'management'],
  'EC': ['economics'],
  'AC': ['accounting'],
  'MG': ['management'],
  'MK': ['marketing'],
  'FN': ['finance'],
  'BI': ['biology'],
  'AI': ['artificial-intelligence', 'machine-learning'],
  'ML': ['machine-learning'],
  'DS': ['data-science', 'data-structures'],
  'DB': ['database'],
  'NW': ['networking'],
};

/**
 * Extract year tag from module code
 * Example: CS3012 -> year-3
 */
function getYearFromModuleCode(moduleCode) {
  if (!moduleCode || moduleCode.length < 3) return null;
  const yearDigit = moduleCode.charAt(2);
  if (/[1-5]/.test(yearDigit)) {
    return `year-${yearDigit}`;
  }
  return null;
}

/**
 * Extract year from text
 * Example: "Year 2 Mathematics" -> year-2
 */
function extractYearFromText(text) {
  const yearPatterns = [
    /\byear[\s-]?([1-5])\b/i,
    /\b([1-5])(st|nd|rd|th)[\s-]?year\b/i,
    /\b(first|second|third|fourth|fifth)[\s-]?year\b/i
  ];
  
  for (const pattern of yearPatterns) {
    const match = text.match(pattern);
    if (match) {
      let yearNum = match[1];
      const wordToNum = { 'first': '1', 'second': '2', 'third': '3', 'fourth': '4', 'fifth': '5' };
      if (wordToNum[yearNum?.toLowerCase()]) {
        yearNum = wordToNum[yearNum.toLowerCase()];
      }
      if (/[1-5]/.test(yearNum)) {
        return `year-${yearNum}`;
      }
    }
  }
  return null;
}

/**
 * Main tag suggestion function
 * @param {Object} options - { title, module, description, content }
 * @returns {Array} - Array of suggested tags
 */
function suggestTags({ title = '', module = '', description = '', content = '' }) {
  const tags = new Set();
  const combinedText = `${title} ${description} ${content}`.toLowerCase();
  
  console.log('  🔍 Analyzing text for keywords...');
  
  // 1. Add module code as tag (if valid format XX0000)
  if (module && /^[A-Z]{2}\d{4}$/i.test(module.trim())) {
    tags.add(module.toLowerCase().trim());
    console.log(`    ✓ Added module code: ${module.toLowerCase()}`);
    
    // Extract prefix tags
    const prefix = module.substring(0, 2).toUpperCase();
    if (MODULE_PREFIX_TAGS[prefix]) {
      MODULE_PREFIX_TAGS[prefix].forEach(tag => {
        tags.add(tag);
        console.log(`    ✓ Added module prefix tag: ${tag}`);
      });
    }
    
    // Extract year from module code
    const moduleYearTag = getYearFromModuleCode(module);
    if (moduleYearTag) {
      tags.add(moduleYearTag);
      console.log(`    ✓ Added year from module: ${moduleYearTag}`);
    }
  }
  
  // 2. Extract year from text
  const textYearTag = extractYearFromText(combinedText);
  if (textYearTag) {
    tags.add(textYearTag);
    console.log(`    ✓ Added year from text: ${textYearTag}`);
  }
  
  // 3. Match keywords to tags
  let matchCount = 0;
  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    for (const keyword of keywords) {
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(combinedText)) {
        tags.add(tag);
        console.log(`    ✓ Matched "${keyword}" -> ${tag}`);
        matchCount++;
        break; // One match per tag
      }
    }
  }
  
  console.log(`    📊 Total keyword matches: ${matchCount}`);
  
  // Sort and limit to top 12 tags
  const tagsArray = Array.from(tags);
  const moduleTag = module ? module.toLowerCase() : null;
  
  const sortedTags = tagsArray.sort((a, b) => {
    if (a === moduleTag) return -1;
    if (b === moduleTag) return 1;
    return a.localeCompare(b);
  });
  
  return sortedTags.slice(0, 12);
}

module.exports = { suggestTags };