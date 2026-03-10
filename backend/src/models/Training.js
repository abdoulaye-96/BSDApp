const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    title: String,
    startDate: Date,
    endDate: Date,
    location: String,
  },
  { _id: false }
);

const trainingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    category: { type: String, index: true },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    instructors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    sessions: [sessionSchema],
    tags: [String],
    capacity: Number,
    isPublished: { type: Boolean, default: false },
    externalSource: {
      provider: String,
      trainingId: String,
      syncedAt: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Training', trainingSchema);

