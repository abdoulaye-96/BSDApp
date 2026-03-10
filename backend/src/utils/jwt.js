const jwt = require('jsonwebtoken');

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', { expiresIn: ACCESS_TOKEN_TTL });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret', { expiresIn: REFRESH_TOKEN_TTL });
}

function verifyToken(token, options = {}) {
  const secret = options.type === 'refresh' ? process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret' : process.env.JWT_SECRET || 'dev-secret';
  return jwt.verify(token, secret);
}

module.exports = { signAccessToken, signRefreshToken, verifyToken };

