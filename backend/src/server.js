const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

const app = express();

// ═══════════════════════════════════════════════════════════════════════════
// ENSURE UPLOAD DIRECTORY EXISTS
// ═══════════════════════════════════════════════════════════════════════════

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Created uploads directory:', uploadDir);
}

// ═══════════════════════════════════════════════════════════════════════════
// MIDDLEWARE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

// CORS Configuration
const corsOptions = {
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// Body parsers with increased limits for file uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static file serving for uploads
app.use('/uploads', express.static(uploadDir, {
  maxAge: '1d',
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    // Set proper content type based on file extension
    const ext = path.extname(filePath).toLowerCase();
    const contentTypes = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
    };
    
    if (contentTypes[ext]) {
      res.setHeader('Content-Type', contentTypes[ext]);
    }
  }
}));

// Request logging middleware (development only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    if (req.body && Object.keys(req.body).length > 0) {
      console.log('Body:', req.body);
    }
    if (req.file) {
      console.log('File:', {
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      });
    }
    next();
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════════════════════════════════════════

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/resources',     require('./routes/resources'));
app.use('/api/questions',     require('./routes/questions'));
app.use('/api/discussions',   require('./routes/discussions'));
app.use('/api/search',        require('./routes/search'));
app.use('/api/cart',          require('./routes/cart'));
app.use('/api/admin',         require('./routes/admin'));
app.use('/api/analytics',     require('./routes/analytics'));
app.use('/api/notifications', require('./routes/notifications'));

// ═══════════════════════════════════════════════════════════════════════════
// HEALTH CHECK & ROOT ENDPOINT
// ═══════════════════════════════════════════════════════════════════════════

app.get('/', (req, res) => {
  res.json({
    name: 'UniLearn Hub+ API',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      '/api/health',
      '/api/auth',
      '/api/resources',
      '/api/questions',
      '/api/discussions',
      '/api/search',
      '/api/cart',
      '/api/admin',
      '/api/analytics',
      '/api/notifications'
    ]
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'UniLearn Hub+ API Running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uploadsDir: uploadDir,
    uploadsDirExists: fs.existsSync(uploadDir)
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLING MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════

// 404 Handler - Must be after all routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
    availableEndpoints: [
      '/api/health',
      '/api/auth',
      '/api/resources',
      '/api/questions',
      '/api/discussions',
      '/api/search',
      '/api/cart',
      '/api/admin',
      '/api/analytics',
      '/api/notifications'
    ]
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  console.error('Stack:', err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      success: false,
      message: `${field} already exists`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }

  // Multer errors (file upload)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 50MB.'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field'
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`
    });
  }

  // Default error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && {
      error: err.toString(),
      stack: err.stack
    })
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// DATABASE CONNECTION & SERVER STARTUP
// ═══════════════════════════════════════════════════════════════════════════

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/unilearn';
const PORT = process.env.PORT || 5000;

// MongoDB connection options
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI, mongooseOptions)
  .then(() => {
    console.log('✅ MongoDB Connected');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('🌐 Host:', mongoose.connection.host);
    
    // Start server
    app.listen(PORT, () => {
      console.log('\n' + '═'.repeat(60));
      console.log('🚀 UniLearn Hub+ Server Started Successfully!');
      console.log('═'.repeat(60));
      console.log(`📡 Server running on: http://localhost:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📁 Upload directory: ${uploadDir}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log('═'.repeat(60) + '\n');
    });
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.error('Stack:', err.stack);
    console.error('\n💡 Tips:');
    console.error('  1. Make sure MongoDB is running');
    console.error('  2. Check your MONGODB_URI in .env file');
    console.error('  3. Verify network connectivity');
    console.error('  4. Check MongoDB service status\n');
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n⚠️  SIGTERM received. Closing server gracefully...');
  mongoose.connection.close(false)
    .then(() => {
      console.log('✅ MongoDB connection closed.');
      process.exit(0);
    })
    .catch((closeErr) => {
      console.error('❌ Error closing MongoDB connection:', closeErr);
      process.exit(1);
    });
});

process.on('SIGINT', () => {
  console.log('\n⚠️  SIGINT received. Closing server gracefully...');
  mongoose.connection.close(false)
    .then(() => {
      console.log('✅ MongoDB connection closed.');
      process.exit(0);
    })
    .catch((closeErr) => {
      console.error('❌ Error closing MongoDB connection:', closeErr);
      process.exit(1);
    });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  console.error('Stack:', err.stack);
  // Don't exit in development
  if (process.env.NODE_ENV === 'production') {
    mongoose.connection.close(false, () => {
      process.exit(1);
    });
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  console.error('Stack:', err.stack);
  // Always exit on uncaught exception
  mongoose.connection.close(false, () => {
    process.exit(1);
  });
});

module.exports = app;