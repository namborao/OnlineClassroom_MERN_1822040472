const router = require('express').Router();
const course = require('../controllers/courseController');
const material = require('../controllers/materialController');
const enroll = require('../controllers/enrollmentController');
const assignment = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Khóa học
router.get('/', course.getOpenCourses);
router.get('/mine', protect, authorize('teacher'), course.getMyCourses);
router.get('/all', protect, authorize('admin'), course.getAllCourses);
router.get('/:id', course.getCourse);
router.post('/', protect, authorize('teacher'), course.createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), course.updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), course.deleteCourse);

// Tài liệu trong khóa học
router.get('/:courseId/materials', protect, material.getMaterials);
router.post('/:courseId/materials', protect, authorize('teacher', 'admin'), upload.single('file'), material.createMaterial);

// Ghi danh & tiến độ
router.post('/:courseId/enroll', protect, authorize('student'), enroll.enroll);
router.delete('/:courseId/enroll', protect, authorize('student'), enroll.unenroll);
router.get('/:courseId/enrollment', protect, authorize('student'), enroll.myEnrollmentInCourse);
router.post('/:courseId/progress', protect, authorize('student'), enroll.toggleProgress);
router.get('/:courseId/students', protect, authorize('teacher', 'admin'), enroll.getCourseStudents);

// Bài tập trong khóa học
router.get('/:courseId/assignments', protect, assignment.getAssignments);
router.post('/:courseId/assignments', protect, authorize('teacher', 'admin'), assignment.createAssignment);

module.exports = router;
