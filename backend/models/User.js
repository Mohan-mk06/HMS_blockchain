const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true },
        role: {
            type: String,
            required: true,
            enum: ['patient', 'doctor', 'lab', 'insurance', 'admin', 'government'],
        },
        walletAddress: { type: String, default: null, lowercase: true },
        status: {
            type: String,
            enum: ['active', 'suspended', 'deactivated'],
            default: 'active',
        },
        // Only relevant for doctor, lab, insurance
        approvalStatus: {
            type: String,
            enum: ['not_required', 'pending_approval', 'approved', 'rejected'],
            default: 'not_required',
        },
        phone: { type: String, default: '' },
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('passwordHash')) return;
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

// Compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
