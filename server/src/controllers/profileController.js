const ProviderProfile = require('../models/ProviderProfile');
const User = require('../models/User');
const Gig = require('../models/Gig');
const Review = require('../models/Review');

const getProviderProfile = async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id).select('name email created_at');
  if (!user || user.role !== 'provider') {
    return res.status(404).json({ message: 'Provider not found' });
  }

  const profile = await ProviderProfile.findOne({ user_id: id });
  const gigs = await Gig.find({ provider_id: id, status: 'active' }).populate('category_id', 'name');
  const reviews = await Review.find({ provider_id: id })
    .populate('client_id', 'name')
    .populate('gig_id', 'title')
    .sort('-created_at')
    .limit(10);

  res.json({ user, profile, gigs, reviews });
};

const updateMyProfile = async (req, res) => {
  const { display_name, business_name, bio, skills, city, portfolio_urls } = req.body;

  let profile = await ProviderProfile.findOne({ user_id: req.user._id });
  if (!profile) {
    profile = await ProviderProfile.create({ user_id: req.user._id, display_name: req.user.name });
  }

  if (display_name !== undefined) profile.display_name = display_name;
  if (business_name !== undefined) profile.business_name = business_name;
  if (bio !== undefined) profile.bio = bio;
  if (skills !== undefined) profile.skills = skills;
  if (city !== undefined) profile.city = city;
  if (portfolio_urls !== undefined) profile.portfolio_urls = portfolio_urls;

  await profile.save();
  res.json({ message: 'Profile updated', profile });
};

module.exports = { getProviderProfile, updateMyProfile };
