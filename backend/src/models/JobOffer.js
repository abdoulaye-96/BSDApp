const mongoose = require('mongoose');

const jobOfferSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: String,
    description: String,
    contractType: { type: String, enum: ['full-time', 'part-time', 'contract', 'internship'] },
    salaryRange: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'USD' },
    },
    requirements: [String],
    tags: { type: [String], index: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    externalSource: {
      provider: String,
      jobId: String,
      syncedAt: Date,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

jobOfferSchema.index({ title: 'text', company: 'text', description: 'text' });

module.exports = mongoose.model('JobOffer', jobOfferSchema);

