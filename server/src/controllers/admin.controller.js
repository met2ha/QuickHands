const User = require('../models/User.model')
const Task = require('../models/Task.model')
const Application = require('../models/Application.model')
const Category = require('../models/Category.model')

// Dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalTaskOwners,
      totalQuickPros,
      pendingVerification,
      blockedUsers,
      totalTasks,
      openTasks,
      assignedTasks,
      completedTasks,
      cancelledTasks,
      totalApplications,
      totalCategories
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'taskowner' }),
      User.countDocuments({ role: 'quickpro' }),
      User.countDocuments({ role: 'quickpro', idVerified: false, isBlocked: false }),
      User.countDocuments({ isBlocked: true }),
      Task.countDocuments({ isDeleted: false }),
      Task.countDocuments({ status: 'open', isDeleted: false }),
      Task.countDocuments({ status: 'assigned', isDeleted: false }),
      Task.countDocuments({ status: 'completed', isDeleted: false }),
      Task.countDocuments({ status: 'cancelled', isDeleted: false }),
      Application.countDocuments(),
      Category.countDocuments({ isActive: true })
    ])

    // Recent activity
    const recentTasks = await Task.find({ isDeleted: false })
      .populate('taskOwnerId', 'name')
      .populate('category', 'name icon')
      .sort({ createdAt: -1 })
      .limit(5)

    const recentUsers = await User.find({ role: { $ne: 'admin' } })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name role phone city createdAt idVerified')

    res.status(200).json({
      success: true,
      data: {
        stats: {
          users: { total: totalUsers, taskOwners: totalTaskOwners, quickPros: totalQuickPros, pendingVerification, blocked: blockedUsers },
          tasks: { total: totalTasks, open: openTasks, assigned: assignedTasks, completed: completedTasks, cancelled: cancelledTasks },
          applications: { total: totalApplications },
          categories: { total: totalCategories }
        },
        recentTasks,
        recentUsers
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query
    const query = { role: { $ne: 'admin' } }
    if (role) query.role = role
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ]
    }

    const skip = (page - 1) * limit
    const total = await User.countDocuments(query)
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password')

    res.status(200).json({
      success: true,
      data: { users },
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Block/unblock user
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    user.isBlocked = !user.isBlocked
    await user.save()

    res.status(200).json({
      success: true,
      message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      data: { user }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Verify QuickPro
exports.verifyQuickPro = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    if (user.role !== 'quickpro') return res.status(400).json({ success: false, message: 'User is not a QuickPro' })

    user.idVerified = !user.idVerified
    await user.save()

    res.status(200).json({
      success: true,
      message: `Worker ${user.idVerified ? 'verified' : 'unverified'} successfully`,
      data: { user }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get all tasks
exports.getTasks = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query
    const query = { isDeleted: false }
    if (status) query.status = status

    const skip = (page - 1) * limit
    const total = await Task.countDocuments(query)
    const tasks = await Task.find(query)
      .populate('taskOwnerId', 'name phone')
      .populate('assignedProId', 'name phone')
      .populate('category', 'name icon')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    res.status(200).json({
      success: true,
      data: { tasks },
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get all categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort('name')
    res.status(200).json({ success: true, data: { categories } })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Toggle category active
exports.toggleCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' })

    category.isActive = !category.isActive
    await category.save()

    res.status(200).json({
      success: true,
      message: `Category ${category.isActive ? 'activated' : 'deactivated'}`,
      data: { category }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}