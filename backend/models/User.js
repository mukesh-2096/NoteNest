const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profileImage: { type: String },
  // authProviders helps determine which sign-in methods the user has
  // possible values: 'local', 'google'
  authProviders: { type: [String], default: ['local'] },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
