const Application = require('../models/Application.model')
const Task = require('../models/Task.model')
const User = require('../models/User.model')

exports.applyForTask = async (quickProId, data) => {
  const { taskId, proposedPrice, coverNote } = data

  // Check task exists and is open
  const task = await Task.findOne({
    _id: taskId,
    isDeleted: false
  })

  if (!task) {
    const error = new Error('Task not found')
    error.status = 404
    throw error
  }

  if (task.status !== 'open') {
    const error = new Error('This task is no longer accepting applications')
    error.status = 400
    throw error
  }

  // Cannot apply to own task
  if (task.taskOwnerId.toString() === quickProId.toString()) {
    const error = new Error('You cannot apply to your own task')
    error.status = 400
    throw error
  }

  // Check already applied
  const existingApplication = await Application.findOne({ taskId, quickProId })
  if (existingApplication) {
    const error = new Error('You have already applied for this task')
    error.status = 400
    throw error
  }

  const application = await Application.create({
    taskId,
    quickProId,
    proposedPrice,
    coverNote
  })

  return await application.populate([
    { path: 'taskId', select: 'title category status budget' },
    { path: 'quickProId', select: 'name phone skills experience rating' }
  ])
}

exports.getTaskApplications = async (taskId, taskOwnerId) => {
  // Verify task belongs to this owner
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

  const applications = await Application.find({ taskId })
    .populate('quickProId', 'name phone skills experience rating reviewCount tasksCompleted idVerified city')
    .sort({ createdAt: -1 })

  return { task, applications }
}

exports.getMyApplications = async (quickProId) => {
  const applications = await Application.find({ quickProId })
    .populate({
      path: 'taskId',
      select: 'title category status budget scheduledDate address taskOwnerId',
      populate: {
        path: 'category',
        select: 'name icon'
      }
    })
    .sort({ createdAt: -1 })

  return applications
}

exports.acceptApplication = async (applicationId, taskOwnerId) => {
  const application = await Application.findById(applicationId)
    .populate('taskId')

  if (!application) {
    const error = new Error('Application not found')
    error.status = 404
    throw error
  }

  // Verify task belongs to this owner
  if (application.taskId.taskOwnerId.toString() !== taskOwnerId.toString()) {
    const error = new Error('Unauthorized')
    error.status = 403
    throw error
  }

  if (application.taskId.status !== 'open') {
    const error = new Error('This task is no longer open')
    error.status = 400
    throw error
  }

  if (application.status !== 'pending') {
    const error = new Error('This application is no longer pending')
    error.status = 400
    throw error
  }

  // Accept this application
  application.status = 'accepted'
  await application.save()

  // Reject all other applications for this task
  await Application.updateMany(
    {
      taskId: application.taskId._id,
      _id: { $ne: applicationId },
      status: 'pending'
    },
    { status: 'rejected' }
  )

  // Assign the task to this QuickPro
  await Task.findByIdAndUpdate(application.taskId._id, {
    status: 'assigned',
    assignedProId: application.quickProId,
    $push: {
      statusHistory: {
        status: 'assigned',
        changedBy: taskOwnerId
      }
    }
  })

  return await application.populate('quickProId', 'name phone skills rating')
}

exports.rejectApplication = async (applicationId, taskOwnerId) => {
  const application = await Application.findById(applicationId)
    .populate('taskId')

  if (!application) {
    const error = new Error('Application not found')
    error.status = 404
    throw error
  }

  if (application.taskId.taskOwnerId.toString() !== taskOwnerId.toString()) {
    const error = new Error('Unauthorized')
    error.status = 403
    throw error
  }

  if (application.status !== 'pending') {
    const error = new Error('This application is no longer pending')
    error.status = 400
    throw error
  }

  application.status = 'rejected'
  await application.save()

  return application
}

exports.withdrawApplication = async (applicationId, quickProId) => {
  const application = await Application.findOne({
    _id: applicationId,
    quickProId
  })

  if (!application) {
    const error = new Error('Application not found')
    error.status = 404
    throw error
  }

  if (application.status !== 'pending') {
    const error = new Error('Only pending applications can be withdrawn')
    error.status = 400
    throw error
  }

  application.status = 'withdrawn'
  await application.save()

  return application
}