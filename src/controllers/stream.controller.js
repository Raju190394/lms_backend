const fs = require('fs');
const path = require('path');
const prisma = require('../config/db');

const streamVideo = async (req, res, next) => {
  try {
    const { lessonId, segment } = req.params;

    // 1. Fetch lesson and ensure access
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: true }
    });

    if (!lesson || !lesson.videoUrl) {
      return res.status(404).send('Video not found');
    }

    const courseId = lesson.module.courseId;

    // Purchase check for non‑admin users
    if (req.user.role !== 'ADMIN') {
      const purchase = await prisma.purchase.findUnique({
        where: { userId_courseId: { userId: req.user.id, courseId } }
      });
      if (!purchase) return res.status(403).send('You must purchase this course to view the video');
      if (lesson.releaseDate && new Date(lesson.releaseDate) > new Date()) {
        return res.status(403).send('Video is not released yet');
      }
    }

    // 2. Resolve video paths
    const urlParts = lesson.videoUrl.split('/');
    let videoId;
    if (lesson.videoUrl.includes('/hls/')) {
      // Expecting /uploads/hls/<videoId>/index.m3u8
      videoId = urlParts[urlParts.length - 2];
    } else {
      // Expecting /uploads/videos/<filename>.mp4 or /uploads/<filename>.mp4
      videoId = path.parse(urlParts[urlParts.length - 1]).name;
    }

    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    const hlsDir = process.env.HLS_DIR || 'hls';
    
    const hlsBase = path.join(__dirname, '../../', uploadDir, hlsDir, videoId);
    const videoBase = path.join(__dirname, '../../', uploadDir, 'videos');

    // Determine requested file name
    let fileName;
    if (!segment) {
      fileName = lesson.videoUrl.endsWith('.m3u8') ? 'index.m3u8' : path.basename(lesson.videoUrl);
    } else {
      fileName = segment === 'video.mp4' ? `${videoId}.mp4` : segment;
    }

    // Build absolute path
    let videoPath = path.join(hlsBase, fileName);

    // Fallback to MP4 in HLS folder or legacy videos folder when playlist missing
    if (!fs.existsSync(videoPath) && fileName === 'index.m3u8') {
      const mp4InHls = path.join(hlsBase, `${videoId}.mp4`);
      if (fs.existsSync(mp4InHls)) {
        res.setHeader('Content-Type', 'video/mp4');
        return fs.createReadStream(mp4InHls).pipe(res);
      }
      const legacyMp4 = path.join(videoBase, `${videoId}.mp4`);
      if (fs.existsSync(legacyMp4)) {
        res.setHeader('Content-Type', 'video/mp4');
        return fs.createReadStream(legacyMp4).pipe(res);
      }
    }

    // Additional MP4 fallback for specific segment requests
    if (!fs.existsSync(videoPath) && fileName.endsWith('.mp4')) {
      const fallbackHlsMp4 = path.join(hlsBase, `${videoId}.mp4`);
      if (fs.existsSync(fallbackHlsMp4)) {
        res.setHeader('Content-Type', 'video/mp4');
        return fs.createReadStream(fallbackHlsMp4).pipe(res);
      }
      const fallbackLegacy = path.join(videoBase, `${videoId}.mp4`);
      if (fs.existsSync(fallbackLegacy)) {
        res.setHeader('Content-Type', 'video/mp4');
        return fs.createReadStream(fallbackLegacy).pipe(res);
      }
    }

    if (!fs.existsSync(videoPath)) {
      return res.status(404).send('File missing');
    }

    // 3. Serve the file with correct content type
    const contentType = fileName.endsWith('.m3u8')
      ? 'application/x-mpegURL'
      : fileName.endsWith('.mp4')
      ? 'video/mp4'
      : 'video/MP2T';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    fs.createReadStream(videoPath).pipe(res);
  } catch (error) {
    next(error);
  }
};

module.exports = { streamVideo };
