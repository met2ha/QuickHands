const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    revieweeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  {
    timestamps: true
  }
)

// Prevent duplicate reviews for same task by same reviewer
reviewSchema.index({ taskId: 1, reviewerId: 1 }, { unique: true })
reviewSchema.index({ revieweeId: 1 })

module.exports = mongoose.model('Review', reviewSchema)