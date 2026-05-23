const mongoose = require('mongoose');

const orderStatusHistorySchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  previous_status: { type: String },
  new_status: { type: String, required: true },
  changed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: { type: String },
}, { timestamps: { createdAt: 'changed_at' } });

module.exports = mongoose.model('OrderStatusHistory', orderStatusHistorySchema);
