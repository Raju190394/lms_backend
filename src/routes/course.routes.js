const express = require('express');
const path = require('path');
const fs = require('fs');
const { createCourse, getCourses, getCourseById, updateCourse, deleteCourse } = require('../controllers/course.controller');
const { addModule, addLesson, deleteModule, deleteLesson } = require('../controllers/content.controller');
const { authenticate, authorize, optionalAuthenticate } = require('../middlewares/auth.middleware');
const { ROLES } = require('../constants');
const upload = require('../utils/multer');
const { transcodeToHLS } = require('../utils/transcoder');

const router = express.Router();

router.get('/', optionalAuthenticate, getCourses);
router.get('/:id', getCourseById);

// Admin only routes
router.post('/', authenticate, authorize(ROLES.ADMIN), createCourse);
router.put('/:id', authenticate, authorize(ROLES.ADMIN), updateCourse);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN), deleteCourse);

// Content Management
router.post('/:courseId/modules', authenticate, authorize(ROLES.ADMIN), addModule);
router.delete('/modules/:id', authenticate, authorize(ROLES.ADMIN), deleteModule);
router.post('/modules/:moduleId/lessons', authenticate, authorize(ROLES.ADMIN), addLesson);
router.delete('/lessons/:id', authenticate, authorize(ROLES.ADMIN), deleteLesson);

router.post('/upload-video', authenticate, authorize(ROLES.ADMIN), upload.single('video'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a video file' });
  }

  const videoId = path.parse(req.file.filename).name;
  const outputDir = path.join(__dirname, '../../', process.env.UPLOAD_DIR, process.env.HLS_DIR, videoId);
  const inputPath = req.file.path;

  // Start transcoding in background
  transcodeToHLS(inputPath, outputDir)
    .then(() => {
      // Optional: Delete the original mp4 after transcoding to save space
      // fs.unlinkSync(inputPath); 
    })
    .catch(err => console.error("HLS Transcoding failed", err));

  res.status(200).json({ 
    success: true, 
    message: 'Video upload successful. Transcoding started in background.', 
    videoUrl: `/uploads/hls/${videoId}/index.m3u8`,
    fileName: videoId
  });
});

router.post('/upload-thumbnail', authenticate, authorize(ROLES.ADMIN), upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload an image file' });
  }

  const imageUrl = `/uploads/thumbnails/${req.file.filename}`;
  res.status(200).json({ 
    success: true, 
    message: 'Thumbnail upload successful', 
    url: imageUrl
  });
});

module.exports = router;
