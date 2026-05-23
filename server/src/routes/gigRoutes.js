const router = require('express').Router();
const { getGigs, getGigBySlug } = require('../controllers/gigController');

router.get('/', getGigs);
router.get('/:slug', getGigBySlug);

module.exports = router;
