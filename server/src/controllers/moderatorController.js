const Gig = require('../models/Gig');
const GigPackage = require('../models/GigPackage');
const GigMedia = require('../models/GigMedia');
const { logAudit } = require('../utils/auditLogger');
const { notify } = require('../utils/notify');

const getReviewQueue = async (req, res) => {
  const gigs = await Gig.find({ status: { $in: ['submitted', 'under_review'] } })
    .populate('provider_id', 'name email')
    .populate('category_id', 'name')
    .sort('created_at');

  const enriched = await Promise.all(gigs.map(async (gig) => {
    const packages = await GigPackage.find({ gig_id: gig._id });
    const media = await GigMedia.find({ gig_id: gig._id });
    return { ...gig.toObject(), packages, media };
  }));

  res.json(enriched);
};

const reviewGig = async (req, res) => {
  const { action, reason, note } = req.body;
  if (!['approve', 'reject', 'flag'].includes(action)) return res.status(400).json({ message: 'Invalid action' });

  const gig = await Gig.findById(req.params.id);
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (!['submitted', 'under_review'].includes(gig.status)) return res.status(400).json({ message: 'Gig is not in review queue' });

  const prev = gig.status;

  if (gig.status === 'submitted') {
    gig.status = 'under_review';
    await gig.save();
    await logAudit(req.user._id, 'moderator_start_review', 'Gig', gig._id, 'submitted', 'under_review');
  }
  
  if (action === 'approve') {
    gig.status = 'approved';
    gig.moderation_note = note || '';
    await notify(gig.provider_id, 'Gig Approved', `Your gig "${gig.title}" has been approved and is now active.`, 'system', `/gigs/${gig.slug}`);
  } else if (action === 'reject') {
    gig.status = 'rejected';
    gig.rejection_reason = reason || 'Did not meet content guidelines';
    await notify(gig.provider_id, 'Gig Rejected', `Your gig "${gig.title}" was rejected. Reason: ${gig.rejection_reason}`, 'system');
  } else {
    gig.status = 'flagged';
    gig.moderation_note = note || 'Flagged for additional review';
  }

  await gig.save();
  await logAudit(req.user._id, `moderator_${action}_gig`, 'Gig', gig._id, 'under_review', gig.status);
  res.json({ message: `Gig ${action}d`, gig });
};

module.exports = { getReviewQueue, reviewGig };
