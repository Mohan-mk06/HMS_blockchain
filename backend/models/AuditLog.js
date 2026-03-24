const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Can be null for system actions
        action: { type: String, required: true },
        details: { type: mongoose.Schema.Types.Mixed }, // flexible JSON details
        timestamp: { type: Date, default: Date.now }
    }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
