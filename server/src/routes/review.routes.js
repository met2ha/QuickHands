const express = require('express')
const router = express.Router()
const reviewController = require('../controllers/review.controller')
const authenticate = require('../middleware/authenticate')

router.use(authenticate)

router.post('/', reviewController.createReview)
router.get('/user/:userId', reviewController.getUserReviews)
router.get('/can-review/:taskId', reviewController.canReview)

module.exports = router