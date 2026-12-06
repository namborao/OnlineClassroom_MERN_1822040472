const router = require('express').Router();
const s = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/my', authorize('student'), s.mySubmissions);
router.patch('/:id/grade', authorize('teacher', 'admin'), s.grade);

module.exports = router;
