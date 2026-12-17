const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const publicAdmin = (a) => ({ id: a._id, name: a.name, email: a.email });

// Open only while no admin exists (first-run setup); afterwards an existing admin must be logged in (see routes).
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const admin = await Admin.create({ name, email, password });
    res.status(201).json({ token: sign(admin._id), admin: publicAdmin(admin) });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!admin || !(await admin.matchPassword(password)))
      return res.status(401).json({ message: 'Incorrect email or password' });
    res.json({ token: sign(admin._id), admin: publicAdmin(admin) });
  } catch (err) { next(err); }
};

exports.me = (req, res) => res.json({ admin: publicAdmin(req.admin) });

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+password');
    if (name) admin.name = name;
    if (newPassword) {
      if (!currentPassword || !(await admin.matchPassword(currentPassword)))
        return res.status(400).json({ message: 'Current password is incorrect' });
      admin.password = newPassword;
    }
    await admin.save();
    res.json({ admin: publicAdmin(admin), message: 'Profile updated' });
  } catch (err) { next(err); }
};
