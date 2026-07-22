const Review = require('../models/Review.model')
const Task = require('../models/Task.model')
const User = require('../models/User.model')

exports.createReview = async (reviewerId, { taskId, rating, comment }) => {
  const task = await Task.findById(taskId)
  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  if (task.status !== 'completed') {
    const error = new Error('Can only review completed tasks')
    error.status = 400
    throw error
  }

  // Determine reviewee (the other party)
  let revieweeId
  if (task.taskOwnerId.toString() === reviewerId.toString()) {
    revieweeId = task.assignedProId
  } else if (task.assignedProId?.toString() === reviewerId.toString()) {
    revieweeId = task.taskOwnerId
  } else {
    const error = new Error('You are not part of this task')
    error.status = 403
    throw error
  }

  // Check if already reviewed
  const existing = await Review.findOne({ taskId, reviewerId })
  if (existing) {
    const error = new Error('You have already reviewed this task')
    error.status = 400
    throw error
  }

  const review = await Review.create({
    taskId,
    reviewerId,
    revieweeId,
    rating,
    comment
  })

  // Recalculate average rating for reviewee
  const allReviews = await Review.find({ revieweeId })
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length

  await User.findByIdAndUpdate(revieweeId, {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: allReviews.length
  })

  return review
}

exports.getUserReviews = async (userId) => {
  const reviews = await Review.find({ revieweeId: userId })
    .populate('reviewerId', 'name profilePhoto')
    .populate('taskId', 'title category')
    .sort({ createdAt: -1 })

  return reviews
}

exports.getTaskReviews = async (taskId) => {
  const reviews = await Review.find({ taskId })
    .populate('reviewerId', 'name')
    .populate('revieweeId', 'name')

  return reviews
}

exports.canReview = async (taskId, userId) => {
  const task = await Task.findById(taskId)
  if (!task || task.status !== 'completed') return false

  const isParticipant =
    task.taskOwnerId.toString() === userId.toString() ||
    task.assignedProId?.toString() === userId.toString()

  if (!isParticipant) return false

  const existing = await Review.findOne({ taskId, reviewerId: userId })
  return !existing
}