const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        type: {
            type: String,
            enum: [
                'access_request',
                'lab_order',
                'lab_report_uploaded',
                'claim_status_update',
                'health_camp_announcement',
                'medicine_confirmation_request',
                'emergency_access_alert'
            ],
            required: true,
        },
        message: { type: String, required: true },

        // Any related ID such as an access request ID or camp ID
        referenceId: { type: mongoose.Schema.Types.ObjectId },

        status: {
            type: String,
            enum: ['unread', 'read', 'archived'],
            default: 'unread',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
