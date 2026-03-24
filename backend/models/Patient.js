const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const patientSchema = new mongoose.Schema(
    {
        dhid: {
            type: String,
            unique: true,
            default: () => `DHID-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
        },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        name: { type: String, required: true },
        dateOfBirth: { type: Date },
        gender: { type: String, enum: ['male', 'female', 'other'] },
        phone: { type: String },
        email: { type: String },
        address: { type: String },
        bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
        allergies: [{ type: String }],
        chronicConditions: [{ type: String }],
        currentMedications: [{ type: String }],
        emergencyContact: {
            name: { type: String },
            phone: { type: String },
            relation: { type: String },
        },
        // MetaMask or custodial
        walletAddress: { type: String, default: null },
        hasCustodialWallet: { type: Boolean, default: false },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);
