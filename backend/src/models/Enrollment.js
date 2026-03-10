const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    training: { type: mongoose.Schema.Types.ObjectId, ref: 'Training', required: true },
    status: { type: String, enum: ['pending', 'approved', 'completed', 'cancelled'], default: 'pending' },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    score: Number,
    certificateUrl: String,
  },
  { timestamps: true }
);

enrollmentSchema.index({ user: 1, training: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);

