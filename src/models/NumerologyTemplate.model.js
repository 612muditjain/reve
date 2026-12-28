const mongoose = require('mongoose');

const numerologyTemplateSchema = new mongoose.Schema(
  {
    // Template type determines what this record represents
    type: {
      type: String,
      required: true,
      index: true,
      enum: [
        'number_planet',       // 9 records — number → planet mapping
        'compatibility',       // 9 records — number → compatible numbers matrix
        'missing_number',      // 9 records — missing number remedies
        'lo_shu_plane',        // 8 records — plane definitions
        'repetition',          // 9 numbers × 4 counts = 36 records (or grouped per number)
        'auspicious_day',      // 9 records — lucky weekday per number
      ],
    },

    // Unique key within type (e.g. number "5" for number_planet, plane id "mental_plane")
    key: {
      type: String,
      required: true,
      trim: true,
    },

    // Human-readable label for admin UI
    label: { type: String, trim: true },

    // Structured content — flexible schema per type
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    // Ordering for admin display
    displayOrder: { type: Number, default: 0 },

    // Publishing
    isActive: { type: Boolean, default: true, index: true },

    // Audit
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

numerologyTemplateSchema.index({ type: 1, key: 1 }, { unique: true });
numerologyTemplateSchema.index({ type: 1, displayOrder: 1 });

module.exports = mongoose.model('NumerologyTemplate', numerologyTemplateSchema);