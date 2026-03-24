const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    instructions: { type: String }
});

const consultationSchema = new mongoose.Schema(
    {
        consultationId: {
            type: String,
            unique: true,
            default: () => `CON-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true, index: true },
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
        hospitalName: { type: String, required: true },
        
        symptoms: { type: String, required: true },
        diagnosis: { type: String, required: true },
        notes: { type: String },
        
        // Requirement 6: Structured medicine list
        medicines: [medicineSchema],
        
        // PDF Prescription link (if available)
        prescriptionFileCID: { type: String },
        
        recommendedTests: [{ type: String }],
        
        // Link to medical record created from this consultation
        medicalRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalRecord' },
        
        appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Consultation', consultationSchema);
