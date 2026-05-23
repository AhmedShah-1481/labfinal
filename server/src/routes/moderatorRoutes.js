const router = require('express').Router();
const { protect, authorize } = require('../middlewares/auth');
const { getReviewQueue, reviewGig } = require('../controllers/moderatorController');

router.use(protect, authorize('moderator', 'admin', 'superadmin'));

router.get('/gig-review-queue', getReviewQueue);
router.patch('/gigs/:id/review', reviewGig);

module.exports = router;
