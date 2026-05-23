const slugify = require('slugify');
const Gig = require('../models/Gig');
const GigPackage = require('../models/GigPackage');
const GigMedia = require('../models/GigMedia');
const Order = require('../models/Order');
const ProviderProfile = require('../models/ProviderProfile');
const { logAudit, logOrderStatus } = require('../utils/auditLogger');
const { notify } = require('../utils/notify');
 
const normalizeUrl = (url) => {
  try {
    const u = new URL(url);
    return u.href;
  } catch {
    return null;
  }
};
 
const getDashboard = async (req, res) => {
  const gigs = await Gig.find({ provider_id: req.user._id }).populate('category_id', 'name');
  const orders = await Order.find({ provider_id: req.user._id })
    .populate('client_id', 'name email')
    .populate('gig_id', 'title')
    .populate('package_id')
    .sort('-createdAt');
 
  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalEarnings = completedOrders.reduce((sum, o) => sum + o.amount, 0);
  const activeOrders = orders.filter(o => ['in_progress', 'revision_requested'].includes(o.status));
  const profile = await ProviderProfile.findOne({ user_id: req.user._id });
 
  res.json({ gigs, orders, earnings: { totalEarnings, completedCount: completedOrders.length, rating: profile?.rating || 0 } });
};
 
const createGig = async (req, res) => {
  const { title, category_id, description, packages, media_urls } = req.body;
  const slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now();
  const gig = await Gig.create({ provider_id: req.user._id, title, slug, category_id, description });
 
  if (packages && packages.length) {
    const pkgs = packages.map(p => ({ ...p, gig_id: gig._id }));
    await GigPackage.insertMany(pkgs);
  }
 
  if (media_urls && media_urls.length) {
    const mediaItems = media_urls.map(url => {
      const normalized = normalizeUrl(url);
      return { gig_id: gig._id, original_url: url, thumbnail_url: normalized, validation_status: normalized ? 'valid' : 'invalid' };
    });
    await GigMedia.insertMany(mediaItems);
  }
 
  await logAudit(req.user._id, 'create_gig', 'Gig', gig._id, null, { title, status: 'draft' });
  res.status(201).json(gig);
};
 
const updateGig = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (!['draft', 'rejected'].includes(gig.status)) return res.status(400).json({ message: 'Only draft or rejected gigs can be edited' });

  const old = gig.toObject();
  const { packages, media_urls, ...gigFields } = req.body;
  Object.assign(gig, gigFields);
  await gig.save();

  if (packages && Array.isArray(packages) && packages.length > 0) {
    await GigPackage.deleteMany({ gig_id: gig._id });
    const pkgs = packages.map(p => ({ ...p, gig_id: gig._id }));
    await GigPackage.insertMany(pkgs);
  }

  if (media_urls && Array.isArray(media_urls)) {
    await GigMedia.deleteMany({ gig_id: gig._id });
    const mediaItems = media_urls
      .map(normalizeUrl)
      .filter(Boolean)
      .map(url => ({ gig_id: gig._id, original_url: url, thumbnail_url: url }));
    if (mediaItems.length) await GigMedia.insertMany(mediaItems);
  }

  await logAudit(req.user._id, 'update_gig', 'Gig', gig._id, old, gig.toObject());
  res.json(gig);
};
 
const submitGig = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (!['draft', 'rejected'].includes(gig.status)) return res.status(400).json({ message: 'Gig cannot be submitted from its current status' });
 
  const packages = await GigPackage.find({ gig_id: gig._id });
  if (!packages.length) return res.status(400).json({ message: 'Add at least one pricing package before submitting' });
 
  gig.status = 'submitted';
  await gig.save();
  await logAudit(req.user._id, 'submit_gig', 'Gig', gig._id, 'draft', 'submitted');
  res.json({ message: 'Gig submitted for review', gig });
};
 
const startOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'payment_verified') return res.status(400).json({ message: 'Order payment must be verified before starting' });
 
  const prev = order.status;
  order.status = 'in_progress';
  await order.save();
  await logOrderStatus(order._id, prev, 'in_progress', req.user._id, 'Provider started the order');
  await notify(order.client_id, 'Order Started', 'Your order is now in progress.', 'order', `/orders/${order._id}`);
  res.json({ message: 'Order started', order });
};
 
const deliverOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!['in_progress', 'revision_requested'].includes(order.status)) return res.status(400).json({ message: 'Order must be in progress or revision requested to deliver' });
 
  const prev = order.status;
  order.status = 'delivered';
  order.delivery_note = req.body.delivery_note || '';
  await order.save();
  await logOrderStatus(order._id, prev, 'delivered', req.user._id, 'Provider delivered the order');
  await notify(order.client_id, 'Order Delivered', 'Your order has been delivered. Please review and accept.', 'order', `/orders/${order._id}`);
  res.json({ message: 'Order delivered', order });
};
 
const deleteGig = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (!['draft', 'rejected'].includes(gig.status)) {
    return res.status(400).json({ message: 'Only draft or rejected gigs can be deleted. Archive active gigs instead.' });
  }
  await GigPackage.deleteMany({ gig_id: gig._id });
  await GigMedia.deleteMany({ gig_id: gig._id });
  await Gig.deleteOne({ _id: gig._id });
  await logAudit(req.user._id, 'delete_gig', 'Gig', gig._id, gig.status, null);
  res.json({ message: 'Gig deleted successfully' });
};
 
const archiveGig = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (gig.status === 'archived') return res.status(400).json({ message: 'Gig is already archived' });
  const prev = gig.status;
  gig.status = 'archived';
  await gig.save();
  await logAudit(req.user._id, 'archive_gig', 'Gig', gig._id, prev, 'archived');
  res.json({ message: 'Gig archived', gig });
};
 
const cancelOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const cancellableStatuses = ['placed', 'payment_pending'];
  if (!cancellableStatuses.includes(order.status)) {
    return res.status(400).json({ message: `Cannot cancel an order with status "${order.status}". Only placed or payment_pending orders can be cancelled.` });
  }
  const prev = order.status;
  order.status = 'cancelled';
  order.cancellation_reason = req.body.reason || 'Cancelled by provider';
  await order.save();
  await logOrderStatus(order._id, prev, 'cancelled', req.user._id, order.cancellation_reason);
  await notify(order.client_id, 'Order Cancelled', `Your order has been cancelled. Reason: ${order.cancellation_reason}`, 'order', `/orders/${order._id}`);
  res.json({ message: 'Order cancelled', order });
};
 
const getGigPackages = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  const packages = await GigPackage.find({ gig_id: gig._id });
  res.json(packages);
};

const unarchiveGig = async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, provider_id: req.user._id });
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (gig.status !== 'archived') return res.status(400).json({ message: 'Gig is not archived' });
  gig.status = 'active';
  await gig.save();
  await logAudit(req.user._id, 'unarchive_gig', 'Gig', gig._id, 'archived', 'active');
  res.json({ message: 'Gig unarchived and is now live again', gig });
};

module.exports = { getDashboard, createGig, updateGig, getGigPackages, submitGig, startOrder, deliverOrder, deleteGig, archiveGig, unarchiveGig, cancelOrder };