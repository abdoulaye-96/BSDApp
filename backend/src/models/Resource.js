const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    type: { type: String, enum: ['article', 'video', 'course', 'podcast', 'book', 'pdf'], default: 'article' },
    tags: { type: [String], index: true },
    url: String,
    imageUrl: String, // Pour les couvertures de livres
    authors: [String], // Auteurs du livre
    publisher: String, // Éditeur
    publishedDate: String, // Date de publication
    isbn: String, // ISBN pour les livres
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    externalSource: {
      provider: String,
      resourceId: String,
      syncedAt: Date,
    },
    isExternal: { type: Boolean, default: false }, // Indique si la ressource vient d'une source externe
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

resourceSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);

