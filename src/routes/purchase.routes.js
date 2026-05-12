const express = require('express');
const { getMyCourses, purchaseCourse } = require('../controllers/purchase.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/my-courses', authenticate, getMyCourses);
router.post('/buy', authenticate, purchaseCourse);

module.exports = router;
