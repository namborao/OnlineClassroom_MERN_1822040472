const router = require('express').Router();
const e = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('student'), e.myEnrollments);

module.exports = router;
