const mongoose = require('mongoose');

const emergencyAccessLogSchema = new mongoose.Schema(
    {
        doctorWallet: { type: String, required: true },
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },

        patientDHID: { type: String, required: true, index: true },

        reason: { type: String, required: true },
        hospitalName: { type: String, required: true },

        status: {
            type: String,
            enum: ['pending_approval', 'granted', 'revoked'],
            default: 'pending_approval',
        },

        approvalMode: {
            type: String,
            enum: ['manual', 'timeout', 'none'],
            default: 'none',
        },

        // Who approved it (if manual)
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

        accessGrantedAt: { type: Date },
        accessExpiresAt: { type: Date }, // 6 hours from granted
    },
    { timestamps: true }
);

module.exports = mongoose.model('EmergencyAccessLog', emergencyAccessLogSchema);
