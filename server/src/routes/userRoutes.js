const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/', c.getUsers);
router.patch('/:id/lock', c.toggleLock);
router.patch('/:id/role', c.changeRole);

module.exports = router;
