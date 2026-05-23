const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action_type: { type: String, required: true },
  target_type: { type: String, required: true },
  target_id: { type: mongoose.Schema.Types.ObjectId },
  old_value: { type: mongoose.Schema.Types.Mixed },
  new_value: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: { createdAt: 'created_at' } });

module.exports = mongoose.model('AuditLog', auditLogSchema);
