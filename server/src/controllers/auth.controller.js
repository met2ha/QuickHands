const { validationResult } = require('express-validator')
const authService = require('../services/auth.service')

exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
      })
    }

    const result = await authService.signup(req.body)
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: result
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/phone and password are required'
      })
    }

    const result = await authService.login({ identifier, password })
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.id)
    res.status(200).json({ success: true, data: { user } })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.addRole = async (req, res) => {
  try {
    const { role } = req.body
    if (!role) {
      return res.status(400).json({ success: false, message: 'Role is required' })
    }
    const user = await authService.addRole(req.user.id, role)
    res.status(200).json({
      success: true,
      message: `${role === 'taskowner' ? 'Task Owner' : 'QuickPro'} role added successfully`,
      data: { user }
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.switchRole = async (req, res) => {
  try {
    const { role } = req.body
    if (!role) {
      return res.status(400).json({ success: false, message: 'Role is required' })
    }
    const user = await authService.switchRole(req.user.id, role)
    res.status(200).json({
      success: true,
      message: `Switched to ${role === 'taskowner' ? 'Task Owner' : 'QuickPro'} mode`,
      data: { user }
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.checkUsername = async (req, res) => {
  try {
    const { username } = req.query
    if (!username) {
      return res.status(400).json({ success: false, message: 'Username is required' })
    }
    const result = await authService.checkUsername(username)
    res.status(200).json({ success: true, data: result })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.updateUsername = async (req, res) => {
  try {
    const { username } = req.body
    if (!username) {
      return res.status(400).json({ success: false, message: 'Username is required' })
    }
    const user = await authService.updateUsername(req.user.id, username)
    res.status(200).json({
      success: true,
      message: 'Username updated successfully',
      data: { user }
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.sendVerificationOtp = async (req, res) => {
  try {
    const result = await authService.sendVerificationOtp(req.user.id)
    res.status(200).json({ success: true, message: result.message })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}

exports.verifyPhoneOtp = async (req, res) => {
  try {
    const { otp } = req.body
    if (!otp) {
      return res.status(400).json({ success: false, message: 'OTP is required' })
    }
    const user = await authService.verifyPhoneOtp(req.user.id, otp)
    res.status(200).json({
      success: true,
      message: 'Phone verified successfully',
      data: { user }
    })
  } catch (error) {
    res.status(error.status || 500).json({ success: false, message: error.message })
  }
}