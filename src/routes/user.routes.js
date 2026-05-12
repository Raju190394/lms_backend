const express = require('express');
const { getUsers, verifyUser, createUser, getMe } = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../constants');

const router = express.Router();

router.get('/me', authenticate, getMe);

// Admin only
router.get('/', authenticate, authorize(ROLES.ADMIN), getUsers);
router.post('/', authenticate, authorize(ROLES.ADMIN), createUser);
router.patch('/:id/verify', authenticate, authorize(ROLES.ADMIN), verifyUser);
router.put('/:id', authenticate, authorize(ROLES.ADMIN), require('../controllers/user.controller').updateUser);

module.exports = router;
