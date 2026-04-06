const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Allowed extensions and their expected MIME types
const ALLOWED_MIMES = {
  '.pdf':  ['application/pdf'],
  '.doc':  ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.ppt':  ['application/vnd.ms-powerpoint'],
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  '.jpg':  ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png':  ['image/png'],
};

const ALLOWED_EXTS = Object.keys(ALLOWED_MIMES);

// Disk storage — unique timestamped filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  },
});

// File filter — validates extension AND MIME type
const fileFilter = (req, file, cb) => {
  const ext      = path.extname(file.originalname).toLowerCase();
  const mime     = file.mimetype;
  const allowed  = ALLOWED_MIMES[ext];

  if (!allowed) {
    return cb(
      new multer.MulterError('LIMIT_UNEXPECTED_FILE',
        `File type "${ext}" is not allowed. Accepted: ${ALLOWED_EXTS.join(', ')}`),
      false
    );
  }

  if (!allowed.includes(mime)) {
    return cb(
      new multer.MulterError('LIMIT_UNEXPECTED_FILE',
        `MIME type mismatch for "${ext}". Expected ${allowed.join(' or ')}, got ${mime}`),
      false
    );
  }

  cb(null, true);
};

// Main multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize:  50 * 1024 * 1024, // 50 MB
    files:     1,                // one file per request
    fieldSize: 10 * 1024,        // 10 KB per text field
  },
});

// Error handler middleware — converts multer errors to clean JSON responses
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let message;
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File exceeds the 50 MB size limit.';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Only one file can be uploaded at a time.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = err.message || 'Unexpected file field.';
        break;
      default:
        message = err.message || 'File upload error.';
    }
    return res.status(400).json({ success: false, message, code: err.code });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message || 'Upload failed.' });
  }
  next();
};

module.exports = { upload, handleUploadError };
