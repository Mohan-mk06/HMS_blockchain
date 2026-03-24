const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
    {
        appointmentId: {
            type: String,
            unique: true,
            default: () => `APT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true },
        patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
        appointmentDate: { type: Date, required: true },
        appointmentTime: { type: String, required: true }, // "10:00"
        reason: { type: String },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'cancelled', 'completed'],
            default: 'pending',
        },
        type: {
            type: String,
            enum: ['requested', 'booked', 'walk-in'],
            default: 'booked',
        },
        notes: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
