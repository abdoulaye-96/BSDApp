const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    jobOffer: { type: mongoose.Schema.Types.ObjectId, ref: 'JobOffer', required: true },
    cvUrl: String,
    coverLetter: String,
    status: { type: String, enum: ['submitted', 'review', 'interview', 'offer', 'rejected'], default: 'submitted' },
    notes: String,
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, jobOffer: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);

