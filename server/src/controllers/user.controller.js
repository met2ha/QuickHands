const { validationResult } = require('express-validator')
const User = require('../models/User.model')

// GET /api/users/me
exports.getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        res.status(200).json({
            success: true,
            data: { user }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        })
    }
}

// PUT /api/users/me
exports.updateMyProfile = async (req, res) => {
    try {
        const errors = validationResult(req)
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
            })
        }

        const allowedFields = [
            'name', 'email', 'address', 'city', 'state', 'bio',
            'skills', 'experience', 'availability', 'serviceRadius', 'location'
        ]

        const updateData = {}
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field]
            }
        })

        delete updateData.password
        delete updateData.phone
        delete updateData.isBlocked
        delete updateData.idVerified
        delete updateData.roles
        delete updateData.activeRole
        delete updateData.username

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateData },
            { new: true, runValidators: true }
        )

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        const formattedUser = {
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
            address: user.address,
            bio: user.bio,
            skills: user.skills,
            experience: user.experience,
            availability: user.availability,
            serviceRadius: user.serviceRadius,
            rating: user.rating,
            isAdmin: user.isAdmin
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: { user: formattedUser }
        })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Internal Server Error' })
    }
}

// GET /api/users/:id
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        if (user.isBlocked || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            })
        }

        const publicProfile = {
            id: user._id,
            name: user.name,
            roles: user.roles,
            skills: user.skills,
            experience: user.experience,
            bio: user.bio,
            rating: user.rating,
            reviewCount: user.reviewCount,
            tasksCompleted: user.tasksCompleted,
            city: user.city,
            availability: user.availability,
            idVerified: user.idVerified,
            profilePhoto: user.profilePhoto,
            createdAt: user.createdAt
        }

        res.status(200).json({
            success: true,
            data: { user: publicProfile }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        })
    }
}

// GET /api/users/quickpros/nearby
exports.getNearbyQuickPros = async (req, res) => {
    try {
        const { lng, lat, category, radius = 10 } = req.query

        if (!lng || !lat) {
            return res.status(400).json({
                success: false,
                message: 'longitude and latitude are required'
            })
        }

        const query = {
            roles: { $in: ['quickpro'] },
            isActive: true,
            isBlocked: false,
            availability: true,
            location: {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: [parseFloat(lng), parseFloat(lat)]
                    },
                    $maxDistance: radius * 1000 // convert km to meters
                }
            }
        }

        // Filter by skill/category if provided
        if (category) {
            query.skills = { $in: [category] }
        }

        const quickPros = await User.find(query).select(
            'name skills experience bio rating reviewCount tasksCompleted city availability idVerified profilePhoto location'
        )

        res.status(200).json({
            success: true,
            count: quickPros.length,
            data: { quickPros }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        })
    }
}

exports.uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' })
    }

    const photoUrl = `/uploads/profiles/${req.file.filename}`

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: photoUrl },
      { new: true }
    )

    res.status(200).json({
      success: true,
      message: 'Profile photo updated',
      data: { profilePhoto: photoUrl }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}