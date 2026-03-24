const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const AccessRequest = require('../models/AccessRequest');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const LabOrder = require('../models/LabOrder');
const EmergencyAccessLog = require('../models/EmergencyAccessLog');
const AuditLog = require('../models/AuditLog');
const Consultation = require('../models/Consultation');
const Notification = require('../models/Notification');

const ipfsService = require('../services/ipfsService');
const encryptionService = require('../services/encryptionService');
const notificationService = require('../services/notificationService');
const blockchainService = require('../services/blockchainService');

const crypto = require('crypto');

const doctorController = {
    searchPatient: async (req, res, next) => {
        try {
            const { name, phone, dhid, disease } = req.query;
            let query = {};
            if (dhid) query.dhid = dhid;
            if (name) query.name = { $regex: name, $options: 'i' };
            if (phone) query.phone = { $regex: phone, $options: 'i' };
            if (disease) query.chronicConditions = { $regex: disease, $options: 'i' };

            const patients = await Patient.find(query).select('dhid name dateOfBirth bloodGroup chronicConditions');
            
            // Map to include age and limit data
            const results = patients.map(p => {
                const age = p.dateOfBirth ? new Date().getFullYear() - new Date(p.dateOfBirth).getFullYear() : 'N/A';
                return {
                    dhid: p.dhid,
                    name: p.name,
                    age,
                    bloodGroup: p.bloodGroup,
                    knownConditions: p.chronicConditions
                };
            });

            res.json({ success: true, count: results.length, data: results });
        } catch (err) { next(err); }
    },

    requestAccess: async (req, res, next) => {
        try {
            const { patientDHID, recordScope } = req.body;

            const reqDoc = await AccessRequest.create({
                requesterWallet: req.user.walletAddress,
                requesterRole: 'doctor',
                requesterId: req.user._id,
                patientDHID,
                recordScope
            });

            // Notify Patient
            const pat = await Patient.findOne({ dhid: patientDHID });
            await notificationService.notifyAccessRequest(pat.userId, req.user.name, reqDoc._id);

            res.status(201).json({ success: true, message: 'Access request sent', data: reqDoc });
        } catch (err) { next(err); }
    },

    getSentRequests: async (req, res, next) => {
        try {
            const reqs = await AccessRequest.find({ requesterId: req.user._id }).sort({ createdAt: -1 });
            res.json({ success: true, data: reqs });
        } catch (err) { next(err); }
    },

    getApprovedPatients: async (req, res, next) => {
        try {
            const approvedReqs = await AccessRequest.find({
                requesterId: req.user._id,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            const dhids = [...new Set(approvedReqs.map(r => r.patientDHID))];
            const patients = await Patient.find({ dhid: { $in: dhids } }).select('dhid name gender dateOfBirth bloodGroup');

            res.json({ success: true, data: patients });
        } catch (err) { next(err); }
    },

    createConsultation: async (req, res, next) => {
        try {
            const { 
                patientDHID, 
                hospitalName, 
                symptoms, 
                diagnosis, 
                notes, 
                medicines, // Array of { medicineName, dosage, frequency, duration, instructions }
                recommendedTests,
                appointmentId 
            } = req.body;

            // Verify access: Regular or Emergency
            const activeAccess = await AccessRequest.findOne({
                requesterId: req.user._id,
                patientDHID,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            let hasEmergencyAccess = false;
            if (!activeAccess) {
                const emergencyLog = await EmergencyAccessLog.findOne({
                    doctorId: req.user._id,
                    patientDHID,
                    status: 'granted',
                    accessExpiresAt: { $gt: new Date() }
                });
                if (emergencyLog) hasEmergencyAccess = true;
            }

            if (!activeAccess && !hasEmergencyAccess) {
                return res.status(403).json({ success: false, message: 'No active access (regular or emergency) for this patient' });
            }

            let fileCID = null;
            let encryptedKey = null;
            let fileHashBytes32 = null;

            // If a PDF prescription/record is uploaded
            if (req.file) {
                const { encryptedFileBuffer, encryptedKey: key } = encryptionService.encryptFile(req.file.buffer);
                fileCID = await ipfsService.uploadEncryptedFile(encryptedFileBuffer, req.file.originalname);
                const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
                fileHashBytes32 = "0x" + fileHash;
                encryptedKey = key;
            }

            // 1. Create Consultation Instance
            const consultation = await Consultation.create({
                patientDHID,
                doctorId: req.user._id,
                hospitalName,
                symptoms,
                diagnosis,
                notes,
                medicines: Array.isArray(medicines) ? medicines : JSON.parse(medicines || '[]'),
                recommendedTests: Array.isArray(recommendedTests) ? recommendedTests : JSON.parse(recommendedTests || '[]'),
                prescriptionFileCID: fileCID,
                appointmentId
            });

            // 2. Automatically create a MedicalRecord (Requirement 5)
            const record = await MedicalRecord.create({
                patientDHID,
                recordType: 'consultation',
                description: `Consultation at ${hospitalName}: ${diagnosis}`,
                fileCID: fileCID || 'NONE', // If no file, we still log the entry
                encryptedKey: encryptedKey || 'NONE',
                fileHash: fileHashBytes32 || '0x0000000000000000000000000000000000000000000000000000000000000000',
                uploaderWallet: req.user.walletAddress,
                uploadedByModel: 'Doctor',
                uploadedById: req.user._id,
                referenceId: consultation._id
            });

            consultation.medicalRecordId = record._id;
            await consultation.save();

            // 3. Update Appointment if linked
            if (appointmentId) {
                await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
            }

            // 4. Blockchain Logger
            if (fileHashBytes32) {
                await blockchainService.uploadRecord(record.recordId, patientDHID, req.user.walletAddress, fileHashBytes32);
            }

            // 5. Audit Log (Requirement 14)
            await AuditLog.create({
                userId: req.user._id,
                action: 'consultation_created',
                details: { patientDHID, consultationId: consultation._id }
            });

            res.status(201).json({ success: true, data: consultation });
        } catch (err) { next(err); }
    },

    getConsultationsForPatient: async (req, res, next) => {
        try {
            const { dhid } = req.params;
            
            // Priority 1: Check regular approved access
            const activeAccess = await AccessRequest.findOne({
                requesterId: req.user._id,
                patientDHID: dhid,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            if (activeAccess) {
                const records = await MedicalRecord.find({ patientDHID: dhid, recordType: 'consultation' });
                return res.json({ success: true, accessType: 'regular', data: records });
            }

            // Priority 2: Check Emergency access (restricted)
            const emergencyLog = await EmergencyAccessLog.findOne({
                doctorId: req.user._id,
                patientDHID: dhid,
                status: 'granted',
                accessExpiresAt: { $gt: new Date() }
            });

            if (emergencyLog) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Emergency access only provides summary view. Full records are locked.',
                    accessType: 'emergency'
                });
            }

            return res.status(403).json({ success: false, message: 'No active access for this patient' });
        } catch (err) { next(err); }
    },

    getEmergencySummary: async (req, res, next) => {
        try {
            const { dhid } = req.params;
            
            // Must have regular approved access OR active emergency access
            const activeAccess = await AccessRequest.findOne({
                requesterId: req.user._id,
                patientDHID: dhid,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            const emergencyLog = await EmergencyAccessLog.findOne({
                doctorId: req.user._id,
                patientDHID: dhid,
                status: 'granted',
                accessExpiresAt: { $gt: new Date() }
            });

            if (!activeAccess && !emergencyLog) {
                return res.status(403).json({ success: false, message: 'No access granted for summary view' });
            }

            const patient = await Patient.findOne({ dhid }).select('bloodGroup allergies chronicConditions currentMedications');
            res.json({ success: true, data: patient });
        } catch (err) { next(err); }
    },

    getAllConsultations: async (req, res, next) => {
        try {
            // Returns all consultations logged BY THIS doctor
            const records = await MedicalRecord.find({
                uploadedById: req.user._id,
                recordType: 'consultation'
            }).sort({ createdAt: -1 });
            res.json({ success: true, data: records });
        } catch (err) { next(err); }
    },

    orderLabTest: async (req, res, next) => {
        try {
            const { patientDHID, testName, notes } = req.body;
            const order = await LabOrder.create({
                patientDHID,
                doctorId: req.user._id,
                testName,
                notes
            });

            const pat = await Patient.findOne({ dhid: patientDHID });
            await notificationService.createNotification(pat.userId, 'lab_order', `Dr. ${req.user.name} ordered a ${testName} lab test.`, order._id);

            res.status(201).json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    getLabOrders: async (req, res, next) => {
        try {
            const orders = await LabOrder.find({ doctorId: req.user._id }).sort({ createdAt: -1 });
            res.json({ success: true, data: orders });
        } catch (err) { next(err); }
    },

    getLabResultsForPatient: async (req, res, next) => {
        try {
            const { dhid } = req.params;
            
            const activeAccess = await AccessRequest.findOne({
                requesterId: req.user._id,
                patientDHID: dhid,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            if (activeAccess) {
                const records = await MedicalRecord.find({ patientDHID: dhid, recordType: 'lab_report' });
                return res.json({ success: true, accessType: 'regular', data: records });
            }

            const emergencyLog = await EmergencyAccessLog.findOne({
                doctorId: req.user._id,
                patientDHID: dhid,
                status: 'granted',
                accessExpiresAt: { $gt: new Date() }
            });

            if (emergencyLog) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Emergency access only provides summary view. Lab reports are locked.',
                    accessType: 'emergency'
                });
            }

            return res.status(403).json({ success: false, message: 'No active access for this patient' });
        } catch (err) { next(err); }
    },

    getAllLabResults: async (req, res, next) => {
        try {
            // A doctor should see lab reports for patients they have active access to
            const approvedReqs = await AccessRequest.find({
                requesterId: req.user._id,
                status: 'approved',
                expiresAt: { $gt: new Date() }
            });

            const dhids = [...new Set(approvedReqs.map(r => r.patientDHID))];

            // Also include patients with emergency access
            const emergencyLogs = await EmergencyAccessLog.find({
                doctorId: req.user._id,
                status: 'granted',
                accessExpiresAt: { $gt: new Date() }
            });
            emergencyLogs.forEach(log => dhids.push(log.patientDHID));

            const uniqueDhids = [...new Set(dhids)];

            const records = await MedicalRecord.find({
                patientDHID: { $in: uniqueDhids },
                recordType: 'lab_report'
            }).sort({ createdAt: -1 });

            res.json({ success: true, data: records });
        } catch (err) { next(err); }
    },

    getAppointments: async (req, res, next) => {
        try {
            const apts = await Appointment.find({ doctorId: req.user._id }).sort({ appointmentDate: 1 });
            res.json({ success: true, data: apts });
        } catch (err) { next(err); }
    },

    updateAppointmentStatus: async (req, res, next) => {
        try {
            const { status } = req.body;
            const apt = await Appointment.findOneAndUpdate(
                { _id: req.params.id, doctorId: req.user._id },
                { status },
                { new: true }
            );
            res.json({ success: true, data: apt });
        } catch (err) { next(err); }
    },

    setAvailability: async (req, res, next) => {
        try {
            const { availability } = req.body; // array of objects
            const doc = await Doctor.findOneAndUpdate({ userId: req.user._id }, { availability }, { new: true });
            res.json({ success: true, data: doc.availability });
        } catch (err) { next(err); }
    },

    requestAppointment: async (req, res, next) => {
        try {
            const { patientDHID, appointmentDate, appointmentTime, reason } = req.body;
            
            const apt = await Appointment.create({
                patientDHID,
                doctorId: req.user._id,
                appointmentDate,
                appointmentTime,
                reason,
                status: 'pending',
                type: 'requested'
            });

            const pat = await Patient.findOne({ dhid: patientDHID });
            await notificationService.createNotification(pat.userId, 'appointment_request', `Dr. ${req.user.name} requested an appointment for ${appointmentDate} at ${appointmentTime}.`, apt._id);

            res.status(201).json({ success: true, message: 'Appointment request sent to patient', data: apt });
        } catch (err) { next(err); }
    },

    getAvailability: async (req, res, next) => {
        try {
            const doc = await Doctor.findOne({ userId: req.user._id });
            res.json({ success: true, data: doc.availability });
        } catch (err) { next(err); }
    },

    requestEmergencyAccess: async (req, res, next) => {
        try {
            const { patientDHID, reason, hospitalName } = req.body;

            const log = await EmergencyAccessLog.create({
                doctorWallet: req.user.walletAddress,
                doctorId: req.user._id,
                patientDHID,
                reason,
                hospitalName,
                status: 'pending_approval'
            });

            // Notification sent to admins for approval
            const admins = await require('../models/User').find({ role: 'admin' });
            const notifications = admins.map(a => ({
                userId: a._id,
                type: 'emergency_access_alert',
                message: `Dr. ${req.user.name} requested emergency access for ${patientDHID}.`,
                referenceId: log._id
            }));
            await Notification.insertMany(notifications);

            // Implement the 5-minute timeout logic asynchronously
            setTimeout(async () => {
                const currentLog = await EmergencyAccessLog.findById(log._id);
                if (currentLog && currentLog.status === 'pending_approval') {
                    // Auto-grant via timeout
                    currentLog.status = 'granted';
                    currentLog.approvalMode = 'timeout';
                    currentLog.accessGrantedAt = new Date();

                    const expires = new Date();
                    expires.setHours(expires.getHours() + 6);
                    currentLog.accessExpiresAt = expires;

                    await currentLog.save();

                    // Notify patient
                    const pat = await Patient.findOne({ dhid: patientDHID });
                    await notificationService.notifyEmergencyAccess(pat.userId, req.user.name, hospitalName, log._id);

                    // Blockchain 
                    await blockchainService.logEmergencyAccess(req.user.walletAddress, pat.walletAddress || '0x0000', reason, 'timeout');
                }
            }, 5 * 60 * 1000); // 5 minutes

            res.status(201).json({ success: true, message: 'Emergency access requested. Waiting for approval...', data: log });
        } catch (err) { next(err); }
    },

    getEmergencyAccessLogs: async (req, res, next) => {
        try {
            const logs = await EmergencyAccessLog.find({ doctorId: req.user._id }).sort({ createdAt: -1 });
            res.json({ success: true, data: logs });
        } catch (err) { next(err); }
    }
};

module.exports = doctorController;
