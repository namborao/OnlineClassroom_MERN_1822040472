const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getManagedCourse, getAccessibleCourse } = require('../utils/courseAccess');

// POST /api/assignments/:id/submissions   (student; multipart: file và/hoặc text)
exports.submit = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  await getAccessibleCourse(assignment.course, req.user);
  const text = (req.body.text || '').trim();
  if (!text && !req.file) throw new AppError('Vui lòng nhập nội dung hoặc chọn file để nộp');

  let sub = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
  if (sub && sub.score !== null) throw new AppError('Bài đã được chấm điểm, không thể nộp lại', 409);
  if (!sub) sub = new Submission({ assignment: assignment._id, student: req.user._id });
  sub.text = text;
  if (req.file) {
    sub.fileUrl = `/uploads/${req.file.filename}`;
    sub.fileName = req.file.originalname;
  }
  await sub.save();
  res.status(201).json({ success: true, message: 'Nộp bài thành công', data: sub });
});

// GET /api/assignments/:id/submissions   (teacher sở hữu / admin)
exports.getSubmissions = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new AppError('Không tìm thấy bài tập', 404);
  await getManagedCourse(assignment.course, req.user);
  const subs = await Submission.find({ assignment: assignment._id }).populate('student', 'name email').sort({ createdAt: 1 });
  res.json({ success: true, assignment, data: subs });
});

// PATCH /api/submissions/:id/grade   body { score, feedback }
exports.grade = asyncHandler(async (req, res) => {
  const sub = await Submission.findById(req.params.id).populate('assignment');
  if (!sub) throw new AppError('Không tìm thấy bài nộp', 404);
  await getManagedCourse(sub.assignment.course, req.user);
  const score = Number(req.body.score);
  if (Number.isNaN(score) || score < 0 || score > sub.assignment.maxScore) {
    throw new AppError(`Điểm phải từ 0 đến ${sub.assignment.maxScore}`);
  }
  sub.score = score;
  sub.feedback = req.body.feedback || '';
  sub.gradedAt = new Date();
  await sub.save();
  res.json({ success: true, message: 'Đã chấm điểm', data: sub });
});

// GET /api/submissions/my   (student) — bảng điểm của tôi
exports.mySubmissions = asyncHandler(async (req, res) => {
  const subs = await Submission.find({ student: req.user._id })
    .populate({ path: 'assignment', select: 'title maxScore dueDate course', populate: { path: 'course', select: 'title' } })
    .sort({ updatedAt: -1 });
  res.json({ success: true, data: subs.filter((s) => s.assignment) });
});
