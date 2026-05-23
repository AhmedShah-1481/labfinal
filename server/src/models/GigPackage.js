const mongoose = require('mongoose');

const gigPackageSchema = new mongoose.Schema({
  gig_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true },
  name: { type: String, enum: ['basic', 'standard', 'premium'], required: true },
  price: { type: Number, required: true, min: 0 },
  delivery_days: { type: Number, required: true, min: 1 },
  revisions: { type: Number, default: 1 },
  features: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('GigPackage', gigPackageSchema);
