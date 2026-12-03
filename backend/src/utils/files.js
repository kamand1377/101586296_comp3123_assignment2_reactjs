const fs = require('fs');
const path = require('path');

// The one folder where pictures are stored: backend/uploads
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

// Delete a stored picture. storedPath looks like "/uploads/abc.jpg".
// path.basename() keeps only "abc.jpg", so a value like "../../server.js" can never escape the folder.
function deleteUpload(storedPath) {
  if (!storedPath) return;
  const filePath = path.join(UPLOAD_DIR, path.basename(storedPath));
  fs.unlink(filePath, () => {}); // ignore "file not found"
}

module.exports = { UPLOAD_DIR, deleteUpload };