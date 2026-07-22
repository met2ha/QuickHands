const { validationResult } = require('express-validator')
const applicationService = require('../services/application.service')

exports.applyForTask = async (req, res) => {
  try {
    const application = await applicationService.applyForTask(
      req.user.id,
      req.body
    )

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getTaskApplications = async (req, res) => {
  try {
    const result = await applicationService.getTaskApplications(
      req.params.taskId,
      req.user.id
    )

    res.status(200).json({
      success: true,
      count: result.applications.length,
      data: result
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await applicationService.getMyApplications(req.user.id)

    res.status(200).json({
      success: true,
      count: applications.length,
      data: { applications }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.acceptApplication = async (req, res) => {
  try {
    const application = await applicationService.acceptApplication(
      req.params.id,
      req.user.id
    )

    res.status(200).json({
      success: true,
      message: 'Application accepted. Task has been assigned.',
      data: { application }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.rejectApplication = async (req, res) => {
  try {
    const application = await applicationService.rejectApplication(
      req.params.id,
      req.user.id
    )

    res.status(200).json({
      success: true,
      message: 'Application rejected',
      data: { application }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}

exports.withdrawApplication = async (req, res) => {
  try {
    const application = await applicationService.withdrawApplication(
      req.params.id,
      req.user.id
    )

    res.status(200).json({
      success: true,
      message: 'Application withdrawn',
      data: { application }
    })
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message
    })
  }
}