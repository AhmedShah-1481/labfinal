const mongoose = require('mongoose');
const crypto = require('crypto');

const passwordResetTokenSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token_hash: { type: String, required: true },
  expires_at: { type: Date, required: true },
  used: { type: Boolean, default: false },
}, { timestamps: true });

passwordResetTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

passwordResetTokenSchema.statics.generateToken = function () {
  const raw = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
};

module.exports = mongoose.model('PasswordResetToken', passwordResetTokenSchema);
