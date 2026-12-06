const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, isLocked: u.isLocked });

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) throw new AppError('Vui lòng nhập đủ họ tên, email, mật khẩu');
  // Chỉ cho tự đăng ký Student hoặc Teacher, Admin do hệ thống cấp
  const safeRole = role === 'teacher' ? 'teacher' : 'student';
  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json({ success: true, token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Vui lòng nhập email và mật khẩu');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Email hoặc mật khẩu không đúng', 401);
  if (user.isLocked) throw new AppError('Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên', 403);
  res.json({ success: true, token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
