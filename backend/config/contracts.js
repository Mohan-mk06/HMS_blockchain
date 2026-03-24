const { ethers } = require('ethers');

// ABIs (will be filled after contract deployment)
const IdentityABI = require('./abis/IdentityContract.json');
const MedicalRecordABI = require('./abis/MedicalRecordContract.json');
const AccessControlABI = require('./abis/AccessControlContract.json');
const EmergencyAccessABI = require('./abis/EmergencyAccessContract.json');
const ClaimAuditABI = require('./abis/ClaimAuditContract.json');

let provider;
let relayerWallet;
let identityContract;
let recordContract;
let accessContract;
let emergencyContract;
let claimContract;

const initContracts = () => {
    try {
        provider = new ethers.JsonRpcProvider(process.env.PROVIDER_URL);
        const pk = process.env.RELAYER_PRIVATE_KEY;
        if (!pk || pk.includes('your_relayer_private_key_here')) {
            throw new Error('RELAYER_PRIVATE_KEY is missing or a placeholder in .env');
        }
        relayerWallet = new ethers.Wallet(pk, provider);

        identityContract = new ethers.Contract(
            process.env.CONTRACT_IDENTITY,
            IdentityABI,
            relayerWallet
        );
        recordContract = new ethers.Contract(
            process.env.CONTRACT_RECORDS,
            MedicalRecordABI,
            relayerWallet
        );
        accessContract = new ethers.Contract(
            process.env.CONTRACT_ACCESS,
            AccessControlABI,
            relayerWallet
        );
        emergencyContract = new ethers.Contract(
            process.env.CONTRACT_EMERGENCY,
            EmergencyAccessABI,
            relayerWallet
        );
        claimContract = new ethers.Contract(
            process.env.CONTRACT_CLAIMS,
            ClaimAuditABI,
            relayerWallet
        );

        console.log('✅ Blockchain contracts initialized');
    } catch (error) {
        console.warn('⚠️ Blockchain unavailable (contracts not deployed yet):', error.message);
    }
};

module.exports = {
    initContracts,
    getContracts: () => ({
        identityContract,
        recordContract,
        accessContract,
        emergencyContract,
        claimContract,
    }),
};
