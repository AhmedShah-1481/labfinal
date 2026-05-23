const router = require('express').Router();
const { protect, authorize } = require('../middlewares/auth');
const { getDashboard, placeOrder, submitPayment, completeOrder, requestRevision, submitReview, openDispute } = require('../controllers/clientController');
const { placeOrderValidator, paymentValidator, reviewValidator } = require('../validators/orderValidator');
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.use(protect, authorize('client', 'admin', 'superadmin'));

router.get('/dashboard', getDashboard);
router.post('/orders', placeOrderValidator, validate, placeOrder);
router.post('/payments', paymentValidator, validate, submitPayment);
router.patch('/orders/:id/complete', completeOrder);
router.patch('/orders/:id/revision', requestRevision);
router.post('/reviews', reviewValidator, validate, submitReview);

router.post('/orders/:id/dispute', openDispute);

module.exports = router;
