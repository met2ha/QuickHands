const express = require('express')
const router = express.Router()
const authController = require('../controllers/auth.controller')
const authenticate = require('../middleware/authenticate')
const { signupValidator } = require('../validators/auth.validator')

// Public
router.post('/signup', ...signupValidator, authController.signup)
router.post('/login', authController.login)
router.get('/check-username', authController.checkUsername)

// Protected
router.get('/me', authenticate, authController.getMe)
router.post('/add-role', authenticate, authController.addRole)
router.post('/switch-role', authenticate, authController.switchRole)
router.put('/username', authenticate, authController.updateUsername)
router.post('/send-verification-otp', authenticate, authController.sendVerificationOtp)
router.post('/verify-phone-otp', authenticate, authController.verifyPhoneOtp)

module.exports = router