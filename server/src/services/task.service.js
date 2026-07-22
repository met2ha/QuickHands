const Task = require('../models/Task.model')
const Category = require('../models/Category.model')
const User = require('../models/User.model')

exports.createTask = async (taskOwnerId, data) => {
  // Verify category exists
  const category = await Category.findById(data.category)
  if (!category) {
    const error = new Error('Category not found')
    error.status = 404
    throw error
  }

  const task = await Task.create({
    ...data,
    taskOwnerId,
    statusHistory: [{
      status: 'open',
      changedBy: taskOwnerId
    }]
  })

  return await task.populate(['category', 'taskOwnerId'])
}

exports.getTasks = async (filters, userId) => {
  const {
    category,
    city,
    lng,
    lat,
    radius = 20,
    page = 1,
    limit = 10
  } = filters

  const query = {
    status: 'open',
    isDeleted: false
  }

  if (category) query.category = category
  if (city) query.city = city

  // Location based filter
  if (lng && lat) {
    query.location = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)]
        },
        $maxDistance: radius * 1000
      }
    }
  }

  const skip = (page - 1) * limit
  const total = await Task.countDocuments(query)

  const tasks = await Task.find(query)
    .populate('category', 'name slug icon defaultPrice priceUnit')
    .populate('taskOwnerId', 'name rating city')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))

  return {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      limit: parseInt(limit)
    }
  }
}

exports.getMyTasks = async (taskOwnerId) => {
  const tasks = await Task.find({
    taskOwnerId,
    isDeleted: false
  })
    .populate('category', 'name slug icon defaultPrice priceUnit')
    .populate('assignedProId', 'name phone rating')
    .sort({ createdAt: -1 })

  return tasks
}

exports.getTaskById = async (taskId) => {
  const task = await Task.findOne({
    _id: taskId,
    isDeleted: false
  })
    .populate('category', 'name slug icon defaultPrice priceUnit')
    .populate('taskOwnerId', 'name rating city phone')
    .populate('assignedProId', 'name phone rating')

  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  return task
}

exports.updateTask = async (taskId, taskOwnerId, data) => {
  const task = await Task.findOne({
    _id: taskId,
    taskOwnerId,
    isDeleted: false
  })

  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  if (task.status !== 'open') {
    const error = new Error('Only open tasks can be edited')
    error.status = 400
    throw error
  }

  const allowedFields = [
    'title', 'description', 'address',
    'scheduledDate', 'scheduledTime',
    'estimatedDuration', 'budget',
    'negotiationAllowed', 'location'
  ]

  allowedFields.forEach(field => {
    if (data[field] !== undefined) {
      task[field] = data[field]
    }
  })

  await task.save()
  return await task.populate(['category', 'taskOwnerId'])
}

exports.updateTaskStatus = async (taskId, userId, newStatus) => {
  const task = await Task.findOne({
    _id: taskId,
    isDeleted: false
  })

  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  // Status transition rules
  const validTransitions = {
    open: ['cancelled'],
    assigned: ['in_progress', 'cancelled'],
    in_progress: ['completed', 'cancelled']
  }

  const allowed = validTransitions[task.status]
  if (!allowed || !allowed.includes(newStatus)) {
    const error = new Error(`Cannot change status from ${task.status} to ${newStatus}`)
    error.status = 400
    throw error
  }

  task.status = newStatus
  task.statusHistory.push({
    status: newStatus,
    changedBy: userId
  })

  await task.save()
  return task
}

exports.deleteTask = async (taskId, taskOwnerId) => {
  const task = await Task.findOne({
    _id: taskId,
    taskOwnerId,
    isDeleted: false
  })

  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  if (task.status === 'assigned' || task.status === 'in_progress') {
    const error = new Error('Cannot delete an active task')
    error.status = 400
    throw error
  }

  task.isDeleted = true
  await task.save()

  return { message: 'Task deleted successfully' }
}