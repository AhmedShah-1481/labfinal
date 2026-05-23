const router = require('express').Router();
const { protect, authorize } = require('../middlewares/auth');
const { getProviderProfile, updateMyProfile } = require('../controllers/profileController');

router.get('/provider/:id', getProviderProfile);

router.patch('/provider/me', protect, authorize('provider'), updateMyProfile);

module.exports = router;
