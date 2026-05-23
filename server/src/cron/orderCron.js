const cron = require('node-cron');
const Order = require('../models/Order');
const AuditLog = require('../models/AuditLog');
const { logOrderStatus } = require('../utils/auditLogger');
const { notify } = require('../utils/notify');

cron.schedule('0 * * * *', async () => {
  const now = new Date();
  const reminderTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const soonDue = await Order.find({ status: 'in_progress', deadline: { $lte: reminderTime, $gte: now } });
  for (const order of soonDue) {
    await notify(order.provider_id, 'Deadline Reminder', 'You have an order due within 24 hours!', 'deadline', `/orders/${order._id}`);
    await notify(order.client_id, 'Order Deadline Soon', 'Your order is expected to be delivered within 24 hours.', 'deadline', `/orders/${order._id}`);
  }
});

cron.schedule('*/30 * * * *', async () => {
  const now = new Date();
  const delayed = await Order.find({ status: 'in_progress', deadline: { $lt: now }, is_delayed: false });
  for (const order of delayed) {
    order.is_delayed = true;
    await order.save();
    await notify(order.client_id, 'Order Delayed', 'Your order has passed its deadline and is now marked as delayed.', 'order', `/orders/${order._id}`);
    await notify(order.provider_id, 'Order Overdue', 'An order you accepted has passed its deadline. Please deliver as soon as possible.', 'order', `/orders/${order._id}`);
  }
});

cron.schedule('0 2 * * *', async () => {
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const toClose = await Order.find({ status: 'completed', completed_at: { $lt: threeDaysAgo } });
  for (const order of toClose) {
    const prev = order.status;
    order.status = 'closed';
    await order.save();
    await logOrderStatus(order._id, prev, 'closed', null, 'Auto-closed by system after 3 days');
  }
  if (toClose.length > 0) console.log(`Auto-closed ${toClose.length} orders`);
});

cron.schedule('*/15 * * * *', async () => {
  await AuditLog.create({ actor_id: null, action_type: 'heartbeat', target_type: 'system', target_id: null, old_value: null, new_value: { timestamp: new Date(), status: 'ok' } });
});

console.log('Cron jobs initialized');
