const { body } = require('express-validator');

const placeOrderValidator = [
  body('gig_id')
    .notEmpty().withMessage('Gig ID is required')
    .isMongoId().withMessage('Invalid gig ID'),
  body('package_id')
    .notEmpty().withMessage('Package ID is required')
    .isMongoId().withMessage('Invalid package ID'),
  body('requirements')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Requirements cannot exceed 2000 characters'),
];

const paymentValidator = [
  body('order_id')
    .notEmpty().withMessage('Order ID is required')
    .isMongoId().withMessage('Invalid order ID'),
  body('method')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['bank_transfer', 'easypaisa', 'jazzcash', 'payoneer', 'other'])
    .withMessage('Invalid payment method'),
  body('transaction_ref')
    .trim()
    .notEmpty().withMessage('Transaction reference is required')
    .isLength({ min: 4, max: 100 }).withMessage('Transaction reference must be 4–100 characters'),
  body('sender_name')
    .trim()
    .notEmpty().withMessage('Sender name is required'),
  body('screenshot_url')
    .optional()
    .isURL().withMessage('Screenshot must be a valid URL'),
];

const reviewValidator = [
  body('order_id')
    .notEmpty().withMessage('Order ID is required')
    .isMongoId().withMessage('Invalid order ID'),
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
];

module.exports = { placeOrderValidator, paymentValidator, reviewValidator };
