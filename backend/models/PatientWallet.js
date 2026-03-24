const mongoose = require('mongoose');

const patientWalletSchema = new mongoose.Schema(
    {
        patientDHID: { type: String, required: true, unique: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        walletAddress: { type: String, required: true },
        // AES-256 encrypted private key using the backend master encryption key
        encryptedPrivateKey: { type: String, required: true },
        isCustodial: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('PatientWallet', patientWalletSchema);
