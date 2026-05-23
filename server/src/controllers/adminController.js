const User = require('../models/User');
const Gig = require('../models/Gig');
const GigPackage = require('../models/GigPackage');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Dispute = require('../models/Dispute');
const AuditLog = require('../models/AuditLog');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { logAudit, logOrderStatus } = require('../utils/auditLogger');
const { notify } = require('../utils/notify');

const getPaymentQueue = async (req, res) => {
  const payments = await Payment.find({ status: 'pending' })
    .populate({ path: 'order_id', populate: [{ path: 'client_id', select: 'name email' }, { path: 'gig_id', select: 'title' }] })
    .sort('createdAt');
  res.json(payments);
};

const verifyPayment = async (req, res) => {
  const { action, reason } = req.body;
  if (!['verify', 'reject'].includes(action)) return res.status(400).json({ message: 'Invalid action' });

  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  if (payment.status !== 'pending') return res.status(400).json({ message: 'Payment already processed' });

  payment.verified_by = req.user._id;

  const order = await Order.findById(payment.order_id);

  if (action === 'verify') {
    payment.status = 'verified';
    const prev = order.status;
    order.status = 'payment_verified';
    await order.save();
    await logOrderStatus(order._id, prev, 'payment_verified', req.user._id, 'Admin verified payment');
    await notify(order.client_id, 'Payment Verified', 'Your payment has been verified. The provider will start soon.', 'payment');
    await notify(order.provider_id, 'Payment Verified - Start Work', 'Payment verified for an order. You can now start working.', 'payment', `/orders/${order._id}`);
  } else {
    payment.status = 'rejected';
    payment.rejection_reason = reason || 'Payment proof invalid';
    const prev = order.status;
    order.status = 'cancelled';
    await order.save();
    await logOrderStatus(order._id, prev, 'cancelled', req.user._id, 'Payment rejected by admin');
    await notify(order.client_id, 'Payment Rejected', `Your payment was rejected. Reason: ${payment.rejection_reason}`, 'payment');
  }

  await payment.save();
  await logAudit(req.user._id, `admin_${action}_payment`, 'Payment', payment._id, 'pending', payment.status);
  res.json({ message: `Payment ${action}d`, payment });
};

const activateGig = async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) return res.status(404).json({ message: 'Gig not found' });
  if (gig.status !== 'approved') return res.status(400).json({ message: 'Gig must be approved by moderator first' });
  gig.status = 'active';
  await gig.save();
  await logAudit(req.user._id, 'admin_activate_gig', 'Gig', gig._id, 'approved', 'active');
  await notify(gig.provider_id, 'Gig Now Active', `Your gig "${gig.title}" is now live on the platform!`, 'system', `/gigs/${gig.slug}`);
  res.json({ message: 'Gig activated', gig });
};

const getUsers = async (req, res) => {
  const users = await User.find().select('-password_hash').sort('-created_at');
  res.json(users);
};

const updateUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.status = req.body.status;
  await user.save();
  res.json({ message: 'User status updated', user });
};

const getDisputes = async (req, res) => {
  const disputes = await Dispute.find()
    .populate('order_id')
    .populate('opened_by', 'name email')
    .sort('-createdAt');
  res.json(disputes);
};

const resolveDispute = async (req, res) => {
  const dispute = await Dispute.findById(req.params.id);
  if (!dispute) return res.status(404).json({ message: 'Dispute not found' });
  dispute.status = 'resolved';
  dispute.resolution_note = req.body.resolution_note;
  dispute.resolved_by = req.user._id;
  await dispute.save();
  await logAudit(req.user._id, 'resolve_dispute', 'Dispute', dispute._id, 'open', 'resolved');
  res.json({ message: 'Dispute resolved', dispute });
};

const getAnalytics = async (req, res) => {
  const [totalOrders, activeOrders, completedOrders, cancelledOrders] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: 'in_progress' }),
    Order.countDocuments({ status: 'completed' }),
    Order.countDocuments({ status: 'cancelled' }),
  ]);

  const verifiedPayments = await Payment.find({ status: 'verified' });
  const totalRevenue = verifiedPayments.reduce((s, p) => s + p.amount, 0);

  const [approvedGigs, rejectedGigs, activeGigs, flaggedGigs] = await Promise.all([
    Gig.countDocuments({ status: 'approved' }),
    Gig.countDocuments({ status: 'rejected' }),
    Gig.countDocuments({ status: 'active' }),
    Gig.countDocuments({ status: 'flagged' }),
  ]);

  const gigsByCategory = await Gig.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$category_id', count: { $sum: 1 } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { name: '$category.name', count: 1 } },
  ]);

  const topProviders = await Order.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: '$provider_id', completed: { $sum: 1 }, revenue: { $sum: '$amount' } } },
    { $sort: { completed: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $project: { name: '$user.name', completed: 1, revenue: 1 } },
  ]);

  const revenueByCategory = await Order.aggregate([
    { $match: { status: 'completed' } },
    { $lookup: { from: 'gigs', localField: 'gig_id', foreignField: '_id', as: 'gig' } },
    { $unwind: '$gig' },
    { $group: { _id: '$gig.category_id', revenue: { $sum: '$amount' }, orders: { $sum: 1 } } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $project: { name: '$category.name', revenue: 1, orders: 1 } },
  ]);

  res.json({ orders: { totalOrders, activeOrders, completedOrders, cancelledOrders }, revenue: { totalRevenue, verifiedPayments: verifiedPayments.length, revenueByCategory }, moderation: { approvedGigs, rejectedGigs, activeGigs, flaggedGigs }, gigsByCategory, topProviders });
};

const getSystemHealth = async (req, res) => {
  const recentLogs = await AuditLog.find().sort('-created_at').limit(50).populate('actor_id', 'name role');
  const pendingPayments = await Payment.countDocuments({ status: 'pending' });
  const pendingGigs = await Gig.countDocuments({ status: 'submitted' });
  const openDisputes = await Dispute.countDocuments({ status: 'open' });
  res.json({ recentLogs, pendingPayments, pendingGigs, openDisputes });
};

const getCategories = async (req, res) => {
  const categories = await Category.find();
  res.json(categories);
};

const createCategory = async (req, res) => {
  const { name, slug } = req.body;
  const category = await Category.create({ name, slug });
  res.status(201).json(category);
};

const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  const { name, slug, is_active } = req.body;
  if (name !== undefined) category.name = name;
  if (slug !== undefined) category.slug = slug;
  if (is_active !== undefined) category.is_active = is_active;
  await category.save();
  await logAudit(req.user._id, 'update_category', 'Category', category._id, null, { name, slug, is_active });
  res.json({ message: 'Category updated', category });
};

const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  
  category.is_active = false;
  await category.save();
  await logAudit(req.user._id, 'delete_category', 'Category', category._id, 'active', 'inactive');
  res.json({ message: 'Category deactivated', category });
};

const getApprovedGigs = async (req, res) => {
  const gigs = await Gig.find({ status: 'approved' })
    .populate('provider_id', 'name email')
    .populate('category_id', 'name')
    .sort('-updated_at');
  const gigIds = gigs.map(g => g._id);
  const packages = await GigPackage.find({ gig_id: { $in: gigIds } });
  const gigsWithPackages = gigs.map(g => ({
    ...g.toObject(),
    packages: packages.filter(p => p.gig_id.toString() === g._id.toString()),
  }));
  res.json(gigsWithPackages);
};

module.exports = { getPaymentQueue, verifyPayment, activateGig, getApprovedGigs, getUsers, updateUserStatus, getDisputes, resolveDispute, getAnalytics, getSystemHealth, getCategories, createCategory, updateCategory, deleteCategory };
