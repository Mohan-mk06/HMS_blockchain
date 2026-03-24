const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const AccessRequest = require('../models/AccessRequest');
const LabOrder = require('../models/LabOrder');
const InsuranceClaim = require('../models/InsuranceClaim');
const Notification = require('../models/Notification');
const HealthCamp = require('../models/HealthCamp');
const MedicineDistribution = require('../models/MedicineDistribution');
const EmergencyAccessLog = require('../models/EmergencyAccessLog');
const AuditLog = require('../models/AuditLog');

const blockchainService = require('../services/blockchainService');
const encryptionService = require('../services/encryptionService');
const notificationService = require('../services/notificationService');

const patientController = {
    getProfile: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id }).populate('userId', 'email walletAddress');
            res.json({ success: true, data: profile });
        } catch (err) { next(err); }
    },

    updateProfile: async (req, res, next) => {
        try {
            const allowedUpdates = ['phone', 'address', 'allergies', 'chronicConditions', 'emergencyContact'];
            const updates = {};
            Object.keys(req.body).forEach(key => {
                if (allowedUpdates.includes(key)) updates[key] = req.body[key];
            });

            const profile = await Patient.findOneAndUpdate(
                { userId: req.user._id },
                { $set: updates },
                { new: true, runValidators: true }
            );

            await AuditLog.create({ userId: req.user._id, action: 'profile_updated' });
            res.json({ success: true, data: profile });
        } catch (err) { next(err); }
    },

    getHealthSummary: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const recordsCount = await MedicalRecord.countDocuments({ patientDHID: profile.dhid });
            const recentAppointments = await Appointment.find({ patientDHID: profile.dhid })
                .sort({ appointmentDate: -1 })
                .limit(2)
                .populate('doctorId', 'name specialization');

            res.json({
                success: true,
                data: {
                    dhid: profile.dhid,
                    bloodGroup: profile.bloodGroup,
                    allergies: profile.allergies,
                    chronicConditions: profile.chronicConditions,
                    recordsCount,
                    recentAppointments
                }
            });
        } catch (err) { next(err); }
    },

    getRecords: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const records = await MedicalRecord.find({ patientDHID: profile.dhid }).populate('uploadedById', 'name');

            res.json({ success: true, data: records });
        } catch (err) { next(err); }
    },

    getAppointments: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const appointments = await Appointment.find({ patientDHID: profile.dhid }).populate('doctorId', 'name specialization hospitals');
            res.json({ success: true, data: appointments });
        } catch (err) { next(err); }
    },

    bookAppointment: async (req, res, next) => {
        try {
            const { doctorId, appointmentDate, appointmentTime, reason } = req.body;
            const profile = await Patient.findOne({ userId: req.user._id });

            const apt = await Appointment.create({
                patientDHID: profile.dhid,
                patientId: req.user._id,
                doctorId,
                appointmentDate,
                appointmentTime,
                reason,
                consultationType: 'booked'
            });

            res.status(201).json({ success: true, data: apt });
        } catch (err) { next(err); }
    },

    updateAppointmentStatus: async (req, res, next) => {
        try {
            const { status } = req.body; // 'cancelled', 'rescheduled'
            const apt = await Appointment.findOneAndUpdate(
                { _id: req.params.id, patientId: req.user._id },
                { status },
                { new: true }
            );
            res.json({ success: true, data: apt });
        } catch (err) { next(err); }
    },

    getAccessRequests: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const reqs = await AccessRequest.find({ patientDHID: profile.dhid }).sort({ createdAt: -1 });
            // UI can resolve requesterId names (Doctor/Insurance) in separate calls or aggregation
            res.json({ success: true, data: reqs });
        } catch (err) { next(err); }
    },

    respondToAccessRequest: async (req, res, next) => {
        try {
            const { status, expiresInDays = 7 } = req.body; // 'approved' or 'rejected' or 'revoked'
            const profile = await Patient.findOne({ userId: req.user._id });
            const accessReq = await AccessRequest.findById(req.params.id);

            if (!accessReq || accessReq.patientDHID !== profile.dhid) {
                return res.status(404).json({ success: false, message: 'Request not found.' });
            }

            if (status === 'approved') {
                const expiresAt = new Date();
                expiresAt.setDate(expiresAt.getDate() + expiresInDays);

                accessReq.status = 'approved';
                accessReq.expiresAt = expiresAt;

                // In a real flow, we re-encrypt the file keys for the requester here if the scope is specific.
                // For simplicity/demo: The fact that it's approved lets the backend logic decrypt via master key on-the-fly when the doctor requests it later.

                // Blockchain Log
                const expiresAtUnix = Math.floor(expiresAt.getTime() / 1000);
                await blockchainService.grantAccess(accessReq.requesterWallet, req.user.walletAddress, accessReq.recordScope, expiresAtUnix);

            } else if (status === 'rejected' || status === 'revoked') {
                accessReq.status = status;
                if (status === 'revoked') {
                    await blockchainService.revokeAccess(accessReq.requesterWallet, req.user.walletAddress);
                }
            }

            await accessReq.save();

            // Log Audit
            await AuditLog.create({
                userId: req.user._id,
                action: `access_${status}`,
                details: { requsetId: accessReq._id, requesterWallet: accessReq.requesterWallet }
            });

            res.json({ success: true, data: accessReq });
        } catch (err) { next(err); }
    },

    getLabOrders: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const orders = await LabOrder.find({ patientDHID: profile.dhid }).populate('doctorId', 'name').populate('labId', 'labName');
            res.json({ success: true, data: orders });
        } catch (err) { next(err); }
    },

    selectLabForOrder: async (req, res, next) => {
        try {
            const { labId, appointmentDate, appointmentTime } = req.body;
            const order = await LabOrder.findOneAndUpdate(
                { _id: req.params.id },
                { labId, appointmentDate, appointmentTime, status: 'scheduled' },
                { new: true }
            );
            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    getInsuranceClaims: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const claims = await InsuranceClaim.find({ patientDHID: profile.dhid }).populate('insuranceId', 'companyName');
            res.json({ success: true, data: claims });
        } catch (err) { next(err); }
    },

    submitInsuranceClaim: async (req, res, next) => {
        try {
            const { insuranceId, claimAmount, description, relatedRecordIds } = req.body;
            const profile = await Patient.findOne({ userId: req.user._id });

            const claim = await InsuranceClaim.create({
                patientDHID: profile.dhid,
                insuranceId,
                claimAmount,
                description,
                relatedRecordIds
            });

            res.status(201).json({ success: true, data: claim });
        } catch (err) { next(err); }
    },

    getNotifications: async (req, res, next) => {
        try {
            const notifs = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
            res.json({ success: true, data: notifs });
        } catch (err) { next(err); }
    },

    markNotificationRead: async (req, res, next) => {
        try {
            const notif = await Notification.findOneAndUpdate(
                { _id: req.params.id, userId: req.user._id },
                { status: 'read' },
                { new: true }
            );
            res.json({ success: true, data: notif });
        } catch (err) { next(err); }
    },

    getHealthCamps: async (req, res, next) => {
        try {
            const camps = await HealthCamp.find({ status: { $in: ['upcoming', 'ongoing'] } }).sort({ campDate: 1 });
            res.json({ success: true, data: camps });
        } catch (err) { next(err); }
    },

    registerForCamp: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const camp = await HealthCamp.findById(req.params.id);

            if (!camp.registeredPatients.includes(profile._id)) {
                camp.registeredPatients.push(profile._id);
                await camp.save();
            }
            res.json({ success: true, message: 'Registered successfully' });
        } catch (err) { next(err); }
    },

    getMedicineConfirmations: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const meds = await MedicineDistribution.find({ patientDHID: profile.dhid }).populate('campId', 'campName');
            
            // Check for 24h timeouts (Requirement 13)
            const now = new Date();
            const updatePromises = meds.filter(m => 
                m.status === 'pending_confirmation' && 
                (now - m.createdAt) > 24 * 60 * 60 * 1000
            ).map(async m => {
                m.status = 'unverified';
                return m.save();
            });
            
            if (updatePromises.length > 0) {
                await Promise.all(updatePromises);
                // Refresh list if updates occurred
                const updatedMeds = await MedicineDistribution.find({ patientDHID: profile.dhid }).populate('campId', 'campName');
                return res.json({ success: true, data: updatedMeds });
            }

            res.json({ success: true, data: meds });
        } catch (err) { next(err); }
    },

    respondToMedicineConfirmation: async (req, res, next) => {
        try {
            const { status } = req.body; // 'confirmed' or 'rejected'
            const med = await MedicineDistribution.findOneAndUpdate(
                { _id: req.params.id },
                { status },
                { new: true }
            );

            if (status === 'confirmed') {
                // Blockchain Logging
                const govt = await require('../models/User').findById(med.distributedBy);
                await blockchainService.logMedicineDistribution(req.user.walletAddress, govt.walletAddress, med.medicineName, med.quantity);
            }

            res.json({ success: true, data: med });
        } catch (err) { next(err); }
    },

    getEmergencyLogs: async (req, res, next) => {
        try {
            const profile = await Patient.findOne({ userId: req.user._id });
            const logs = await EmergencyAccessLog.find({ patientDHID: profile.dhid }).sort({ createdAt: -1 }).populate('doctorId', 'name hospitals');
            res.json({ success: true, data: logs });
        } catch (err) { next(err); }
    }
};

module.exports = patientController;
