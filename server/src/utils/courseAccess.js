const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('./AppError');

// Trả về khóa học nếu user là giảng viên sở hữu hoặc admin
exports.getManagedCourse = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  if (user.role !== 'admin' && String(course.teacher) !== String(user._id)) {
    throw new AppError('Bạn không phải giảng viên của khóa học này', 403);
  }
  return course;
};

// Trả về khóa học nếu user được phép xem nội dung (chủ khóa, admin, hoặc SV đã ghi danh)
exports.getAccessibleCourse = async (courseId, user) => {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Không tìm thấy khóa học', 404);
  if (user.role === 'admin' || String(course.teacher) === String(user._id)) return course;
  const enrolled = await Enrollment.exists({ course: courseId, student: user._id });
  if (!enrolled) throw new AppError('Bạn cần ghi danh để xem nội dung khóa học', 403);
  return course;
};
