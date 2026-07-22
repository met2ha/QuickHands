const { body } = require('express-validator')

exports.updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Enter a valid email address'),

  body('address')
    .optional()
    .trim()
    .notEmpty().withMessage('Address cannot be empty'),

  body('city')
    .optional()
    .trim()
    .notEmpty().withMessage('City cannot be empty'),

  // QuickPro only fields
  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array'),

  body('experience')
    .optional()
    .trim()
    .notEmpty().withMessage('Experience cannot be empty'),

  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),

  body('serviceRadius')
    .optional()
    .isNumeric().withMessage('Service radius must be a number')
    .isInt({ min: 1, max: 50 }).withMessage('Service radius must be between 1 and 50 km'),

  body('availability')
    .optional()
    .isBoolean().withMessage('Availability must be true or false'),

  body('location.coordinates')
    .optional()
    .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be [longitude, latitude]')
]