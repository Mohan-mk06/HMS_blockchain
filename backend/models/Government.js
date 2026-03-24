const mongoose = require('mongoose');

const governmentSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        departmentName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String },
        region: { type: String },
        walletAddress: { type: String, default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Government', governmentSchema);
