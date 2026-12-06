const Material = require('../models/Material');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getManagedCourse, getAccessibleCourse } = require('../utils/courseAccess');

// GET /api/courses/:courseId/materials
exports.getMaterials = asyncHandler(async (req, res) => {
  await getAccessibleCourse(req.params.courseId, req.user);
  const materials = await Material.find({ course: req.params.courseId }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: materials });
});

// POST /api/courses/:courseId/materials   (multipart: file khi type=pdf)
exports.createMaterial = asyncHandler(async (req, res) => {
  await getManagedCourse(req.params.courseId, req.user);
  const { title, type, videoUrl, content, order } = req.body;
  if (type === 'pdf' && !req.file) throw new AppError('Vui lòng chọn file tài liệu');
  if (type === 'video' && !videoUrl) throw new AppError('Vui lòng nhập link video');
  if (type === 'reading' && !content) throw new AppError('Vui lòng nhập nội dung bài đọc');
  const material = await Material.create({
    course: req.params.courseId,
    title,
    type,
    videoUrl: type === 'video' ? videoUrl : '',
    content: type === 'reading' ? content : '',
    fileUrl: req.file ? `/uploads/${req.file.filename}` : '',
    order: Number(order) || 0,
  });
  res.status(201).json({ success: true, data: material });
});

// PUT /api/materials/:id
exports.updateMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) throw new AppError('Không tìm thấy tài liệu', 404);
  await getManagedCourse(material.course, req.user);
  ['title', 'videoUrl', 'content', 'order'].forEach((k) => {
    if (req.body[k] !== undefined) material[k] = req.body[k];
  });
  if (req.file) material.fileUrl = `/uploads/${req.file.filename}`;
  await material.save();
  res.json({ success: true, data: material });
});

// DELETE /api/materials/:id
exports.deleteMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) throw new AppError('Không tìm thấy tài liệu', 404);
  await getManagedCourse(material.course, req.user);
  await Enrollment.updateMany({ course: material.course }, { $pull: { completedMaterials: material._id } });
  await material.deleteOne();
  res.json({ success: true, message: 'Đã xóa tài liệu' });
});
