const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const removeImage = (rel) => {
  if (!rel) return;
  fs.unlink(path.join(__dirname, '..', rel), () => {});
};

function buildQuery(q) {
  const filter = {};
  if (q.search && q.search.trim()) {
    const rx = new RegExp(escapeRegex(q.search.trim()), 'i');
    filter.$or = [{ fullName: rx }, { rollNumber: rx }, { email: rx }, { registrationNumber: rx }];
  }
  ['className', 'gender', 'department'].forEach((k) => { if (q[k]) filter[k] = q[k]; });
  return filter;
}
const buildSort = (q) => {
  const field = q.sortBy === 'admissionDate' ? 'admissionDate' : q.sortBy === 'fullName' ? 'fullName' : 'createdAt';
  return { [field]: q.order === 'asc' ? 1 : -1 };
};

exports.createStudent = async (req, res, next) => {
  try {
    const data = { ...req.body };
    delete data.profileImage;
    if (req.file) data.profileImage = `/uploads/${req.file.filename}`;
    const student = await Student.create(data);
    res.status(201).json(student);
  } catch (err) {
    if (req.file) removeImage(`/uploads/${req.file.filename}`);
    next(err);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const filter = buildQuery(req.query);
    const [students, total] = await Promise.all([
      Student.find(filter).sort(buildSort(req.query)).collation({ locale: 'en', strength: 2 })
        .skip((page - 1) * limit).limit(limit),
      Student.countDocuments(filter),
    ]);
    res.json({ students, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (err) { next(err); }
};

exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) { next(err); }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      if (req.file) removeImage(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Student not found' });
    }
    const oldImage = student.profileImage;
    const data = { ...req.body };
    delete data.profileImage;
    student.set(data);
    if (req.file) student.profileImage = `/uploads/${req.file.filename}`;
    else if (req.body.removeImage === 'true') student.profileImage = '';
    await student.save();
    if (oldImage && oldImage !== student.profileImage) removeImage(oldImage);
    res.json(student);
  } catch (err) {
    if (req.file) removeImage(`/uploads/${req.file.filename}`);
    next(err);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    removeImage(student.profileImage);
    res.json({ message: 'Student deleted' });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [total, male, female, other, recent, byClass] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ gender: 'Male' }),
      Student.countDocuments({ gender: 'Female' }),
      Student.countDocuments({ gender: 'Other' }),
      Student.find().sort({ createdAt: -1 }).limit(5),
      Student.aggregate([{ $group: { _id: '$className', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    ]);
    res.json({ total, male, female, other, recent, byClass: byClass.map((c) => ({ className: c._id, count: c.count })) });
  } catch (err) { next(err); }
};

exports.getFilterOptions = async (req, res, next) => {
  try {
    const [classes, departments] = await Promise.all([Student.distinct('className'), Student.distinct('department')]);
    res.json({ classes: classes.sort(), departments: departments.sort() });
  } catch (err) { next(err); }
};

exports.exportCsv = async (req, res, next) => {
  try {
    const students = await Student.find(buildQuery(req.query)).sort(buildSort(req.query));
    const cols = ['fullName', 'fatherName', 'rollNumber', 'registrationNumber', 'email', 'phone', 'gender',
      'dateOfBirth', 'className', 'department', 'address', 'admissionDate'];
    const esc = (v) => {
      let s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? '');
      if (/^[=+\-@]/.test(s)) s = `'${s}`; // neutralise spreadsheet formula injection
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = [cols.join(','), ...students.map((s) => cols.map((c) => esc(s[c])).join(','))];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="students.csv"');
    res.send('\uFEFF' + rows.join('\r\n'));
  } catch (err) { next(err); }
};
