const mongoose = require('mongoose');

const shuffleSlotSchema = new mongoose.Schema(
  {
    slotIndex: { type: Number, required: true },
    cardId: { type: Number, required: true },
    token: { type: String, required: true },
  },
  { _id: false }
);

const tarotShuffleSchema = new mongoose.Schema(
  {
    shuffleId: { type: String, required: true, unique: true, index: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: { type: String, required: true, index: true },
    category: { type: String, default: 'general' },
    slots: { type: [shuffleSlotSchema], default: [] },
    claimedSlotIndexes: { type: [Number], default: [] },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

tarotShuffleSchema.index({ userId: 1, date: 1, createdAt: -1 });

module.exports = mongoose.model('TarotShuffle', tarotShuffleSchema);