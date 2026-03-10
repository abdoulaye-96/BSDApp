const mongoose = require('mongoose');

const externalProviderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    type: { type: String, enum: ['resource', 'training', 'job'], required: true },
    baseUrl: String,
    authConfig: mongoose.Schema.Types.Mixed,
    lastSyncAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExternalProvider', externalProviderSchema);

