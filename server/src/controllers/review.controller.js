const reviewService = require('../services/review.service')

exports.createReview = async (req, res) => {
  try {
    const { taskId, rating, comment } = req.body

    if (!taskId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Task ID and rating are required'
      })
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      })
    }

    const review = await reviewService.createReview(req.user.id, { taskId, rating, comment })

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getUserReviews = async (req, res) => {
  try {
    const reviews = await reviewService.getUserReviews(req.params.userId)
    res.status(200).json({
      success: true,
      count: reviews.length,
      data: { reviews }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.canReview = async (req, res) => {
  try {
    const canReview = await reviewService.canReview(req.params.taskId, req.user.id)
    res.status(200).json({
      success: true,
      data: { canReview }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}