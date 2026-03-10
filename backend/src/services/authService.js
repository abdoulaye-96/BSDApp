const bcrypt = require('bcryptjs');
const HTTP_STATUS = require('../utils/httpStatus');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signAccessToken, signRefreshToken, verifyToken } = require('../utils/jwt');

async function registerUser(payload) {
  const exists = await User.findOne({ email: payload.email });
  if (exists) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already in use');
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = await User.create({
    email: payload.email,
    passwordHash,
    role: 'learner', // Toujours créer un learner, jamais un admin via l'inscription
    profile: payload.profile,
  });

  return sanitize(user);
}

async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
  }

  const payload = { sub: user.id, role: user.role };
  return {
    user: sanitize(user),
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

async function refreshTokens(refreshToken) {
  try {
    const payload = verifyToken(refreshToken, { type: 'refresh' });
    const user = await User.findById(payload.sub);
    if (!user) {
      throw new Error('User not found');
    }
    const newPayload = { sub: user.id, role: user.role };
    return {
      accessToken: signAccessToken(newPayload),
      refreshToken: signRefreshToken(newPayload),
    };
  } catch (error) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
  }
}

async function getProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }
  return sanitize(user);
}

function sanitize(user) {
  const { passwordHash, ...rest } = user.toObject();
  return rest;
}

module.exports = { registerUser, authenticateUser, refreshTokens, getProfile };
