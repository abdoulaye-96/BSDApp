const HTTP_STATUS = require('../utils/httpStatus');
const asyncHandler = require('../utils/asyncHandler');
const { registerUser, authenticateUser, refreshTokens, getProfile } = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  res.status(HTTP_STATUS.CREATED).json({ user });
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authenticateUser(req.body);
  res.json({ user, accessToken, refreshToken });
});

const refresh = asyncHandler(async (req, res) => {
  const tokens = await refreshTokens(req.body.refreshToken);
  res.json(tokens);
});

const me = asyncHandler(async (req, res) => {
  const user = await getProfile(req.user.sub);
  res.json({ user });
});

module.exports = { register, login, refresh, me };

