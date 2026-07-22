const jwt = require('jsonwebtoken')
const User = require('../models/User.model')
const { sendOTP, verifyOTP, resendOTP } = require('./otp.service')

const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )
}

const generateUsername = async (name) => {
    let base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)
    if (base.length < 3) base = base + 'user'
    let username = base
    let counter = 1
    while (await User.findOne({ username })) {
        username = `${base}${counter}`
        counter++
    }
    return username
}

const formatUser = (user) => ({
    id: user._id,
    username: user.username,
    name: user.name,
    phone: user.phone,
    phoneVerified: user.phoneVerified,
    email: user.email,
    roles: user.roles,
    activeRole: user.activeRole,
    idVerified: user.idVerified,
    city: user.city,
    rating: user.rating,
    isAdmin: user.isAdmin
})

// Signup with phone + password
exports.signup = async ({ name, phone, password, role }) => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
        const error = new Error('Enter a valid 10-digit Indian mobile number')
        error.status = 400
        throw error
    }

    const existingUser = await User.findOne({ phone })
    if (existingUser) {
        const error = new Error('Phone number already registered. Please login.')
        error.status = 400
        throw error
    }

    if (!['taskowner', 'quickpro'].includes(role)) {
        const error = new Error('Role must be taskowner or quickpro')
        error.status = 400
        throw error
    }

    const username = await generateUsername(name)

    const user = await User.create({
        username,
        name,
        phone,
        password,
        roles: [role],
        activeRole: role
    })

    const token = generateToken(user._id)
    return { token, user: formatUser(user) }
}

// Login with username OR phone + password
exports.login = async ({ identifier, password }) => {
    const isPhone = /^[6-9]\d{9}$/.test(identifier)

    const query = isPhone ? { phone: identifier } : { username: identifier.toLowerCase() }
    const user = await User.findOne(query).select('+password')

    if (!user) {
        const error = new Error('Invalid username/phone or password')
        error.status = 401
        throw error
    }

    if (user.isBlocked) {
        const error = new Error('Your account has been blocked. Contact support.')
        error.status = 403
        throw error
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
        const error = new Error('Invalid username/phone or password')
        error.status = 401
        throw error
    }

    const token = generateToken(user._id)
    return { token, user: formatUser(user) }
}

exports.getMe = async (userId) => {
    const user = await User.findById(userId)
    if (!user) {
        const error = new Error('User not found')
        error.status = 404
        throw error
    }
    return user
}

// Add a second role to existing account
exports.addRole = async (userId, role) => {
    if (!['taskowner', 'quickpro'].includes(role)) {
        const error = new Error('Role must be taskowner or quickpro')
        error.status = 400
        throw error
    }

    const user = await User.findById(userId)
    if (!user) {
        const error = new Error('User not found')
        error.status = 404
        throw error
    }

    if (user.roles.includes(role)) {
        const error = new Error(`You already have the ${role} role`)
        error.status = 400
        throw error
    }

    user.roles.push(role)
    await user.save()

    return formatUser(user)
}

// Switch active role
exports.switchRole = async (userId, role) => {
    const user = await User.findById(userId)
    if (!user) {
        const error = new Error('User not found')
        error.status = 404
        throw error
    }

    if (!user.roles.includes(role)) {
        const error = new Error(`You don't have the ${role} role yet`)
        error.status = 400
        throw error
    }

    user.activeRole = role
    await user.save()

    return formatUser(user)
}

// Check username availability
exports.checkUsername = async (username) => {
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        return { available: false, message: 'Use 3-20 lowercase letters, numbers, or underscores' }
    }
    const exists = await User.findOne({ username: username.toLowerCase() })
    return { available: !exists, message: exists ? 'Username already taken' : 'Available' }
}

// Update username
exports.updateUsername = async (userId, newUsername) => {
    const check = await this.checkUsername(newUsername)
    if (!check.available) {
        const error = new Error(check.message)
        error.status = 400
        throw error
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { username: newUsername.toLowerCase() },
        { new: true }
    )
    return formatUser(user)
}

// OTP - phone verification only
exports.sendVerificationOtp = async (userId) => {
    const user = await User.findById(userId)
    if (!user) {
        const error = new Error('User not found')
        error.status = 404
        throw error
    }
    if (user.phoneVerified) {
        const error = new Error('Phone already verified')
        error.status = 400
        throw error
    }

    const result = await sendOTP(user.phone)
    if (result.type === 'error') {
        const error = new Error(result.message || 'Failed to send OTP')
        error.status = 400
        throw error
    }

    return { message: 'OTP sent for verification' }
}

exports.verifyPhoneOtp = async (userId, otp) => {
    const user = await User.findById(userId)
    if (!user) {
        const error = new Error('User not found')
        error.status = 404
        throw error
    }

    const result = await verifyOTP(user.phone, otp)
    if (result.type === 'error') {
        const error = new Error('Invalid or expired OTP')
        error.status = 400
        throw error
    }

    user.phoneVerified = true
    await user.save()

    return formatUser(user)
}