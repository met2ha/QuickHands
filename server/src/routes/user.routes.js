const express = require('express')
const router = express.Router()
const userController = require('../controllers/user.controller')
const authenticate = require('../middleware/authenticate')
const { updateProfileValidator } = require('../validators/user.validator')
const upload = require('../middleware/upload')
// All routes require authentication

router.get('/me', authenticate, userController.getMyProfile)
router.put('/me', authenticate, ...updateProfileValidator, userController.updateMyProfile)
router.get('/quickpros/nearby', authenticate, userController.getNearbyQuickPros)
router.get('/:id', authenticate, userController.getUserById)
router.post('/me/photo', authenticate, upload.single('photo'), userController.uploadPhoto)
module.exports = router