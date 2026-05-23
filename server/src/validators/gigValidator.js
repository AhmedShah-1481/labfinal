const { body } = require('express-validator');

const createGigValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 10, max: 150 }).withMessage('Title must be between 10 and 150 characters'),
  body('category_id')
    .notEmpty().withMessage('Category is required')
    .isMongoId().withMessage('Invalid category ID'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('packages')
    .isArray({ min: 1 }).withMessage('At least one pricing package is required'),
  body('packages.*.name')
    .isIn(['basic', 'standard', 'premium']).withMessage('Package name must be basic, standard, or premium'),
  body('packages.*.price')
    .isFloat({ min: 1 }).withMessage('Package price must be at least $1'),
  body('packages.*.delivery_days')
    .isInt({ min: 1 }).withMessage('Delivery days must be at least 1'),
  body('packages.*.revisions')
    .isInt({ min: 0 }).withMessage('Revisions must be 0 or more'),
  body('media_urls')
    .optional()
    .isArray().withMessage('Media URLs must be an array'),
  body('media_urls.*')
    .optional()
    .isURL().withMessage('Each media URL must be a valid URL'),
];

const updateGigValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 10, max: 150 }).withMessage('Title must be between 10 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 50 }).withMessage('Description must be at least 50 characters'),
  body('category_id')
    .optional()
    .isMongoId().withMessage('Invalid category ID'),
];

module.exports = { createGigValidator, updateGigValidator };
