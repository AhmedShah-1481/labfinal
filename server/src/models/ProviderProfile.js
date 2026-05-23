const mongoose = require('mongoose');

const providerProfileSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  display_name: { type: String, trim: true },
  business_name: { type: String, trim: true },
  bio: { type: String },
  skills: [{ type: String }],
  city: { type: String },
  portfolio_urls: [{ type: String }],
  rating: { type: Number, default: 0 },
  completed_orders: { type: Number, default: 0 },
  is_verified: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('ProviderProfile', providerProfileSchema);
