const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

// Load environment variables
dotenv.config();

const app = express();

// ═══════════════════════════════════════════════════════════════════════════
// Anthropic AI Client Initialization
// ═══════════════════════════════════════════════════════════════════════════

let client = null;

if (process.env.ANTHROPIC_API_KEY) {
  try {
    const Anthropic = require('@anthropic-ai/sdk');
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
    console.log('✅ Anthropic client initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize Anthropic client:', error.message);
  }
} else {
  console.error('❌ ANTHROPIC_API_KEY is not set in environment variables');
}

// ═══════════════════════════════════════════════════════════════════════════
// Security Middleware
// ═══════════════════════════════════════════════════════════════════════════

// Helmet - Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Stricter rate limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
});

// Rate limit for tag suggestions
const tagLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Too many tag suggestion requests, please try again later.',
  skipSuccessfulRequests: false,
});

// MongoDB sanitization
app.use(mongoSanitize());

// ═══════════════════════════════════════════════════════════════════════════
// General Middleware
// ═══════════════════════════════════════════════════════════════════════════

// Compression
app.use(compression());

// Body parsing - Increased limits for file upload
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  maxAge: '1d',
  etag: true,
}));

// Request logging (development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// Multer Configuration for File Upload
// ═══════════════════════════════════════════════════════════════════════════

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png'
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: PDF, DOC, DOCX, PPT, PPTX, JPG, PNG`));
    }
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// File Content Extraction Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Extract text from PDF file
 */
async function extractTextFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text.substring(0, 5000);
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    return '';
  }
}

/**
 * Extract text from DOCX file
 */
async function extractTextFromDocx(buffer) {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value.substring(0, 5000);
  } catch (error) {
    console.error('DOCX extraction error:', error.message);
    return '';
  }
}

/**
 * Extract text from DOC file (legacy format)
 */
async function extractTextFromDoc(buffer) {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value.substring(0, 5000);
  } catch (error) {
    console.error('DOC extraction error:', error.message);
    return '';
  }
}

/**
 * Extract content based on file type
 */
async function extractFileContent(file) {
  if (!file || !file.buffer) {
    return '';
  }

  const mimeType = file.mimetype;

  try {
    console.log(`Extracting content from ${mimeType}: ${file.originalname}`);

    if (mimeType === 'application/pdf') {
      return await extractTextFromPDF(file.buffer);
    } else if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return await extractTextFromDocx(file.buffer);
    } else if (mimeType === 'application/msword') {
      return await extractTextFromDoc(file.buffer);
    } else if (
      mimeType === 'application/vnd.ms-powerpoint' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ) {
      return 'PowerPoint presentation uploaded - content analysis limited';
    } else if (mimeType.startsWith('image/')) {
      return 'Image file uploaded - visual content analysis not available';
    }
    
    return '';
  } catch (error) {
    console.error('File content extraction error:', error.message);
    return '';
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// AI Tag Generation Function
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Generate tags using Claude AI
 */
async function generateTagsWithAI(title, module, description, fileContent) {
  try {
    console.log('=== TAG GENERATION DEBUG START ===');
    console.log('Client available:', !!client);
    console.log('API Key exists:', !!process.env.ANTHROPIC_API_KEY);
    console.log('Title:', title);
    console.log('Module:', module);
    console.log('Description length:', description?.length || 0);
    console.log('File content length:', fileContent?.length || 0);

    // Check if client is available
    if (!client) {
      console.error('❌ AI client is not available');
      return [];
    }

    let context = `Title: ${title || 'N/A'}\nModule Code: ${module || 'N/A'}\nDescription: ${description || 'N/A'}`;
    
    if (fileContent) {
      context += `\n\nFile Content Preview:\n${fileContent}`;
    }

    const prompt = `You are an educational resource tagging assistant. Analyze the following resource information and suggest relevant tags for categorizing this learning material.

${context}

Based on this information, generate 5-8 relevant tags that would help categorize this resource for students. Tags should be:
- Lowercase letters and numbers only
- Hyphenated for multiple words (e.g., "data-structures", "algorithms")
- Specific to the subject matter and resource type
- Useful for searching and filtering resources
- Related to key concepts in the material

Return ONLY a valid JSON array of tags, nothing else. No markdown, no explanation.

Example response format:
["algorithms", "data-structures", "sorting", "complexity-analysis", "computer-science"]

Generate the tags now:`;

    console.log('Sending request to Claude AI...');
    console.log('API Endpoint: messages.create');
    console.log('Model: claude-3-5-sonnet-20241022');

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    console.log('✅ API Response received');
    console.log('Response stop reason:', message.stop_reason);
    console.log('Content type:', message.content[0]?.type);

    const responseText = message.content[0]?.type === 'text' 
      ? message.content[0].text 
      : '';

    console.log('Response text:', responseText);

    const tagsMatch = responseText.match(/\[.*\]/s);
    
    if (!tagsMatch) {
      console.warn('⚠️  No JSON array found in response');
      console.log('Raw response:', responseText);
      return [];
    }

    console.log('JSON match found:', tagsMatch[0]);

    const parsedTags = JSON.parse(tagsMatch[0]);
    
    if (!Array.isArray(parsedTags)) {
      console.warn('⚠️  Parsed result is not an array');
      return [];
    }

    const validTags = parsedTags
      .filter(tag => typeof tag === 'string')
      .map(tag => tag.toLowerCase().trim())
      .filter(tag => /^[a-z0-9-]+$/.test(tag) && tag.length > 0)
      .slice(0, 10);
    
    console.log('✅ Final tags generated:', validTags);
    console.log('=== TAG GENERATION DEBUG END ===');
    
    return validTags;

  } catch (error) {
    console.error('=== AI TAG GENERATION ERROR ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error status:', error.status);
    console.error('Full error:', error);
    console.error('=== END ERROR ===');
    return [];
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// API Routes
// ═══════════════════════════════════════════════════════════════════════════

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'UniLearn Hub+ API Running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
  });
});

// Database health check
app.get('/api/health/db', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    
    if (dbState === 1) {
      res.json({ 
        status: 'OK', 
        database: states[dbState],
        message: 'Database connection healthy' 
      });
    } else {
      res.status(503).json({ 
        status: 'ERROR', 
        database: states[dbState],
        message: 'Database connection unhealthy' 
      });
    }
  } catch (error) {
    res.status(503).json({ 
      status: 'ERROR', 
      message: 'Database check failed',
      error: error.message 
    });
  }
});

// Apply rate limiters
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/resources/suggest-tags', tagLimiter);

// ═══════════════════════════════════════════════════════════════════════════
// Tag Suggestion Endpoint
// ═══════════════════════════════════════════════════════════════════════════

/**
 * POST /api/resources/suggest-tags
 * Generate AI-powered tag suggestions for a resource
 */
app.post('/api/resources/suggest-tags', upload.single('file'), async (req, res) => {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║          TAG SUGGESTION REQUEST RECEIVED               ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    const { title = '', module = '', description = '' } = req.body;
    const file = req.file;

    console.log('Request Details:');
    console.log('  Title:', title || '(empty)');
    console.log('  Module:', module || '(empty)');
    console.log('  Description:', description ? `${description.substring(0, 50)}...` : '(empty)');
    console.log('  File:', file ? `${file.originalname} (${file.size} bytes)` : 'none');

    // Validation
    if (!title?.trim() && !module?.trim()) {
      console.warn('⚠️  Validation failed: No title or module provided');
      return res.status(400).json({
        success: false,
        message: 'Title or module code is required',
        tags: []
      });
    }

    // Check API Key
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('❌ ANTHROPIC_API_KEY not set in environment');
      return res.status(500).json({
        success: false,
        message: 'AI service not configured. Please set ANTHROPIC_API_KEY.',
        tags: []
      });
    }

    // Check Client
    if (!client) {
      console.error('❌ Anthropic client failed to initialize');
      return res.status(500).json({
        success: false,
        message: 'AI service initialization failed',
        tags: []
      });
    }

    // Extract file content
    let fileContent = '';
    if (file) {
      console.log(`\nExtracting content from file: ${file.originalname}`);
      console.log(`  MIME type: ${file.mimetype}`);
      console.log(`  File size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
      
      fileContent = await extractFileContent(file);
      
      console.log(`  Extracted: ${fileContent.length} characters`);
    }

    // Generate tags
    console.log('\nCalling AI to generate tags...');
    const startTime = Date.now();
    
    const tags = await generateTagsWithAI(
      title.trim(),
      module.trim(),
      description.trim(),
      fileContent
    );

    const duration = Date.now() - startTime;
    console.log(`✅ Tag generation completed in ${duration}ms`);
    console.log(`Generated ${tags.length} tags`);

    if (tags.length === 0) {
      console.warn('⚠️  No tags were generated');
    }

    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║           REQUEST COMPLETED SUCCESSFULLY               ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    return res.status(200).json({
      success: true,
      message: tags.length > 0 
        ? 'Tags generated successfully' 
        : 'No tags could be generated',
      tags: tags || [],
      tagCount: tags?.length || 0
    });

  } catch (error) {
    console.error('\n╔════════════════════════════════════════════════════════╗');
    console.error('║              ERROR IN TAG SUGGESTION                   ║');
    console.error('╚════════════════════════════════════════════════════════╝\n');
    
    console.error('Error Details:');
    console.error('  Type:', error.constructor.name);
    console.error('  Message:', error.message);
    console.error('  Stack:', error.stack);
    
    if (error.response) {
      console.error('  Response Status:', error.response.status);
      console.error('  Response Data:', error.response.data);
    }

    // Handle specific errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: 'File size exceeds 50MB limit',
        tags: []
      });
    }

    if (error.message.includes('Invalid file type')) {
      return res.status(400).json({
        success: false,
        message: error.message,
        tags: []
      });
    }

    // Anthropic API errors
    if (error.status === 401) {
      return res.status(500).json({
        success: false,
        message: 'Authentication failed: Invalid API key',
        tags: [],
        debug: 'Check ANTHROPIC_API_KEY in environment'
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please try again later.',
        tags: []
      });
    }

    if (error.status === 500) {
      return res.status(503).json({
        success: false,
        message: 'AI service temporarily unavailable',
        tags: []
      });
    }

    // Default error
    return res.status(500).json({
      success: false,
      message: 'Failed to generate tag suggestions',
      tags: [],
      error: process.env.NODE_ENV === 'development' 
        ? {
            message: error.message,
            code: error.code,
            status: error.status
          }
        : undefined
    });
  }
});

// Main routes - Safe requiring with fallback
const requireSafe = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.warn(`⚠️  Route file not found: ${modulePath}`);
    return (req, res, next) => {
      res.status(501).json({ 
        message: 'Route not implemented',
        path: req.path 
      });
    };
  }
};

app.use('/api/auth', requireSafe('./routes/auth'));
app.use('/api/resources', requireSafe('./routes/resources'));
app.use('/api/questions', requireSafe('./routes/questions'));
app.use('/api/search', requireSafe('./routes/search'));
app.use('/api/cart', requireSafe('./routes/cart'));
app.use('/api/admin', requireSafe('./routes/admin'));
app.use('/api/analytics', requireSafe('./routes/analytics'));
app.use('/api/notifications', requireSafe('./routes/notifications'));

// ═══════════════════════════════════════════════════════════════════════════
// Error Handling Middleware
// ═══════════════════════════════════════════════════════════════════════════

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    status: 'ERROR',
    message: 'Route not found',
    path: req.path,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ 
      status: 'ERROR',
      message: 'Validation failed',
      errors 
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({ 
      status: 'ERROR',
      message: `${field} already exists` 
    });
  }

  // Mongoose cast error
  if (err.name === 'CastError') {
    return res.status(400).json({ 
      status: 'ERROR',
      message: 'Invalid ID format' 
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ 
      status: 'ERROR',
      message: 'Invalid token' 
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ 
      status: 'ERROR',
      message: 'Token expired' 
    });
  }

  // Multer errors
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      status: 'ERROR',
      message: `File upload error: ${err.message}`
    });
  }

  // Default error
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'ERROR',
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// MongoDB Connection
// ═══════════════════════════════════════════════════════════════════════════

const connectDB = async () => {
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Use IPv4
    };

    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/unilearn',
      options
    );

    console.log('✅ MongoDB Connected Successfully');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);

    // MongoDB connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    // Start server after successful DB connection
    startServer();
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('   Make sure MongoDB is running');
    process.exit(1);
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// Server Initialization
// ═══════════════════════════════════════════════════════════════════════════

const startServer = () => {
  const PORT = process.env.PORT || 5001;
  
  const server = app.listen(PORT, () => {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🚀 UniLearn Hub+ API Server');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Port: ${PORT}`);
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   AI Tags: http://localhost:${PORT}/api/resources/suggest-tags`);
    console.log('═══════════════════════════════════════════════════════');
    
    if (!process.env.ANTHROPIC_API_KEY) {
      console.warn('⚠️  WARNING: ANTHROPIC_API_KEY not set in environment');
    } else {
      console.log('✅ Anthropic API configured');
    }
    
    console.log('');
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);
    
    server.close(async () => {
      console.log('HTTP server closed');
      
      try {
        await mongoose.connection.close();
        console.log('MongoDB connection closed');
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  // Handle shutdown signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    shutdown('UNCAUGHT_EXCEPTION');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    shutdown('UNHANDLED_REJECTION');
  });
};

// ═══════════════════════════════════════════════════════════════════════════
// Initialize Application
// ═══════════════════════════════════════════════════════════════════════════

// Connect to database (will start server after connection)
connectDB();

// Export for testing
module.exports = app;