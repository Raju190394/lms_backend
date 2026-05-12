const bcrypt = require('bcrypt');
const prisma = require('../config/db');
const { generateTokens } = require('../utils/jwt');

const register = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw { statusCode: 400, message: 'Email already in use' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword
    }
  });

  return { id: user.id, name: user.name, email: user.email, role: user.role };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw { statusCode: 401, message: 'Invalid credentials' };
  }

  if (!user.isActive) {
    throw { statusCode: 403, message: 'Your account has been disabled. Please contact support.' };
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw { statusCode: 401, message: 'Invalid credentials' };
  }

  const tokens = generateTokens(user.id, user.role);
  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, isVerified: user.isVerified },
    ...tokens
  };
};

module.exports = { register, login };
