const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Lab = require('../models/Lab');
const Insurance = require('../models/Insurance');
const Government = require('../models/Government');
const AuditLog = require('../models/AuditLog');
const { generateDHID } = require('../services/dhidService');
const walletService = require('../services/walletService');
const blockchainService = require('../services/blockchainService');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};

const authController = {
    /**
     * Register a new user
     * POST /api/auth/register
     */
    register: async (req, res, next) => {
        try {
            const { email, password, role, name, ...rest } = req.body;

            if (!email || !password || !role || !name) {
                return res.status(400).json({ success: false, message: 'Email, password, role, and name are required' });
            }

            // Check user exists
            const userExists = await User.findOne({ email });
            if (userExists) {
                return res.status(409).json({ success: false, message: 'Email already registered' });
            }

            // Determine approval status
            const requiresApproval = ['doctor', 'lab', 'insurance'].includes(role);
            const approvalStatus = requiresApproval ? 'pending_approval' : 'not_required';

            const user = await User.create({
                name,
                email,
                passwordHash: password,
                role,
                approvalStatus
            });

            // Role specific profile creation
            let profile;
            let dhid;

            if (role === 'patient') {
                dhid = generateDHID();
                profile = await Patient.create({
                    userId: user._id,
                    dhid,
                    name,
                    ...rest
                });

                // As per the specification, if patient connects wallet later, we handle it there.
                // If they don't have one, UI can trigger custodial generation, or we can do it automatically here if flagged.
                if (req.body.createCustodialWallet) {
                    const address = await walletService.generateCustodialWallet(user._id, dhid);
                    user.walletAddress = address;
                    await user.save();

                    profile.walletAddress = address;
                    profile.hasCustodialWallet = true;
                    await profile.save();

                    // Background: Blockchain
                    blockchainService.registerPatient(address, dhid);
                }
            } else if (role === 'doctor') {
                profile = await Doctor.create({
                    userId: user._id,
                    name,
                    email,
                    ...rest
                });
            } else if (role === 'lab') {
                profile = await Lab.create({
                    userId: user._id,
                    labName: name,
                    email,
                    ...rest
                });
            } else if (role === 'insurance') {
                profile = await Insurance.create({
                    userId: user._id,
                    companyName: name,
                    email,
                    ...rest
                });
            }

            // Admin + Govt are created internally typically, but keeping it open if needed

            // Log
            await AuditLog.create({
                userId: user._id,
                action: 'user_registered',
                details: { role, email }
            });

            res.status(201).json({
                success: true,
                message: 'Registration successful',
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    approvalStatus: user.approvalStatus,
                    token: generateToken(user._id),
                    dhid: dhid || undefined
                }
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Login user
     * POST /api/auth/login
     */
    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ success: false, message: 'Email and password required' });
            }

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }

            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                return res.status(401).json({ success: false, message: 'Invalid credentials' });
            }

            if (user.status !== 'active') {
                return res.status(403).json({ success: false, message: `Account is ${user.status}` });
            }

            // Log
            await AuditLog.create({
                userId: user._id,
                action: 'user_login',
            });

            // Provide DHID if patient
            let dhid;
            if (user.role === 'patient') {
                const pat = await Patient.findOne({ userId: user._id });
                if (pat) dhid = pat.dhid;
            }

            res.json({
                success: true,
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    walletAddress: user.walletAddress,
                    approvalStatus: user.approvalStatus,
                    token: generateToken(user._id),
                    dhid
                }
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Connect Wallet
     * POST /api/auth/connect-wallet
     * Associates a MetaMask wallet with the logged in user
     */
    connectWallet: async (req, res, next) => {
        try {
            const { walletAddress } = req.body;
            const user = req.user; // from protect middleware

            if (!walletAddress) {
                return res.status(400).json({ success: false, message: 'Wallet address required' });
            }

            // Update User
            user.walletAddress = walletAddress.toLowerCase();
            await user.save();

            // Update specific profile
            let dhid;
            if (user.role === 'patient') {
                const pat = await Patient.findOneAndUpdate({ userId: user._id }, { walletAddress: user.walletAddress }, { new: true });
                dhid = pat.dhid;

                // Register on Blockchain asynchronously
                blockchainService.registerPatient(user.walletAddress, dhid);
            } else if (user.role === 'doctor') {
                await Doctor.findOneAndUpdate({ userId: user._id }, { walletAddress: user.walletAddress });
                // Doctor is registered on blockchain when *Admin Approves* them, or here if already approved
                if (user.approvalStatus === 'approved') blockchainService.registerDoctor(user.walletAddress, user.name);
            } else if (user.role === 'lab') {
                await Lab.findOneAndUpdate({ userId: user._id }, { walletAddress: user.walletAddress });
                if (user.approvalStatus === 'approved') blockchainService.registerLab(user.walletAddress, user.name);
            } else if (user.role === 'insurance') {
                await Insurance.findOneAndUpdate({ userId: user._id }, { walletAddress: user.walletAddress });
                if (user.approvalStatus === 'approved') blockchainService.registerInsurance(user.walletAddress, user.name);
            }

            await AuditLog.create({
                userId: user._id,
                action: 'wallet_connected',
                details: { walletAddress: user.walletAddress }
            });

            res.json({
                success: true,
                message: 'Wallet connected successfully',
                data: { walletAddress: user.walletAddress }
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = authController;
