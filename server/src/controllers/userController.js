const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users?role=&search=   (admin)
exports.getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    const re = new RegExp(req.query.search, 'i');
    filter.$or = [{ name: re }, { email: re }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

// PATCH /api/users/:id/lock   (admin) — khóa / mở khóa
exports.toggleLock = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  if (String(user._id) === String(req.user._id)) throw new AppError('Không thể tự khóa tài khoản của mình');
  user.isLocked = typeof req.body.isLocked === 'boolean' ? req.body.isLocked : !user.isLocked;
  await user.save();
  res.json({ success: true, message: user.isLocked ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản', data: user });
});

// PATCH /api/users/:id/role   (admin)
exports.changeRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'teacher', 'student'].includes(role)) throw new AppError('Vai trò không hợp lệ');
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  res.json({ success: true, data: user });
});
