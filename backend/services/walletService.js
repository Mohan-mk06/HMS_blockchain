const { ethers } = require('ethers');
const crypto = require('crypto');
const PatientWallet = require('../models/PatientWallet');

// Reuse master key from encryption service approach
const getMasterKey = () => {
    const key = process.env.ENCRYPTION_MASTER_KEY;
    if (!key || key.length !== 32) {
        throw new Error('Invalid ENCRYPTION_MASTER_KEY. Must be 32 characters.');
    }
    return Buffer.from(key, 'utf8');
};

const walletService = {
    /**
     * Generates a new Ethereum wallet for a patient who does not have MetaMask.
     * Encrypts the private key using AES-256-GCM and stores it in the database.
     */
    generateCustodialWallet: async (userId, patientDHID) => {
        // 1. Generate new Ethereum wallet
        const newWallet = ethers.Wallet.createRandom();

        // 2. Encrypt private key for DB storage
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), iv);

        // Convert PK string to buffer for encryption
        const pkBuffer = Buffer.from(newWallet.privateKey, 'utf8');
        const encryptedPk = Buffer.concat([cipher.update(pkBuffer), cipher.final()]);
        const authTag = cipher.getAuthTag();

        const encryptedKeyString = `${iv.toString('hex')}.${authTag.toString('hex')}.${encryptedPk.toString('hex')}`;

        // 3. Store in DB
        const patientWallet = new PatientWallet({
            userId,
            patientDHID,
            walletAddress: newWallet.address,
            encryptedPrivateKey: encryptedKeyString,
            isCustodial: true
        });

        await patientWallet.save();

        return newWallet.address; // Return public address
    },

    /**
     * Decrypts a custodial wallet private key to use for emergency internal signing if ever needed
     * (Typically, the relayer signs transactions, but patient wallet signature might be needed for specific EIP712 flows)
     */
    getDecryptedPrivateKey: async (patientDHID) => {
        const pw = await PatientWallet.findOne({ patientDHID, isCustodial: true });
        if (!pw) throw new Error('Custodial wallet not found for patient');

        const [ivHex, authTagHex, encryptedPkHex] = pw.encryptedPrivateKey.split('.');

        const iv = Buffer.from(ivHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');
        const encryptedPk = Buffer.from(encryptedPkHex, 'hex');

        const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterKey(), iv);
        decipher.setAuthTag(authTag);

        const decryptedPkBuffer = Buffer.concat([decipher.update(encryptedPk), decipher.final()]);
        return decryptedPkBuffer.toString('utf8');
    }
};

module.exports = walletService;
