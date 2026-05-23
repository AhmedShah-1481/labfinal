const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema({
  provider_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'approved', 'active', 'rejected', 'flagged', 'archived'],
    default: 'draft'
  },
  featured: { type: Boolean, default: false },
  rating_avg: { type: Number, default: 0 },
  total_reviews: { type: Number, default: 0 },
  rejection_reason: { type: String },
  moderation_note: { type: String },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Gig', gigSchema);
