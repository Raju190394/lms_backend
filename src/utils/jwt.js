const jwt = require('jsonwebtoken');

const generateTokens = (userId, role) => {
  const accessToken = jwt.sign({ userId, role }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '15m'
  });

  const refreshToken = jwt.sign({ userId, role }, process.env.JWT_REFRESH_SECRET || 'refresh-secret', {
    expiresIn: '7d'
  });

  return { accessToken, refreshToken };
};

const verifyToken = (token, isRefresh = false) => {
  try {
    const secret = isRefresh ? (process.env.JWT_REFRESH_SECRET || 'refresh-secret') : (process.env.JWT_SECRET || 'secret');
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
};

module.exports = { generateTokens, verifyToken };
