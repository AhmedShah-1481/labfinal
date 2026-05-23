const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const ProviderProfile = require('../models/ProviderProfile');
const PasswordResetToken = require('../models/PasswordResetToken');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email already registered' });

  const allowed = ['client', 'provider'];
  const userRole = allowed.includes(role) ? role : 'client';
  const user = await User.create({ name, email, password_hash: password, role: userRole });

  if (userRole === 'provider') {
    await ProviderProfile.create({ user_id: user._id, display_name: name });
  }

  const token = signToken(user._id);
  res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (user.status === 'suspended') return res.status(403).json({ message: 'Account suspended. Contact support.' });

  const token = signToken(user._id);
  res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
};

const getMe = async (req, res) => {
  res.json(req.user);
};

const forgotPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res.json({ message: 'If that email exists, a reset link has been sent.' });
  }

  await PasswordResetToken.deleteMany({ user_id: user._id });

  const { raw, hash } = PasswordResetToken.generateToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); 

  await PasswordResetToken.create({ user_id: user._id, token_hash: hash, expires_at: expiresAt });

  const isDev = process.env.NODE_ENV !== 'production';
  res.json({
    message: 'If that email exists, a reset link has been sent.',
    ...(isDev && { dev_token: raw, note: 'Token exposed for development/testing only. Remove in production.' }),
  });
};

const resetPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const resetToken = await PasswordResetToken.findOne({
    token_hash: tokenHash,
    used: false,
    expires_at: { $gt: new Date() },
  });

  if (!resetToken) {
    return res.status(400).json({ message: 'Invalid or expired reset token.' });
  }

  const user = await User.findById(resetToken.user_id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  user.password_hash = password;
  await user.save();

  resetToken.used = true;
  await resetToken.save();

  res.json({ message: 'Password reset successfully. You can now log in.' });
};

module.exports = { register, login, getMe, forgotPassword, resetPassword };
