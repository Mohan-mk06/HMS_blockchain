const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
    {
        recordId: {
            type: String,
            unique: true,
            default: () => `REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        patientDHID: { type: String, required: true, index: true },
        recordType: { 
            type: String, 
            required: true,
            enum: ['consultation', 'prescription', 'lab_report', 'radiology_scan', 'vaccination_record']
        }, 
        description: { type: String },

        // IPFS and Blockchain details
        fileCID: { type: String, required: true }, // IPFS content identifier
        encryptedKey: { type: String, required: true }, // AES key used to encrypt the file, encrypted with backend master key
        fileHash: { type: String, required: true }, // Hash of the original file, verified on blockchain

        // Uploader details
        uploaderWallet: { type: String, required: true },
        uploadedByModel: { type: String, enum: ['Doctor', 'Lab'], required: true },
        uploadedById: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'uploadedByModel' },

        // Link to consultation or lab order if applicable
        referenceId: { type: mongoose.Schema.Types.ObjectId },
    },
    { timestamps: true }
);

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
