const express = require('express');
const { streamVideo } = require('../controllers/stream.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/:lessonId/index.m3u8', authenticate, streamVideo);
router.get('/:lessonId/:segment', authenticate, streamVideo);

module.exports = router;
