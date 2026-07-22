const express = require('express')
const router = express.Router()
const applicationController = require('../controllers/application.controller')
const authenticate = require('../middleware/authenticate')
const authorize = require('../middleware/authorize')

router.use(authenticate)

// QuickPro routes
router.post('/', authorize('quickpro'), applicationController.applyForTask)
router.get('/my', authorize('quickpro'), applicationController.getMyApplications)
router.patch('/:id/withdraw', authorize('quickpro'), applicationController.withdrawApplication)

// TaskOwner routes
router.get('/task/:taskId', authorize('taskowner'), applicationController.getTaskApplications)
router.patch('/:id/accept', authorize('taskowner'), applicationController.acceptApplication)
router.patch('/:id/reject', authorize('taskowner'), applicationController.rejectApplication)

module.exports = router