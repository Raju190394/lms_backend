require('dotenv').config();
const fs = require('fs');
const path = require('path');
const app = require('./src/app');

// Ensure upload directories exist
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const hlsDirName = process.env.HLS_DIR || 'hls';
const hlsDir = path.join(uploadDir, hlsDirName);
const videosDir = path.join(uploadDir, 'videos');

[uploadDir, hlsDir, videosDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
