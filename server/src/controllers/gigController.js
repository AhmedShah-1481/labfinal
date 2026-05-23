const Gig = require('../models/Gig');
const GigPackage = require('../models/GigPackage');
const GigMedia = require('../models/GigMedia');
const Review = require('../models/Review');

const getGigs = async (req, res) => {
  const { category, search, minPrice, maxPrice, delivery, rating, page = 1, limit = 12, sort = '-created_at' } = req.query;
  const filter = { status: 'active' };
  if (category) filter.category_id = category;
  if (search) filter.title = { $regex: search, $options: 'i' };
  if (rating) filter.rating_avg = { $gte: parseFloat(rating) };

  let gigs = Gig.find(filter).populate('category_id', 'name slug').populate('provider_id', 'name');

  if (minPrice || maxPrice) {
    const packageFilter = {};
    if (minPrice) packageFilter.price = { $gte: parseFloat(minPrice) };
    if (maxPrice) packageFilter.price = { ...packageFilter.price, $lte: parseFloat(maxPrice) };
    const packages = await GigPackage.find({ ...packageFilter, name: 'basic' }).distinct('gig_id');
    filter._id = { $in: packages };
  }

  const total = await Gig.countDocuments(filter);
  const results = await Gig.find(filter)
    .populate('category_id', 'name slug')
    .populate('provider_id', 'name')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  res.json({ gigs: results, total, page: parseInt(page), pages: Math.ceil(total / limit) });
};

const getGigBySlug = async (req, res) => {
  const gig = await Gig.findOne({ slug: req.params.slug, status: 'active' })
    .populate('category_id', 'name slug')
    .populate('provider_id', 'name');
  if (!gig) return res.status(404).json({ message: 'Gig not found' });

  const packages = await GigPackage.find({ gig_id: gig._id });
  const media = await GigMedia.find({ gig_id: gig._id });
  const reviews = await Review.find({ gig_id: gig._id }).populate('client_id', 'name').limit(10);

  res.json({ gig, packages, media, reviews });
};

module.exports = { getGigs, getGigBySlug };
