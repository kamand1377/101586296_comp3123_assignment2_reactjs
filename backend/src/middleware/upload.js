const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const AppError = require('../utils/AppError');
const { UPLOAD_DIR } = require('../utils/files');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only these image types are allowed. The extension comes from this table,
// never from the user's original file name.
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED[file.mimetype])
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED[file.mimetype]) return cb(null, true);
  cb(new AppError('Only JPEG, PNG or WebP images are allowed', 400));
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 } // 2 MB, one file
}).single('profile_picture');
