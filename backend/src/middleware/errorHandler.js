const multer = require('multer');
const logger = require('../config/logger');
const { deleteUpload } = require('../utils/files');

module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  // NEW in A2: if the request failed, don't keep a picture that was just uploaded
  if (req.file) deleteUpload(req.file.filename);

  if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }

  // NEW in A2: Multer errors (file too large, too many files, wrong field name)
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') { status = 413; message = 'Image must be 2 MB or smaller'; }
    else { status = 400; message = 'Invalid file upload'; }
  }

  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue).find(k => k !== 'user') || 'Record';
    message = `${field} already exists`;
  }

  if (err.name === 'CastError') { status = 400; message = 'Invalid ID format'; }

  if (err.name === 'ValidationError') {
    status = 400; message = 'Validation failed';
    errors = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  }

  if (status === 500) {
    logger.error('Unhandled error', { message: err.message, stack: err.stack, path: req.originalUrl });
    message = 'Internal server error';
  } else {
    logger.warn('Request failed', { status, message, path: req.originalUrl });
  }

  res.status(status).json({ success: false, message, errors });
};
