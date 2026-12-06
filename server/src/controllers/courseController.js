const Course = require('../models/Course');
const Material = require('../models/Material');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getManagedCourse } = require('../utils/courseAccess');

// Đếm số SV ghi danh cho danh sách khóa học
const withStudentCount = async (courses) => {
  const ids = courses.map((c) => c._id);
  const counts = await Enrollment.aggregate([
    { $match: { course: { $in: ids } } },
    { $group: { _id: '$course', n: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return courses.map((c) => ({ ...c, studentCount: map[String(c._id)] || 0 }));
};

// GET /api/courses?search=&category=   (public — các lớp đang mở)
exports.getOpenCourses = asyncHandler(async (req, res) => {
  const filter = { status: 'open' };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.title = new RegExp(req.query.search, 'i');
  const courses = await Course.find(filter)
    .populate('teacher', 'name email')
    .populate('category', 'name')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, data: await withStudentCount(courses) });
});

// GET /api/courses/mine   (teacher)
exports.getMyCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ teacher: req.user._id }).populate('category', 'name').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: await withStudentCount(courses) });
});

// GET /api/courses/all   (admin — toàn hệ thống)
exports.getAllCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find()
    .populate('teacher', 'name email')
    .populate('category', 'name')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, data: await withStudentCount(courses) });
});

// GET /api/courses/:id   (public — thông tin chung)
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('teacher', 'name email').populate('category', 'name').lean();
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  const [studentCount, materialCount, assignmentCount] = await Promise.all([
    Enrollment.countDocuments({ course: course._id }),
    Material.countDocuments({ course: course._id }),
    Assignment.countDocuments({ course: course._id }),
  ]);
  res.json({ success: true, data: { ...course, studentCount, materialCount, assignmentCount } });
});

// POST /api/courses   (teacher)
exports.createCourse = asyncHandler(async (req, res) => {
  const { title, description, category, thumbnail, status } = req.body;
  const course = await Course.create({ title, description, category: category || undefined, thumbnail, status, teacher: req.user._id });
  res.status(201).json({ success: true, data: course });
});

// PUT /api/courses/:id   (teacher sở hữu hoặc admin)
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await getManagedCourse(req.params.id, req.user);
  ['title', 'description', 'category', 'thumbnail', 'status'].forEach((k) => {
    if (req.body[k] !== undefined) course[k] = req.body[k] === '' && k === 'category' ? undefined : req.body[k];
  });
  await course.save();
  res.json({ success: true, data: course });
});

// DELETE /api/courses/:id   (teacher sở hữu hoặc admin) — xóa kèm dữ liệu liên quan
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await getManagedCourse(req.params.id, req.user);
  const assignmentIds = (await Assignment.find({ course: course._id }, '_id')).map((a) => a._id);
  await Promise.all([
    Material.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
    Submission.deleteMany({ assignment: { $in: assignmentIds } }),
    Assignment.deleteMany({ course: course._id }),
  ]);
  await course.deleteOne();
  res.json({ success: true, message: 'Đã xóa khóa học' });
});
