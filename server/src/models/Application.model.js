const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: [true, 'Task is required']
    },
    quickProId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'QuickPro is required']
    },
    proposedPrice: {
      type: Number,
      required: [true, 'Proposed price is required'],
      min: [0, 'Price cannot be negative']
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Cover note cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
)

// Prevent duplicate applications
applicationSchema.index({ taskId: 1, quickProId: 1 }, { unique: true })
applicationSchema.index({ taskId: 1 })
applicationSchema.index({ quickProId: 1 })

module.exports = mongoose.model('Application', applicationSchema)