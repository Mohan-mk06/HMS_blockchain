const mongoose = require('mongoose');

const labOrderSchema = new mongoose.Schema(
    {
        orderId: {
            type: String,
            unique: true,
            default: () => `LAB-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true, index: true },
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },

        testName: { type: String, required: true },

        // Lab can be selected later by patient if null
        labId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab' },

        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected', 'scheduled', 'processing', 'completed'],
            default: 'pending',
        },

        appointmentDate: { type: Date },
        appointmentTime: { type: String },

        // Once report is uploaded, reference it here
        reportRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalRecord' },
        notes: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model('LabOrder', labOrderSchema);
