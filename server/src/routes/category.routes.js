const express = require('express')
const router = express.Router()
const Category = require('../models/Category.model')
const authenticate = require('../middleware/authenticate')

// GET /api/categories — get all active categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('name')
    res.status(200).json({
      success: true,
      count: categories.length,
      data: { categories }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// GET /api/categories/:id — get single category
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      })
    }
    res.status(200).json({
      success: true,
      data: { category }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

module.exports = router