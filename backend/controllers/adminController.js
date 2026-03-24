const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Lab = require('../models/Lab');
const Insurance = require('../models/Insurance');
const Government = require('../models/Government');
const AuditLog = require('../models/AuditLog');
const EmergencyAccessLog = require('../models/EmergencyAccessLog');
const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');

const blockchainService = require('../services/blockchainService');
const notificationService = require('../services/notificationService');

const bcrypt = require('bcryptjs');

const adminController = {
    getPendingDoctors: async (req, res, next) => {
        try {
            const docs = await Doctor.find({ approvalStatus: 'pending_approval' }).populate('userId', 'email status');
            res.json({ success: true, data: docs });
        } catch (err) { next(err); }
    },

    approveDoctor: async (req, res, next) => {
        try {
            const doc = await Doctor.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'approved' }, { new: true });
            await User.findByIdAndUpdate(doc.userId, { approvalStatus: 'approved' });

            // Blockchain Registration
            const user = await User.findById(doc.userId);
            if (user.walletAddress) {
                await blockchainService.registerDoctor(user.walletAddress, doc.name);
            }

            await AuditLog.create({ userId: req.user._id, action: 'doctor_approved', details: { doctorId: doc._id } });
            res.json({ success: true, message: 'Doctor approved', data: doc });
        } catch (err) { next(err); }
    },

    rejectDoctor: async (req, res, next) => {
        try {
            const doc = await Doctor.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'rejected' }, { new: true });
            await User.findByIdAndUpdate(doc.userId, { approvalStatus: 'rejected' });
            res.json({ success: true, message: 'Doctor rejected', data: doc });
        } catch (err) { next(err); }
    },

    getPendingLabs: async (req, res, next) => {
        try {
            const labs = await Lab.find({ approvalStatus: 'pending_approval' }).populate('userId', 'email status');
            res.json({ success: true, data: labs });
        } catch (err) { next(err); }
    },

    approveLab: async (req, res, next) => {
        try {
            const lab = await Lab.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'approved' }, { new: true });
            await User.findByIdAndUpdate(lab.userId, { approvalStatus: 'approved' });

            const user = await User.findById(lab.userId);
            if (user.walletAddress) await blockchainService.registerLab(user.walletAddress, lab.name);

            await AuditLog.create({ userId: req.user._id, action: 'lab_approved', details: { labId: lab._id } });
            res.json({ success: true, message: 'Lab approved', data: lab });
        } catch (err) { next(err); }
    },

    rejectLab: async (req, res, next) => {
        try {
            const lab = await Lab.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'rejected' }, { new: true });
            await User.findByIdAndUpdate(lab.userId, { approvalStatus: 'rejected' });
            res.json({ success: true, message: 'Lab rejected', data: lab });
        } catch (err) { next(err); }
    },

    getPendingInsurance: async (req, res, next) => {
        try {
            const ins = await Insurance.find({ approvalStatus: 'pending_approval' }).populate('userId', 'email status');
            res.json({ success: true, data: ins });
        } catch (err) { next(err); }
    },

    approveInsurance: async (req, res, next) => {
        try {
            const ins = await Insurance.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'approved' }, { new: true });
            await User.findByIdAndUpdate(ins.userId, { approvalStatus: 'approved' });

            const user = await User.findById(ins.userId);
            if (user.walletAddress) await blockchainService.registerInsurance(user.walletAddress, ins.companyName);

            await AuditLog.create({ userId: req.user._id, action: 'insurance_approved', details: { insId: ins._id } });
            res.json({ success: true, message: 'Insurance approved', data: ins });
        } catch (err) { next(err); }
    },

    rejectInsurance: async (req, res, next) => {
        try {
            const ins = await Insurance.findOneAndUpdate({ _id: req.params.id }, { approvalStatus: 'rejected' }, { new: true });
            await User.findByIdAndUpdate(ins.userId, { approvalStatus: 'rejected' });
            res.json({ success: true, message: 'Insurance rejected', data: ins });
        } catch (err) { next(err); }
    },

    getAllUsers: async (req, res, next) => {
        try {
            const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
            res.json({ success: true, data: users });
        } catch (err) { next(err); }
    },

    updateUserStatus: async (req, res, next) => {
        try {
            const { status } = req.body; // 'active', 'suspended', 'deactivated'
            const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
            res.json({ success: true, data: user });
        } catch (err) { next(err); }
    },

    getAuditLogs: async (req, res, next) => {
        try {
            const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(100).populate('userId', 'name role email');
            res.json({ success: true, data: logs });
        } catch (err) { next(err); }
    },

    getSystemStatistics: async (req, res, next) => {
        try {
            const uCount = await User.countDocuments();
            const pCount = await Patient.countDocuments();
            const dCount = await Doctor.countDocuments();
            const rCount = await MedicalRecord.countDocuments();
            res.json({ success: true, data: { users: uCount, patients: pCount, doctors: dCount, records: rCount } });
        } catch (err) { next(err); }
    },

    approveEmergencyAccess: async (req, res, next) => {
        try {
            const log = await EmergencyAccessLog.findById(req.params.id);
            if (!log || log.status !== 'pending_approval') {
                return res.status(400).json({ success: false, message: 'Log not found or already processed' });
            }

            log.status = 'granted';
            log.approvalMode = 'manual';
            log.approvedBy = req.user._id;
            log.accessGrantedAt = new Date();

            const expires = new Date();
            expires.setHours(expires.getHours() + 6);
            log.accessExpiresAt = expires;

            await log.save();

            // Notify patient
            const pat = await Patient.findOne({ dhid: log.patientDHID });
            const docUser = await Doctor.findById(log.doctorId);
            await notificationService.notifyEmergencyAccess(pat.userId, docUser.name, log.hospitalName, log._id);

            // Blockchain 
            await blockchainService.logEmergencyAccess(log.doctorWallet, pat.walletAddress || '0x', log.reason, 'manual');

            res.json({ success: true, data: log });
        } catch (err) { next(err); }
    },

    createGovernmentAccount: async (req, res, next) => {
        try {
            const { departmentName, email, password, region } = req.body;
            const userExists = await User.findOne({ email });
            if (userExists) return res.status(409).json({ success: false, message: 'Email already exists' });

            const user = await User.create({
                name: departmentName,
                email,
                passwordHash: password, // hooks handle this
                role: 'government',
                approvalStatus: 'not_required'
            });

            const gov = await Government.create({
                userId: user._id,
                departmentName,
                email,
                region
            });

            res.status(201).json({ success: true, data: gov });
        } catch (err) { next(err); }
    }

};

module.exports = adminController;
