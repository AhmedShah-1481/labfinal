const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['bank_transfer', 'easypaisa', 'jazzcash', 'card', 'other'], required: true },
  transaction_ref: { type: String, required: true, unique: true },
  sender_name: { type: String, required: true },
  screenshot_url: { type: String },
  status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  verified_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejection_reason: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
