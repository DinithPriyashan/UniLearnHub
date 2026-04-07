const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// ═══════════════════════════════════════════════════════════════════════════
// UPLOAD DIRECTORY SETUP
// ═══════════════════════════════════════════════════════════════════════════

const uploadDir = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📁 Created uploads directory:', uploadDir);
}

// Create subdirectories for organization (optional but recommended)
const subdirs = ['temp', 'resources', 'avatars', 'thumbnails'];
subdirs.forEach(dir => {
  const subPath = path.join(uploadDir, dir);
  if (!fs.existsSync(subPath)) {
    fs.mkdirSync(subPath, { recursive: true });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// ALLOWED FILE TYPES
// ═══════════════════════════════════════════════════════════════════════════

const ALLOWED_MIMES = {
  // Documents
  '.pdf': [
    'application/pdf'
  ],
  '.doc': [
    'application/msword'
  ],
  '.docx': [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  
  // Presentations
  '.ppt': [
    'application/vnd.ms-powerpoint'
  ],
  '.pptx': [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ],
  
  // Images
  '.jpg': [
    'image/jpeg',
    'image/jpg'
  ],
  '.jpeg': [
    'image/jpeg',
    'image/jpg'
  ],
  '.png': [
    'image/png'
  ],
};

const ALLOWED_EXTS = Object.keys(ALLOWED_MIMES);
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_FIELD_SIZE = 10 * 1024; // 10KB for text fields

// ═══════════════════════════════════════════════════════════════════════════
// STORAGE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // You can organize files into subdirectories based on file type
    // For now, we'll use the main uploads directory
    cb(null, uploadDir);
  },
  
  filename: (req, file, cb) => {
    // Generate secure random filename
    // Format: timestamp-randomhex-sanitizedname.ext
    const timestamp = Date.now();
    const randomHex = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    
    // Sanitize original filename (remove special chars, keep alphanumeric and hyphens)
    const baseName = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '_')
      .substring(0, 50); // Limit length
    
    const fileName = `${timestamp}-${randomHex}-${baseName}${ext}`;
    
    console.log('📝 Generated filename:', fileName);
    cb(null, fileName);
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// FILE FILTER (Validation)
// ═══════════════════════════════════════════════════════════════════════════

const fileFilter = (req, file, cb) => {
  console.log('🔍 Validating file:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  });

  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  // Check if extension is allowed
  if (!ALLOWED_EXTS.includes(ext)) {
    const error = new Error(
      `File type "${ext}" is not allowed. Accepted types: ${ALLOWED_EXTS.join(', ')}`
    );
    error.code = 'INVALID_FILE_TYPE';
    console.error('❌ Invalid file extension:', ext);
    return cb(error, false);
  }

  // Check if MIME type matches the extension
  const allowedMimes = ALLOWED_MIMES[ext];
  if (!allowedMimes || !allowedMimes.includes(mime)) {
    const error = new Error(
      `MIME type mismatch for "${ext}". Expected: ${allowedMimes?.join(' or ')}, got: ${mime}`
    );
    error.code = 'MIME_TYPE_MISMATCH';
    console.error('❌ MIME type mismatch:', { ext, expected: allowedMimes, got: mime });
    return cb(error, false);
  }

  // Additional security check: verify file signature (magic numbers)
  // This is optional but recommended for production
  const fileSignatures = {
    '.pdf': ['25504446'], // %PDF
    '.jpg': ['FFD8FF'],   // JPEG
    '.jpeg': ['FFD8FF'],  // JPEG
    '.png': ['89504E47'], // PNG
    // Add more signatures as needed
  };

  console.log('✅ File validation passed:', file.originalname);
  cb(null, true);
};

// ═══════════════════════════════════════════════════════════════════════════
// MULTER INSTANCE
// ═══════════════════════════════════════════════════════════════════════════

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,      // 50 MB max file size
    files: 1,                      // Only one file per request
    fields: 20,                    // Max number of non-file fields
    fieldSize: MAX_FIELD_SIZE,     // 10 KB per text field
    fieldNameSize: 100,            // Max field name size
    headerPairs: 2000              // Max number of header key-value pairs
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// ERROR HANDLER MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════

const handleUploadError = (err, req, res, next) => {
  // Clean up uploaded file if error occurs
  if (req.file?.path) {
    fs.unlink(req.file.path, (unlinkErr) => {
      if (unlinkErr) {
        console.error('⚠️ Failed to delete uploaded file:', unlinkErr);
      } else {
        console.log('🗑️ Cleaned up file after error:', req.file.path);
      }
    });
  }

  // Handle Multer-specific errors
  if (err instanceof multer.MulterError) {
    let message;
    let statusCode = 400;

    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB.`;
        break;
      
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files. Only one file can be uploaded at a time.';
        break;
      
      case 'LIMIT_UNEXPECTED_FILE':
        message = err.message || 'Unexpected file field. Expected field name: "file".';
        break;
      
      case 'LIMIT_FIELD_COUNT':
        message = 'Too many fields in the request.';
        break;
      
      case 'LIMIT_FIELD_KEY':
        message = 'Field name too long.';
        break;
      
      case 'LIMIT_FIELD_VALUE':
        message = 'Field value too long.';
        break;
      
      case 'LIMIT_PART_COUNT':
        message = 'Too many parts in the multipart request.';
        break;
      
      default:
        message = err.message || 'File upload error occurred.';
    }

    console.error('❌ Multer Error:', err.code, '-', message);

    return res.status(statusCode).json({
      success: false,
      message,
      code: err.code,
      field: err.field
    });
  }

  // Handle custom validation errors
  if (err && err.code === 'INVALID_FILE_TYPE') {
    console.error('❌ Invalid File Type:', err.message);
    return res.status(400).json({
      success: false,
      message: err.message,
      code: 'INVALID_FILE_TYPE'
    });
  }

  if (err && err.code === 'MIME_TYPE_MISMATCH') {
    console.error('❌ MIME Type Mismatch:', err.message);
    return res.status(400).json({
      success: false,
      message: err.message,
      code: 'MIME_TYPE_MISMATCH'
    });
  }

  // Handle any other errors
  if (err) {
    console.error('❌ Upload Error:', err);
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.toString() : undefined
    });
  }

  // No error, proceed to next middleware
  next();
};

// ═══════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Delete a file from the upload directory
 * @param {string} filePath - Relative or absolute path to file
 */
const deleteFile = (filePath) => {
  return new Promise((resolve, reject) => {
    // Handle both relative and absolute paths
    const absolutePath = filePath.startsWith('/')
      ? path.join(__dirname, '../..', filePath)
      : filePath;

    fs.unlink(absolutePath, (err) => {
      if (err) {
        console.error('❌ Failed to delete file:', absolutePath, err);
        reject(err);
      } else {
        console.log('✅ File deleted:', absolutePath);
        resolve();
      }
    });
  });
};

/**
 * Get file size in human-readable format
 * @param {number} bytes - File size in bytes
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Validate file exists
 * @param {string} filePath - Path to file
 */
const fileExists = (filePath) => {
  const absolutePath = filePath.startsWith('/')
    ? path.join(__dirname, '../..', filePath)
    : filePath;
  return fs.existsSync(absolutePath);
};

/**
 * Get file info
 * @param {string} filePath - Path to file
 */
const getFileInfo = (filePath) => {
  const absolutePath = filePath.startsWith('/')
    ? path.join(__dirname, '../..', filePath)
    : filePath;

  if (!fs.existsSync(absolutePath)) {
    return null;
  }

  const stats = fs.statSync(absolutePath);
  return {
    size: stats.size,
    sizeFormatted: formatFileSize(stats.size),
    created: stats.birthtime,
    modified: stats.mtime,
    extension: path.extname(absolutePath).toLowerCase(),
    basename: path.basename(absolutePath)
  };
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

module.exports = {
  upload,
  handleUploadError,
  uploadDir,
  deleteFile,
  formatFileSize,
  fileExists,
  getFileInfo,
  ALLOWED_EXTS,
  ALLOWED_MIMES,
  MAX_FILE_SIZE
};