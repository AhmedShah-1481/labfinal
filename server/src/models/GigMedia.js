const mongoose = require('mongoose');

const gigMediaSchema = new mongoose.Schema({
  gig_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true },
  source_type: { type: String, enum: ['image', 'video', 'portfolio'], default: 'image' },
  original_url: { type: String, required: true },
  thumbnail_url: { type: String },
  validation_status: { type: String, enum: ['pending', 'valid', 'invalid'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('GigMedia', gigMediaSchema);
