const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Gig = require('../models/Gig');
const GigPackage = require('../models/GigPackage');
const Review = require('../models/Review');
const ProviderProfile = require('../models/ProviderProfile');
const Notification = require('../models/Notification');
const Dispute = require('../models/Dispute');
const { logOrderStatus, logAudit } = require('../utils/auditLogger');
const { notify } = require('../utils/notify');
 
const getDashboard = async (req, res) => {
  const orders = await Order.find({ client_id: req.user._id })
    .populate('gig_id', 'title slug')
    .populate('provider_id', 'name')
    .populate('package_id')
    .sort('-createdAt');
  const notifications = await Notification.find({ user_id: req.user._id }).sort('-created_at').limit(20);
  const disputes = await Dispute.find({ opened_by: req.user._id }).sort('-createdAt');
  res.json({ orders, notifications, disputes });
};
 
const placeOrder = async (req, res) => {
  const { gig_id, package_id, requirements } = req.body;
  const gig = await Gig.findById(gig_id);
  if (!gig || gig.status !== 'active') return res.status(400).json({ message: 'Gig is not available for ordering' });
 
  const pkg = await GigPackage.findOne({ _id: package_id, gig_id });
  if (!pkg) return res.status(400).json({ message: 'Invalid package for this gig' });
 
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + pkg.delivery_days);
 
  const order = await Order.create({
    client_id: req.user._id,
    provider_id: gig.provider_id,
    gig_id,
    package_id,
    requirements,
    amount: pkg.price,
    deadline,
    status: 'placed',
  });
 
  await logOrderStatus(order._id, null, 'placed', req.user._id, 'Order placed by client');
  await notify(gig.provider_id, 'New Order Received', `You have a new order for your gig: ${gig.title}`, 'order', `/orders/${order._id}`);
  res.status(201).json(order);
};
 
const submitPayment = async (req, res) => {
  const { order_id, method, transaction_ref, sender_name, screenshot_url } = req.body;
  const order = await Order.findOne({ _id: order_id, client_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!['placed', 'payment_pending'].includes(order.status)) return res.status(400).json({ message: 'Cannot submit payment for this order' });
 
  const dupRef = await Payment.findOne({ transaction_ref });
  if (dupRef) return res.status(400).json({ message: 'Duplicate transaction reference detected' });
 
  const payment = await Payment.create({ order_id, amount: order.amount, method, transaction_ref, sender_name, screenshot_url });
 
  const prev = order.status;
  order.status = 'payment_pending';
  await order.save();
  await logOrderStatus(order._id, prev, 'payment_pending', req.user._id, 'Payment proof submitted');
  await logAudit(req.user._id, 'submit_payment', 'Payment', payment._id, null, { transaction_ref, amount: order.amount });
  res.status(201).json({ message: 'Payment submitted, awaiting admin verification', payment });
};
 
const completeOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, client_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'delivered') return res.status(400).json({ message: 'Order must be delivered before completing' });
 
  const prev = order.status;
  order.status = 'completed';
  order.completed_at = new Date();
  await order.save();
  await logOrderStatus(order._id, prev, 'completed', req.user._id, 'Client accepted delivery');
  await notify(order.provider_id, 'Order Completed', 'The client has accepted your delivery. Order completed!', 'order', `/orders/${order._id}`);
 
  await ProviderProfile.findOneAndUpdate({ user_id: order.provider_id }, { $inc: { completed_orders: 1 } });
  res.json({ message: 'Order completed', order });
};
 
const requestRevision = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, client_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.status !== 'delivered') return res.status(400).json({ message: 'Can only request revision on delivered orders' });
 
  const prev = order.status;
  order.status = 'revision_requested';
  order.revision_note = req.body.note || '';
  await order.save();
  await logOrderStatus(order._id, prev, 'revision_requested', req.user._id, req.body.note || 'Client requested revision');
  await notify(order.provider_id, 'Revision Requested', 'Revision requested: ' + (req.body.note || 'No details provided'), 'order', `/orders/${order._id}`);
  res.json({ message: 'Revision requested', order });
};
 
const submitReview = async (req, res) => {
  const { order_id, rating, comment } = req.body;
  const order = await Order.findOne({ _id: order_id, client_id: req.user._id, status: 'completed' });
  if (!order) return res.status(400).json({ message: 'Can only review completed orders' });
 
  const existing = await Review.findOne({ order_id });
  if (existing) return res.status(400).json({ message: 'Review already submitted for this order' });
 
  const review = await Review.create({ order_id, client_id: req.user._id, provider_id: order.provider_id, gig_id: order.gig_id, rating, comment });
 
  const allReviews = await Review.find({ gig_id: order.gig_id });
  const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
  await Gig.findByIdAndUpdate(order.gig_id, { rating_avg: avg.toFixed(1), total_reviews: allReviews.length });
  await ProviderProfile.findOneAndUpdate({ user_id: order.provider_id }, { rating: avg.toFixed(1) });
 
  res.status(201).json(review);
};

const openDispute = async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) return res.status(400).json({ message: 'Reason is required to open a dispute' });

  const order = await Order.findOne({ _id: req.params.id, client_id: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const allowedStatuses = ['in_progress', 'delivered', 'revision_requested'];
  if (!allowedStatuses.includes(order.status)) {
    return res.status(400).json({ message: `Cannot open a dispute on an order with status: ${order.status}` });
  }

  const existing = await Dispute.findOne({ order_id: order._id, status: 'open' });
  if (existing) return res.status(400).json({ message: 'An open dispute already exists for this order' });

  const dispute = await Dispute.create({
    order_id: order._id,
    opened_by: req.user._id,
    reason: reason.trim(),
    status: 'open',
  });

  await logAudit(req.user._id, 'client_open_dispute', 'Dispute', dispute._id, null, { reason: reason.trim() });
  await notify(
    order.provider_id,
    'Dispute Opened',
    `A dispute has been opened on your order. Reason: ${reason.trim()}`,
    'dispute',
    `/orders/${order._id}`
  );

  res.status(201).json({ message: 'Dispute opened. Admin will review it shortly.', dispute });
};

module.exports = { getDashboard, placeOrder, submitPayment, completeOrder, requestRevision, submitReview, openDispute };
