const mongoose = require('mongoose');

const labSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        labName: { type: String, required: true },
        labType: { type: String, enum: ['pathology', 'imaging', 'diagnostic', 'blood_testing', 'other'], required: true },
        licenseNumber: { type: String, required: true, unique: true },
        address: { type: String },
        phone: { type: String },
        email: { type: String },
        walletAddress: { type: String, default: null },
        approvalStatus: {
            type: String,
            enum: ['pending_approval', 'approved', 'rejected'],
            default: 'pending_approval',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Lab', labSchema);
