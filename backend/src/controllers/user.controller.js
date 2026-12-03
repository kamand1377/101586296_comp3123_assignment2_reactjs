const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../services/token.service');
const logger = require('../config/logger');

exports.signup = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const existing = await User.findOne({ $or: [{ username }, { email }] });
  if (existing) {
    const field = existing.username === username ? 'Username' : 'Email';
    throw new AppError(`${field} already exists`, 409);
  }

  const user = await User.create({ username, email, password });
  logger.info('User registered', { userId: user._id });
  res.status(201).json({ success: true, message: 'User created', user });
});

exports.login = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  const filter = username ? { username } : { email: email.toLowerCase() };

  const user = await User.findOne(filter).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    logger.warn('Login failed', { identifier: username || email });
    throw new AppError('Invalid credentials', 401);
  }

  logger.info('Login success', { userId: user._id });
  res.status(200).json({
    success: true,
    message: 'Login successful',
    token: signToken(user._id),
    user: { id: user._id, username: user.username, email: user.email } // NEW in A2: the navbar shows the username
  });
});