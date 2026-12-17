const router = require('express').Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const c = require('../controllers/studentController');

router.use(protect);

// Fixed paths must come before /:id
router.get('/stats', c.getStats);
router.get('/filters', c.getFilterOptions);
router.get('/export', c.exportCsv);

router.route('/').get(c.getStudents).post(upload.single('profileImage'), c.createStudent);
router.route('/:id').get(c.getStudent).put(upload.single('profileImage'), c.updateStudent).delete(c.deleteStudent);

module.exports = router;
