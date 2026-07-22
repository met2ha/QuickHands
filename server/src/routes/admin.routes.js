const express = require('express')
const router = express.Router()
const adminController = require('../controllers/admin.controller')
const authenticate = require('../middleware/authenticate')
const authorize = require('../middleware/authorize')

router.use(authenticate)
router.use(authorize('admin'))

router.get('/dashboard', adminController.getDashboardStats)
router.get('/users', adminController.getUsers)
router.patch('/users/:id/block', adminController.toggleBlockUser)
router.patch('/users/:id/verify', adminController.verifyQuickPro)
router.get('/tasks', adminController.getTasks)
router.get('/categories', adminController.getCategories)
router.patch('/categories/:id/toggle', adminController.toggleCategory)

module.exports = router