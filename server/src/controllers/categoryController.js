const Category = require('../models/Category');
const Course = require('../models/Course');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 }).lean();
  const counts = await Course.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json({ success: true, data: categories.map((c) => ({ ...c, courseCount: map[String(c._id)] || 0 })) });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);
  res.json({ success: true, data: category });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const used = await Course.countDocuments({ category: req.params.id });
  if (used) throw new AppError(`Danh mục đang có ${used} khóa học, không thể xóa`, 409);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Không tìm thấy danh mục', 404);
  res.json({ success: true, message: 'Đã xóa danh mục' });
});
