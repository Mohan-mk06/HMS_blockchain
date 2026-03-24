const mongoose = require('mongoose');

const accessRequestSchema = new mongoose.Schema(
    {
        requesterWallet: { type: String, required: true },
        requesterRole: { type: String, enum: ['doctor', 'insurance'], required: true },
        requesterId: { type: mongoose.Schema.Types.ObjectId, required: true },

        patientDHID: { type: String, required: true, index: true },

        // Requested scope: 'full medical history', 'lab reports only', 'recent records (last 6 months)' 
        // OR 'claim_<id>' for insurance
        recordScope: { 
            type: String, 
            required: true
        }, 

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected', 'revoked'],
            default: 'pending',
        },

        // Expiry of access (e.g. 7 days from approval)
        expiresAt: { type: Date },

        // If specific record(s), the re-encrypted key for the requester
        encryptedKeyForRequester: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model('AccessRequest', accessRequestSchema);
