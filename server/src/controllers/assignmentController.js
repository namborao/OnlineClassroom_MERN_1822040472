const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getManagedCourse, getAccessibleCourse } = require('../utils/courseAccess');

// GET /api/courses/:courseId/assignments — SV thấy kèm bài nộp của mình
exports.getAssignments = asyncHandler(async (req, res) => {
  await getAccessibleCourse(req.params.courseId, req.user);
  const assignments = await Assignment.find({ course: req.params.courseId }).sort({ dueDate: 1, createdAt: 1 }).lean();
  const ids = assignments.map((a) => a._id);
  if (req.user.role === 'student') {
    const subs = await Submission.find({ assignment: { $in: ids }, student: req.user._id }).lean();
    const map = Object.fromEntries(subs.map((s) => [String(s.assignment), s]));
    return res.json({ success: true, data: assignments.map((a) => ({ ...a, mySubmission: map[String(a._id)] || null })) });
  }
  const counts = await Submission.aggregate([
    { $match: { assignment: { $in: ids } } },
    { $group: { _id: '$assignment', n: { $sum: 1 }, graded: { $sum: { $cond: [{ $ne: ['$score', null] }, 1, 0] } } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  res.json({
    success: true,
    data: assignments.map((a) => ({
      ...a,
      submissionCount: map[String(a._id)]?.n || 0,
      gradedCount: map[String(a._id)]?.graded || 0,
    })),
  });
});

// POST /api/courses/:courseId/assignments   (teacher)
exports.createAssignment = asyncHandler(async (req, res) => {
  await getManagedCourse(req.params.courseId, req.user);
  const { title, description, dueDate, maxScore } = req.body;
  const assignment = await Assignment.create({ course: req.params.courseId, title, description, dueDate, maxScore });
  res.status(201).json({ success: true, data: assignment });
});

// PUT /api/assignments/:id
exports.updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  await getManagedCourse(assignment.course, req.user);
  ['title', 'description', 'dueDate', 'maxScore'].forEach((k) => {
    if (req.body[k] !== undefined) assignment[k] = req.body[k];
  });
  await assignment.save();
  res.json({ success: true, data: assignment });
});

// DELETE /api/assignments/:id
exports.deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  await getManagedCourse(assignment.course, req.user);
  await Submission.deleteMany({ assignment: assignment._id });
  await assignment.deleteOne();
  res.json({ success: true, message: 'Đã xóa bài tập' });
});
