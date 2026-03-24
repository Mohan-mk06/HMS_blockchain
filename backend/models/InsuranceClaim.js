const mongoose = require('mongoose');

const insuranceClaimSchema = new mongoose.Schema(
    {
        claimId: {
            type: String,
            unique: true,
            default: () => `CLM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true, index: true },
        insuranceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Insurance', required: true },

        claimAmount: { type: Number, required: true },
        description: { type: String },

        // Records related to this claim for verification
        relatedRecordIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MedicalRecord' }],

        status: {
            type: String,
            enum: ['pending', 'under_review', 'approved', 'rejected'],
            default: 'pending',
        },

        paymentStatus: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'pending',
        },
        paymentDate: { type: Date },
        transactionReference: { type: String },

        // Link to access request if one was made
        accessRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'AccessRequest' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('InsuranceClaim', insuranceClaimSchema);
