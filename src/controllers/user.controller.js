const bcrypt = require('bcrypt');
const prisma = require('../config/db');
const { sendResponse } = require('../utils/response');

const getUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, isVerified: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    sendResponse(res, 200, true, 'Users fetched', users);
  } catch (error) {
    next(error);
  }
};

const verifyUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return sendResponse(res, 400, false, 'You cannot verify/unverify your own account');
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isVerified: true }
    });
    sendResponse(res, 200, true, 'User verified successfully', user);
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, isVerified, isActive } = req.body;
    
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return sendResponse(res, 400, false, 'Email already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'USER',
        isVerified: isVerified || false,
        isActive: isActive !== undefined ? isActive : true
      }
    });

    const { password: _, ...userWithoutPassword } = user;
    sendResponse(res, 201, true, 'User created successfully', userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, name: true, email: true, role: true, isVerified: true, isActive: true }
      });
      sendResponse(res, 200, true, 'User profile fetched', user);
    } catch (error) {
      next(error);
    }
  };

const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isVerified, isActive, password } = req.body;
    const { id } = req.params;

    const data = {
      name,
      email,
      role
    };

    // Prevent self-deactivation or self-unverification
    if (id === req.user.id) {
      // Keep existing values for self
      data.isVerified = req.user.isVerified;
      data.isActive = req.user.isActive;
      data.role = req.user.role; // Also prevent self-demotion
    } else {
      data.isVerified = isVerified;
      data.isActive = isActive;
    }

    // If password is provided, hash it and update
    if (password && password.trim() !== "") {
      data.password = await bcrypt.hash(password, 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, isVerified: true, isActive: true }
    });

    sendResponse(res, 200, true, 'User updated successfully', user);
  } catch (error) {
    if (error.code === 'P2002') {
      return sendResponse(res, 400, false, 'Email already in use');
    }
    next(error);
  }
};

module.exports = { getUsers, verifyUser, createUser, getMe, updateUser };
