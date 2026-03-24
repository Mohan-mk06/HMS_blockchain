const HealthCamp = require('../models/HealthCamp');
const MedicineDistribution = require('../models/MedicineDistribution');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const EmergencyAccessLog = require('../models/EmergencyAccessLog');

const notificationService = require('../services/notificationService');

const governmentController = {
    createHealthCamp: async (req, res, next) => {
        try {
            const { campName, treatmentType, location, description, campDate, timeString, capacity, medicinesAvailable } = req.body;

            const camp = await HealthCamp.create({
                createdBy: req.user._id,
                campName,
                treatmentType,
                location,
                description,
                campDate,
                timeString,
                capacity,
                medicinesAvailable,
            });

            // Send bulk notification to all patients
            const allPatients = await Patient.find({}).select('userId');
            const patientIds = allPatients.map(p => p.userId);
            await notificationService.notifyHealthCampAnnouncement(patientIds, campName, location, camp._id);

            res.status(201).json({ success: true, message: 'Health camp created and announced', data: camp });
        } catch (err) { next(err); }
    },

    getHealthCamps: async (req, res, next) => {
        try {
            const camps = await HealthCamp.find({ createdBy: req.user._id }).sort({ campDate: -1 });
            res.json({ success: true, data: camps });
        } catch (err) { next(err); }
    },

    recordMedicineDistribution: async (req, res, next) => {
        try {
            const { patientDHID, campId, distributionType, medicineName, quantity } = req.body;

            const pat = await Patient.findOne({ dhid: patientDHID });
            if (!pat) return res.status(404).json({ success: false, message: 'Patient not found' });

            const dist = await MedicineDistribution.create({
                patientDHID,
                distributedBy: req.user._id,
                campId,
                distributionType,
                medicineName,
                quantity,
                status: 'pending_confirmation'
            });

            // Let patient confirm receipt
            let campName = "Direct Supply";
            if (campId) {
                const camp = await HealthCamp.findById(campId);
                campName = camp ? camp.campName : campName;
            }

            await notificationService.notifyMedicineConfirmation(pat.userId, campName, medicineName, dist._id);

            res.status(201).json({ success: true, data: dist });
        } catch (err) { next(err); }
    },

    getMedicineDistributions: async (req, res, next) => {
        try {
            const dists = await MedicineDistribution.find({ distributedBy: req.user._id }).sort({ createdAt: -1 });
            res.json({ success: true, data: dists });
        } catch (err) { next(err); }
    },

    getAnalytics: async (req, res, next) => {
        try {
            // Example anonymized stats
            const totalPatients = await Patient.countDocuments();

            // Count diseases (chronicConditions) globally
            const allPatients = await Patient.find().select('chronicConditions');
            const diseaseCounts = {};
            allPatients.forEach(p => {
                p.chronicConditions.forEach(cond => {
                    diseaseCounts[cond] = (diseaseCounts[cond] || 0) + 1;
                })
            });

            res.json({ success: true, data: { totalPatients, diseaseCounts } });
        } catch (err) { next(err); }
    },

    getAuditLogs: async (req, res, next) => {
        try {
            const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(100);
            res.json({ success: true, data: logs });
        } catch (err) { next(err); }
    },

    getEmergencyLogs: async (req, res, next) => {
        try {
            const logs = await EmergencyAccessLog.find({}).sort({ createdAt: -1 }).populate('doctorId', 'name hospitals');
            res.json({ success: true, data: logs });
        } catch (err) { next(err); }
    }
};

module.exports = governmentController;
