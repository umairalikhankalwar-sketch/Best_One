const multer = require('multer');

exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';
  let errors;

  if (err.name === 'ValidationError') {
    status = 400;
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = Object.values(errors)[0];
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    const label = { rollNumber: 'roll number', registrationNumber: 'registration number', email: 'email' }[field] || field;
    errors = { [field]: `This ${label} is already in use` };
    message = errors[field];
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID';
  } else if (err instanceof multer.MulterError || /images are allowed/.test(message)) {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'Image must be 2 MB or smaller';
  }
  if (status === 500) console.error(err);
  res.status(status).json({ message, errors });
};
