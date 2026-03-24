const mongoose = require('mongoose');

const healthCampSchema = new mongoose.Schema(
    {
        campId: {
            type: String,
            unique: true,
            default: () => `CAMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Government user

        campName: { type: String, required: true },
        treatmentType: { type: String, required: true },
        location: { type: String, required: true },
        description: { type: String },

        campDate: { type: Date, required: true },
        timeString: { type: String },

        capacity: { type: Number, default: 0 },
        medicinesAvailable: [{ type: String }],

        // Array of patient _ids who registered
        registeredPatients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }],

        status: {
            type: String,
            enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
            default: 'upcoming',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('HealthCamp', healthCampSchema);
