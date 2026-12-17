const router = require('express').Router();
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');
const c = require('../controllers/authController');

// Registration is open only for the very first admin; after that only a logged-in admin can create more.
const restrictRegister = async (req, res, next) => {
  try {
    if ((await Admin.estimatedDocumentCount()) === 0) return next();
    return protect(req, res, next);
  } catch (err) { next(err); }
};

router.post('/login', c.login);
router.post('/register', restrictRegister, c.register);
router.get('/me', protect, c.me);
router.put('/profile', protect, c.updateProfile);

module.exports = router;
