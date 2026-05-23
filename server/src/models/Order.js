const mongoose = require('mongoose');
 
const orderSchema = new mongoose.Schema({
  client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gig_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true },
  package_id: { type: mongoose.Schema.Types.ObjectId, ref: 'GigPackage', required: true },
  status: {
    type: String,
    enum: ['placed', 'payment_pending', 'payment_verified', 'in_progress', 'delivered', 'revision_requested', 'completed', 'closed', 'cancelled', 'archived'],
    default: 'placed'
  },
  requirements: { type: String },
  amount: { type: Number, required: true },
  order_date: { type: Date, default: Date.now },
  deadline: { type: Date },
  completed_at: { type: Date },
  is_delayed: { type: Boolean, default: false },
  delivery_note: { type: String },
  revision_note: { type: String },
}, { timestamps: true });
 
module.exports = mongoose.model('Order', orderSchema);