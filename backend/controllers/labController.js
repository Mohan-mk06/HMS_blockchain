const LabOrder = require('../models/LabOrder');
const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');

const ipfsService = require('../services/ipfsService');
const encryptionService = require('../services/encryptionService');
const notificationService = require('../services/notificationService');
const blockchainService = require('../services/blockchainService');

const crypto = require('crypto');

const labController = {
    getIncomingOrders: async (req, res, next) => {
        try {
            const orders = await LabOrder.find({ labId: req.user._id })
                .populate('doctorId', 'name')
                .sort({ createdAt: -1 });
            res.json({ success: true, data: orders });
        } catch (err) { next(err); }
    },

    acceptOrder: async (req, res, next) => {
        try {
            const order = await LabOrder.findOneAndUpdate(
                { _id: req.params.id, labId: req.user._id },
                { status: 'accepted' },
                { new: true }
            );

            const pat = await Patient.findOne({ dhid: order.patientDHID });
            await notificationService.createNotification(pat.userId, 'lab_order', `${req.user.name} accepted your ${order.testName} order.`, order._id);

            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    rejectOrder: async (req, res, next) => {
        try {
            const order = await LabOrder.findOneAndUpdate(
                { _id: req.params.id, labId: req.user._id },
                { status: 'rejected' },
                { new: true }
            );

            const pat = await Patient.findOne({ dhid: order.patientDHID });
            await notificationService.createNotification(pat.userId, 'lab_order', `${req.user.name} rejected your ${order.testName} order. Please choose another lab.`, order._id);

            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    scheduleAppointment: async (req, res, next) => {
        try {
            const { appointmentDate, appointmentTime } = req.body;
            const order = await LabOrder.findOneAndUpdate(
                { _id: req.params.id, labId: req.user._id },
                { appointmentDate, appointmentTime, status: 'scheduled' },
                { new: true }
            );
            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    processOrder: async (req, res, next) => {
        try {
            const order = await LabOrder.findOneAndUpdate(
                { _id: req.params.id, labId: req.user._id },
                { status: 'processing' },
                { new: true }
            );
            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    uploadReport: async (req, res, next) => {
        try {
            if (!req.file) return res.status(400).json({ success: false, message: 'File is required' });

            const order = await LabOrder.findOne({ _id: req.params.id, labId: req.user._id });
            if (!order) return res.status(404).json({ success: false, message: 'Lab order not found' });

            // 1. Encrypt file using AES-256
            const { encryptedFileBuffer, encryptedKey } = encryptionService.encryptFile(req.file.buffer);

            // 2. Upload to IPFS Pinata
            const cid = await ipfsService.uploadEncryptedFile(encryptedFileBuffer, req.file.originalname);

            // 3. Hash the original file
            const fileHash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
            const fileHashBytes32 = "0x" + fileHash;

            // 4. Save to DB
            const record = await MedicalRecord.create({
                patientDHID: order.patientDHID,
                recordType: 'lab_report',
                description: `Lab Report for ${order.testName}`,
                fileCID: cid,
                encryptedKey: encryptedKey,
                fileHash: fileHashBytes32,
                uploaderWallet: req.user.walletAddress,
                uploadedByModel: 'Lab',
                uploadedById: req.user._id,
                referenceId: order._id
            });

            // Update order status
            order.status = 'completed';
            order.reportRecordId = record._id;
            await order.save();

            // Notifications
            const pat = await Patient.findOne({ dhid: order.patientDHID });
            await notificationService.notifyLabReportUploaded(pat.userId, order.doctorId, req.user.name, order.testName, record._id);

            // Blockchain Logger
            await blockchainService.uploadRecord(record.recordId, order.patientDHID, req.user.walletAddress, fileHashBytes32);

            // 6. Audit Log (Requirement 14)
            await AuditLog.create({
                userId: req.user._id,
                action: 'lab_report_uploaded',
                details: { patientDHID: order.patientDHID, orderId: order._id, recordId: record._id }
            });

            res.status(201).json({ success: true, data: record });
        } catch (err) { next(err); }
    },

    getCompletedReports: async (req, res, next) => {
        try {
            const records = await MedicalRecord.find({ uploadedById: req.user._id, recordType: 'lab_report' }).sort({ createdAt: -1 });
            res.json({ success: true, data: records });
        } catch (err) { next(err); }
    }
};

module.exports = labController;
