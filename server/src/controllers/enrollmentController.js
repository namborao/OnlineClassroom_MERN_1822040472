const Course = require('../models/Course');
const Material = require('../models/Material');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getManagedCourse } = require('../utils/courseAccess');

// POST /api/courses/:courseId/enroll   (student)
exports.enroll = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  if (course.status !== 'open') throw new AppError('Khóa học đã đóng ghi danh');
  const exists = await Enrollment.findOne({ course: course._id, student: req.user._id });
  if (exists) throw new AppError('Bạn đã ghi danh khóa học này', 409);
  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  res.status(201).json({ success: true, message: 'Ghi danh thành công', data: enrollment });
});

// DELETE /api/courses/:courseId/enroll   (student — hủy ghi danh)
exports.unenroll = asyncHandler(async (req, res) => {
  const r = await Enrollment.findOneAndDelete({ course: req.params.courseId, student: req.user._id });
  if (!r) throw new AppError('Bạn chưa ghi danh khóa học này', 404);
  res.json({ success: true, message: 'Đã hủy ghi danh' });
});

// GET /api/enrollments/my   (student) — khóa học của tôi + tiến độ
exports.myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', populate: [{ path: 'teacher', select: 'name' }, { path: 'category', select: 'name' }] })
    .sort({ createdAt: -1 })
    .lean();
  const valid = enrollments.filter((e) => e.course);
  const totals = await Material.aggregate([
    { $match: { course: { $in: valid.map((e) => e.course._id) } } },
    { $group: { _id: '$course', n: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(totals.map((t) => [String(t._id), t.n]));
  const data = valid.map((e) => {
    const total = map[String(e.course._id)] || 0;
    const done = e.completedMaterials.length;
    return { ...e, totalMaterials: total, progress: total ? Math.round((done / total) * 100) : 0 };
  });
  res.json({ success: true, data });
});

// GET /api/courses/:courseId/enrollment   (student) — trạng thái ghi danh của tôi
exports.myEnrollmentInCourse = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ course: req.params.courseId, student: req.user._id });
  res.json({ success: true, data: enrollment });
});

// POST /api/courses/:courseId/progress   (student) body { materialId } — đánh dấu hoàn thành / bỏ đánh dấu
exports.toggleProgress = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findOne({ course: req.params.courseId, student: req.user._id });
  if (!enrollment) throw new AppError('Bạn chưa ghi danh khóa học này', 403);
  const material = await Material.findOne({ _id: req.body.materialId, course: req.params.courseId });
  if (!material) throw new AppError('Tài liệu không thuộc khóa học', 404);
  const idx = enrollment.completedMaterials.findIndex((m) => String(m) === String(material._id));
  if (idx >= 0) enrollment.completedMaterials.splice(idx, 1);
  else enrollment.completedMaterials.push(material._id);
  await enrollment.save();
  res.json({ success: true, data: enrollment });
});

// GET /api/courses/:courseId/students   (teacher sở hữu / admin)
exports.getCourseStudents = asyncHandler(async (req, res) => {
  await getManagedCourse(req.params.courseId, req.user);
  const total = await Material.countDocuments({ course: req.params.courseId });
  const list = await Enrollment.find({ course: req.params.courseId }).populate('student', 'name email isLocked').sort({ createdAt: 1 }).lean();
  const data = list.map((e) => ({
    ...e,
    progress: total ? Math.round((e.completedMaterials.length / total) * 100) : 0,
  }));
  res.json({ success: true, data });
});
