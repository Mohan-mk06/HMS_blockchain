const mongoose = require('mongoose');

const medicineDistributionSchema = new mongoose.Schema(
    {
        distributionId: {
            type: String,
            unique: true,
            default: () => `MED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true, index: true },

        // The government user who distributed the medicine
        distributedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

        // Optional, if distributed during a camp
        campId: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthCamp' },

        distributionType: {
            type: String,
            enum: ['camp', 'direct'],
            required: true,
        },

        medicineName: { type: String, required: true },
        quantity: { type: Number, required: true },

        status: {
            type: String,
            enum: ['pending_confirmation', 'confirmed', 'rejected', 'unverified'],
            default: 'pending_confirmation',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('MedicineDistribution', medicineDistributionSchema);
