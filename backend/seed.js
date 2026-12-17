require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const { getMongoUri } = require('./config/db');

(async () => {
  await mongoose.connect(getMongoUri());
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@school.com').toLowerCase();
  if (await Admin.findOne({ email })) console.log('Admin already exists:', email);
  else {
    await Admin.create({
      name: process.env.SEED_ADMIN_NAME || 'Administrator',
      email,
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
    });
    console.log('Admin created:', email);
  }
  await mongoose.disconnect();
})();
