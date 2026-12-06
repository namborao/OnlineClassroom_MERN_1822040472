const router = require('express').Router();
const c = require('../controllers/materialController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect, authorize('teacher', 'admin'));
router.put('/:id', upload.single('file'), c.updateMaterial);
router.delete('/:id', c.deleteMaterial);

module.exports = router;
