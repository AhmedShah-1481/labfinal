const router = require('express').Router();
const { protect, authorize } = require('../middlewares/auth');
const {
  getDashboard, createGig, updateGig, getGigPackages, submitGig,
  startOrder, deliverOrder, deleteGig, archiveGig, unarchiveGig, cancelOrder
} = require('../controllers/providerController');
const { createGigValidator, updateGigValidator } = require('../validators/gigValidator');
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.use(protect, authorize('provider', 'admin', 'superadmin'));

router.get('/dashboard', getDashboard);
router.post('/gigs', createGigValidator, validate, createGig);
router.get('/gigs/:id/packages', getGigPackages);
router.patch('/gigs/:id', updateGigValidator, validate, updateGig);
router.patch('/gigs/:id/submit', submitGig);
router.delete('/gigs/:id', deleteGig);
router.patch('/gigs/:id/archive', archiveGig);
router.patch('/gigs/:id/unarchive', unarchiveGig);
router.patch('/orders/:id/start', startOrder);
router.patch('/orders/:id/deliver', deliverOrder);
router.patch('/orders/:id/cancel', cancelOrder);

module.exports = router;