const crypto = require('crypto');

// Master key from env (must be 32 bytes/characters for AES-256)
const getMasterKey = () => {
    const key = process.env.ENCRYPTION_MASTER_KEY;
    if (!key || key.length !== 32) {
        throw new Error('Invalid ENCRYPTION_MASTER_KEY. Must be 32 characters.');
    }
    return Buffer.from(key, 'utf8');
};

const encryptionService = {
    /**
     * Encrypts a file buffer with a freshly generated per-record AES key.
     * Returns the encrypted file buffer, and the AES key encrypted with the master key.
     */
    encryptFile: (fileBuffer) => {
        // Generate a random 32-byte key for this specific file
        const fileKey = crypto.randomBytes(32);
        const iv = crypto.randomBytes(16);

        // Encrypt the file
        const cipher = crypto.createCipheriv('aes-256-gcm', fileKey, iv);
        const encryptedFile = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
        const authTag = cipher.getAuthTag();

        // Combine IV, AuthTag, and Encrypted Data for IPFS storage
        // Format: IV (16 bytes) | AuthTag (16 bytes) | EncryptedData
        const finalEncryptedFileBuffer = Buffer.concat([iv, authTag, encryptedFile]);

        // Now, encrypt the fileKey using the backend master key so we can store it safely in MongoDB
        const masterIv = crypto.randomBytes(16);
        const masterCipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), masterIv);
        const encryptedKeyBuffer = Buffer.concat([masterCipher.update(fileKey), masterCipher.final()]);
        const masterAuthTag = masterCipher.getAuthTag();

        // Store as hex string: IV.AuthTag.EncryptedKey
        const encryptedKeyString = `${masterIv.toString('hex')}.${masterAuthTag.toString('hex')}.${encryptedKeyBuffer.toString('hex')}`;

        return {
            encryptedFileBuffer: finalEncryptedFileBuffer,
            encryptedKey: encryptedKeyString,
        };
    },

    /**
     * Decrypts the per-record AES key using the master key.
     */
    decryptRecordKey: (encryptedKeyString) => {
        const [ivHex, authTagHex, encryptedKeyHex] = encryptedKeyString.split('.');

        const masterIv = Buffer.from(ivHex, 'hex');
        const masterAuthTag = Buffer.from(authTagHex, 'hex');
        const encryptedKeyBuffer = Buffer.from(encryptedKeyHex, 'hex');

        const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterKey(), masterIv);
        decipher.setAuthTag(masterAuthTag);

        const decryptedFileKey = Buffer.concat([decipher.update(encryptedKeyBuffer), decipher.final()]);
        return decryptedFileKey;
    },

    /**
     * Decrypts a file buffer downloaded from IPFS using the decrypted file key.
     */
    decryptFile: (encryptedFileBuffer, decryptedFileKey) => {
        const iv = encryptedFileBuffer.subarray(0, 16);
        const authTag = encryptedFileBuffer.subarray(16, 32);
        const encryptedData = encryptedFileBuffer.subarray(32);

        const decipher = crypto.createDecipheriv('aes-256-gcm', decryptedFileKey, iv);
        decipher.setAuthTag(authTag);

        const decryptedFileBuffer = Buffer.concat([decipher.update(encryptedData), decipher.final()]);
        return decryptedFileBuffer;
    },

    /**
     * Optional: Re-encrypt the record key for a requester (Doctor/Insurance)
     * if they provide their own public key. 
     * For now, storing it with an accessRequest reference is enough for Server-side decryption.
     */
    encryptKeyForRequester: (decryptedFileKey, requesterPublicKey) => {
        // Stub for asymmetric encryption if doctors use their own public/private keys
        // Currently we handle encryption purely server-side via Master Key
        return decryptedFileKey.toString('hex');
    }
};

module.exports = encryptionService;
