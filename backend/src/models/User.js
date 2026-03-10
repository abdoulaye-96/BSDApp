const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    fullName: String,
    bio: String,
    skills: [String],
    companyName: String,
    website: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['learner', 'admin'], default: 'learner' },
    profile: profileSchema,
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

