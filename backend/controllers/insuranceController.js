const InsuranceClaim = require('../models/InsuranceClaim');
const AccessRequest = require('../models/AccessRequest');
const Patient = require('../models/Patient');
const MedicalRecord = require('../models/MedicalRecord');
const AuditLog = require('../models/AuditLog');

const notificationService = require('../services/notificationService');
const blockchainService = require('../services/blockchainService');

const insuranceController = {
    getClaims: async (req, res, next) => {
        try {
            const claims = await InsuranceClaim.find({ insuranceId: req.user._id })
                .populate('relatedRecordIds', 'recordType description')
                .sort({ createdAt: -1 });
            // Fetch associated patient data minimally
            const dhids = [...new Set(claims.map(c => c.patientDHID))];
            const patients = await Patient.find({ dhid: { $in: dhids } }).select('dhid name age gender');

            const enrichedClaims = claims.map(c => {
                const p = patients.find(pat => pat.dhid === c.patientDHID);
                return { ...c.toObject(), patientData: p };
            });

            res.json({ success: true, data: enrichedClaims });
        } catch (err) { next(err); }
    },

    requestAccess: async (req, res, next) => {
        try {
            const { patientDHID, claimId } = req.body;

            const reqDoc = await AccessRequest.create({
                requesterWallet: req.user.walletAddress,
                requesterRole: 'insurance',
                requesterId: req.user._id,
                patientDHID,
                recordScope: `claim_${claimId}`
            });

            // Tie access request to the claim
            await InsuranceClaim.findByIdAndUpdate(claimId, { accessRequestId: reqDoc._id });

            // Notify Patient
            const pat = await Patient.findOne({ dhid: patientDHID });
            await notificationService.createNotification(pat.userId, 'access_request', `${req.user.name} (Insurance) requested access to verify your claim.`, reqDoc._id);

            res.status(201).json({ success: true, message: 'Access request sent', data: reqDoc });
        } catch (err) { next(err); }
    },

    getClaimRecords: async (req, res, next) => {
        try {
            const claim = await InsuranceClaim.findById(req.params.id);
            if (!claim || claim.insuranceId.toString() !== req.user._id.toString()) {
                return res.status(404).json({ success: false, message: 'Claim not found' });
            }

            // Verify access logic
            if (!claim.accessRequestId) {
                return res.status(400).json({ success: false, message: 'No access request initiated for this claim' });
            }

            const access = await AccessRequest.findById(claim.accessRequestId);
            if (access.status !== 'approved' || access.expiresAt < new Date()) {
                return res.status(403).json({ success: false, message: 'Access not approved or has expired' });
            }

            // Return associated records
            const records = await MedicalRecord.find({ _id: { $in: claim.relatedRecordIds } });
            res.json({ success: true, data: records });
        } catch (err) { next(err); }
    },

    updateClaimDecision: async (req, res, next) => {
        try {
            const { status } = req.body; // 'approved' or 'rejected'
            const claim = await InsuranceClaim.findOneAndUpdate(
                { _id: req.params.id, insuranceId: req.user._id },
                {
                    status,
                    paymentStatus: status === 'approved' ? 'processing' : 'failed'
                },
                { new: true }
            );

            if (!claim) return res.status(404).json({ success: false, message: 'Claim not found' });

            // Notification
            const pat = await Patient.findOne({ dhid: claim.patientDHID });
            await notificationService.notifyClaimStatusUpdate(pat.userId, req.user.name, status, claim._id);

            // Blockchain Audit Log
            await blockchainService.logClaimDecision(claim.claimId, req.user.walletAddress, pat.walletAddress || '0x', status);

            // Simulate payment completion async if approved
            if (status === 'approved') {
                setTimeout(async () => {
                    claim.paymentStatus = 'completed';
                    claim.paymentDate = new Date();
                    claim.transactionReference = `TRX-${Date.now()}`;
                    await claim.save();
                }, 2 * 60 * 1000); // 2 minute simulation
            }

            res.json({ success: true, data: claim });
        } catch (err) { next(err); }
    },

    getAnalytics: async (req, res, next) => {
        try {
            // Basic aggregation for dashboard KPIs
            const total = await InsuranceClaim.countDocuments({ insuranceId: req.user._id });
            const approved = await InsuranceClaim.countDocuments({ insuranceId: req.user._id, status: 'approved' });
            const rejected = await InsuranceClaim.countDocuments({ insuranceId: req.user._id, status: 'rejected' });
            const pending = await InsuranceClaim.countDocuments({ insuranceId: req.user._id, status: 'pending' });

            res.json({ success: true, data: { total, approved, rejected, pending } });
        } catch (err) { next(err); }
    }
};

module.exports = insuranceController;
