const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        companyName: { type: String, required: true },
        licenseNumber: { type: String, required: true, unique: true },
        address: { type: String },
        email: { type: String },
        phone: { type: String },
        walletAddress: { type: String, default: null },
        approvalStatus: {
            type: String,
            enum: ['pending_approval', 'approved', 'rejected'],
            default: 'pending_approval',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Insurance', insuranceSchema);
