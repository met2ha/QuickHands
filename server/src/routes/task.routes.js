const express = require('express')
const router = express.Router()
const taskController = require('../controllers/task.controller')
const authenticate = require('../middleware/authenticate')
const authorize = require('../middleware/authorize')
const {
  createTaskValidator,
  updateTaskValidator
} = require('../validators/task.validator')

// All task routes require authentication
router.use(authenticate)

router.post('/', authorize('taskowner'), ...createTaskValidator, taskController.createTask)
router.get('/', authorize('quickpro'), taskController.getTasks)
router.get('/my', authorize('taskowner'), taskController.getMyTasks)
router.get('/:id', taskController.getTaskById)
router.put('/:id', authorize('taskowner'), ...updateTaskValidator, taskController.updateTask)
router.patch('/:id/status', taskController.updateTaskStatus)
router.delete('/:id', authorize('taskowner'), taskController.deleteTask)

module.exports = router