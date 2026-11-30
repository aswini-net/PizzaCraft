const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    pizzaKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    pizzaName: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
  },
  { timestamps: true }
);

// One review per user per pizza (updating reuses the same document)
reviewSchema.index({ user: 1, pizzaKey: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);