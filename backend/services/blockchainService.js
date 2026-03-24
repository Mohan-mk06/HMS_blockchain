const { getContracts } = require('../config/contracts');
const { ethers } = require('ethers');

const logError = (action, error) => {
    console.error(`[Blockchain] Error during ${action}:`, error.message);
    // Optional: We can choose to throw or just log for fault-tolerance in development
    // throw error; 
};

// Returns boolean indicating if contracts exist
const canCallBlockchain = () => {
    const { identityContract } = getContracts();
    return !!identityContract;
}

const blockchainService = {
    // Identity Contract
    registerPatient: async (wallet, dhid) => {
        try {
            if (!canCallBlockchain()) return;
            const { identityContract } = getContracts();
            // Ensure wallet string parses correctly as address if provided
            if (wallet && ethers.isAddress(wallet)) {
                await identityContract.registerPatient(wallet, dhid);
            }
        } catch (e) { logError('registerPatient', e); }
    },

    registerDoctor: async (wallet, name) => {
        try {
            if (!canCallBlockchain()) return;
            const { identityContract } = getContracts();
            if (wallet && ethers.isAddress(wallet)) {
                await identityContract.registerDoctor(wallet, name);
            }
        } catch (e) { logError('registerDoctor', e); }
    },

    registerLab: async (wallet, name) => {
        try {
            if (!canCallBlockchain()) return;
            const { identityContract } = getContracts();
            if (wallet && ethers.isAddress(wallet)) {
                await identityContract.registerLab(wallet, name);
            }
        } catch (e) { logError('registerLab', e); }
    },

    registerInsurance: async (wallet, name) => {
        try {
            if (!canCallBlockchain()) return;
            const { identityContract } = getContracts();
            if (wallet && ethers.isAddress(wallet)) {
                await identityContract.registerInsurance(wallet, name);
            }
        } catch (e) { logError('registerInsurance', e); }
    },

    registerGovernment: async (wallet, dept) => {
        try {
            if (!canCallBlockchain()) return;
            const { identityContract } = getContracts();
            if (wallet && ethers.isAddress(wallet)) {
                await identityContract.registerGovernment(wallet, dept);
            }
        } catch (e) { logError('registerGovernment', e); }
    },

    // Record Contract
    uploadRecord: async (recordId, patientDHID, uploaderWallet, fileHashHex) => {
        try {
            if (!canCallBlockchain()) return;
            const { recordContract } = getContracts();

            // Assume fileHashHex is standard bytes32 string (0x123...abc)
            // The uploader Wallet acts as the signing identity on the blockchain
            // However the transaction is signed by the Relayer. 
            if (uploaderWallet && ethers.isAddress(uploaderWallet)) {
                await recordContract.uploadRecord(recordId, patientDHID, uploaderWallet, fileHashHex);
            }
        } catch (e) { logError('uploadRecord', e); }
    },

    // Access Contract
    grantAccess: async (requesterWallet, patientWallet, scope, expiresAtUnix) => {
        try {
            if (!canCallBlockchain()) return;
            const { accessContract } = getContracts();
            if (requesterWallet && patientWallet && ethers.isAddress(requesterWallet) && ethers.isAddress(patientWallet)) {
                await accessContract.grantAccess(requesterWallet, patientWallet, scope, expiresAtUnix);
            }
        } catch (e) { logError('grantAccess', e); }
    },

    revokeAccess: async (requesterWallet, patientWallet) => {
        try {
            if (!canCallBlockchain()) return;
            const { accessContract } = getContracts();
            if (requesterWallet && patientWallet && ethers.isAddress(requesterWallet) && ethers.isAddress(patientWallet)) {
                await accessContract.revokeAccess(requesterWallet, patientWallet);
            }
        } catch (e) { logError('revokeAccess', e); }
    },

    // Emergency Access Contract
    logEmergencyAccess: async (doctorWallet, patientWallet, reason, approvalMode) => {
        try {
            if (!canCallBlockchain()) return;
            const { emergencyContract } = getContracts();
            if (doctorWallet && patientWallet && ethers.isAddress(doctorWallet) && ethers.isAddress(patientWallet)) {
                const timestamp = Math.floor(Date.now() / 1000);
                await emergencyContract.logEmergencyAccess(doctorWallet, patientWallet, reason, approvalMode, timestamp);
            }
        } catch (e) { logError('logEmergencyAccess', e); }
    },

    // Claim Audit Contract
    logClaimDecision: async (claimId, insurerWallet, patientWallet, status) => {
        try {
            if (!canCallBlockchain()) return;
            const { claimContract } = getContracts();
            if (insurerWallet && patientWallet && ethers.isAddress(insurerWallet) && ethers.isAddress(patientWallet)) {
                await claimContract.logClaimDecision(claimId, insurerWallet, patientWallet, status);
            }
        } catch (e) { logError('logClaimDecision', e); }
    },

    logMedicineDistribution: async (patientWallet, govWallet, medicineName, quantity) => {
        try {
            if (!canCallBlockchain()) return;
            const { claimContract } = getContracts();
            if (govWallet && patientWallet && ethers.isAddress(govWallet) && ethers.isAddress(patientWallet)) {
                await claimContract.logMedicineDistribution(patientWallet, govWallet, medicineName, quantity);
            }
        } catch (e) { logError('logMedicineDistribution', e); }
    }
};

module.exports = blockchainService;
