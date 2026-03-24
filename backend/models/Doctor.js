const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema({
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
    startTime: { type: String }, // e.g. "10:00"
    endTime: { type: String },   // e.g. "14:00"
});

const doctorSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String },
        licenseNumber: { type: String, required: true, unique: true },
        specialization: { type: String, required: true },
        hospitals: [{ type: String }], // Can work at multiple hospitals
        walletAddress: { type: String, default: null },
        availability: [availabilitySlotSchema],
        approvalStatus: {
            type: String,
            enum: ['pending_approval', 'approved', 'rejected'],
            default: 'pending_approval',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
