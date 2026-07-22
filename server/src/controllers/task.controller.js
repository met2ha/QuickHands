const { validationResult } = require('express-validator')
const taskService = require('../services/task.service')

exports.createTask = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({
          field: e.path,
          message: e.msg
        }))
      })
    }

    const task = await taskService.createTask(req.user.id, req.body)

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getTasks = async (req, res) => {
  try {
    const result = await taskService.getTasks(req.query, req.user.id)

    res.status(200).json({
      success: true,
      ...result
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await taskService.getMyTasks(req.user.id)

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: { tasks }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getTaskById = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id)

    res.status(200).json({
      success: true,
      data: { task }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.updateTask = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => ({
          field: e.path,
          message: e.msg
        }))
      })
    }

    const task = await taskService.updateTask(
      req.params.id,
      req.user.id,
      req.body
    )

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: { task }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const task = await taskService.updateTaskStatus(
      req.params.id,
      req.user.id,
      status
    )

    res.status(200).json({
      success: true,
      message: `Task status updated to ${status}`,
      data: { task }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.deleteTask = async (req, res) => {
  try {
    const result = await taskService.deleteTask(req.params.id, req.user.id)

    res.status(200).json({
      success: true,
      message: result.message
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}