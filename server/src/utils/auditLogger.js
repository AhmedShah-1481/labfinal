const AuditLog = require('../models/AuditLog');
const OrderStatusHistory = require('../models/OrderStatusHistory');

const logAudit = async (actorId, actionType, targetType, targetId, oldValue, newValue) => {
  await AuditLog.create({ actor_id: actorId, action_type: actionType, target_type: targetType, target_id: targetId, old_value: oldValue, new_value: newValue });
};

const logOrderStatus = async (orderId, previousStatus, newStatus, changedBy, note) => {
  await OrderStatusHistory.create({ order_id: orderId, previous_status: previousStatus, new_status: newStatus, changed_by: changedBy, note });
};

module.exports = { logAudit, logOrderStatus };
