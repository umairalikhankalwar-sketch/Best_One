const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true },
    fatherName: { type: String, required: [true, 'Father name is required'], trim: true },
    rollNumber: { type: String, required: [true, 'Roll number is required'], unique: true, trim: true },
    registrationNumber: { type: String, required: [true, 'Registration number is required'], unique: true, trim: true },
    email: {
      type: String, required: [true, 'Email is required'], lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },
    phone: {
      type: String, required: [true, 'Phone number is required'], trim: true,
      match: [/^\+?[0-9\s-]{7,15}$/, 'Enter a valid phone number (7-15 digits)'],
    },
    gender: { type: String, required: [true, 'Gender is required'], enum: { values: ['Male', 'Female', 'Other'], message: 'Gender must be Male, Female or Other' } },
    dateOfBirth: { type: Date, required: [true, 'Date of birth is required'] },
    className: { type: String, required: [true, 'Class is required'], trim: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    admissionDate: { type: Date, required: [true, 'Admission date is required'] },
    profileImage: { type: String, default: '' },
  },
  { timestamps: true }
);

studentSchema.index({ fullName: 1 });
studentSchema.index({ className: 1, department: 1, gender: 1 });

module.exports = mongoose.model('Student', studentSchema);
