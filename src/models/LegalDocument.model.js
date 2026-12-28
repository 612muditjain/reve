  const mongoose = require('mongoose');

  const legalDocumentSchema = new mongoose.Schema(
    {
      type: {
        type: String,
        required: true,
        enum: ['privacy-policy', 'terms-and-conditions'],
        unique: true,
        index: true,
      },
      title: { type: String, required: true, trim: true, maxlength: 200 },
      content: { type: String, required: true },
      lastUpdated: { type: Date, default: Date.now },
      isPublished: { type: Boolean, default: true, index: true },
      createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
      updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    },
    { timestamps: true }
  );

  module.exports = mongoose.model('LegalDocument', legalDocumentSchema);
