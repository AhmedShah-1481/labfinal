const router = require('express').Router();
const { protect, authorize } = require('../middlewares/auth');
const { getPaymentQueue, verifyPayment, activateGig, getApprovedGigs, getUsers, updateUserStatus, getDisputes, resolveDispute, getAnalytics, getSystemHealth, getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/adminController');

router.use(protect, authorize('admin', 'superadmin'));

router.get('/payment-queue', getPaymentQueue);
router.patch('/payments/:id/verify', verifyPayment);
router.get('/gigs/approved', getApprovedGigs);
router.patch('/gigs/:id/activate', activateGig);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/disputes', getDisputes);
router.patch('/disputes/:id/resolve', resolveDispute);
router.get('/analytics', getAnalytics);
router.get('/system-health', getSystemHealth);
router.get('/categories', getCategories);
router.post('/categories', createCategory);

router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
