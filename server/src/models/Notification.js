const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['order', 'payment', 'review', 'system', 'deadline','dispute'], default: 'system' },
  is_read: { type: Boolean, default: false },
  link: { type: String },
}, { timestamps: { createdAt: 'created_at' } });

module.exports = mongoose.model('Notification', notificationSchema);
