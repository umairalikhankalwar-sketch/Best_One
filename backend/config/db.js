const mongoose = require('mongoose');

// Accepts MONGODB_URI (preferred) or MONGO_URI. If the URI still contains the Atlas
// placeholders <username>/<password> (or <db_username>/<db_password>), they are filled
// from DB_USER / DB_PASS and URL-encoded, so special characters in the password are safe.
function getMongoUri() {
  let uri = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
  if (!uri) return '';
  const user = process.env.DB_USER;
  const pass = process.env.DB_PASS;
  if (user) uri = uri.replace(/<(db_)?username>/i, encodeURIComponent(user));
  if (pass) uri = uri.replace(/<(db_)?password>/i, encodeURIComponent(pass));
  // Atlas URIs often have no database name, which would silently use "test".
  const dbName = process.env.DB_NAME || 'student_management';
  if (!/^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri)) {
    uri = uri.replace(/^(mongodb(?:\+srv)?:\/\/[^/?]+)\/?/, `$1/${dbName}`);
  }
  return uri;
}

async function connectDB() {
  try {
    await mongoose.connect(getMongoUri(), { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB connected (${mongoose.connection.name})`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    if (/auth|bad auth/i.test(err.message)) console.error('Check the DB username/password (special characters must be URL-encoded in the URI).');
    if (/ENOTFOUND|ECONNREFUSED|timed out|selection/i.test(err.message)) console.error('In Atlas: Network Access -> add your current IP (or 0.0.0.0/0 for testing).');
    process.exit(1);
  }
}

module.exports = connectDB;
module.exports.getMongoUri = getMongoUri;
