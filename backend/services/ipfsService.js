const { PinataSDK } = require("pinata");

const pinata = new PinataSDK({
    pinataJwt: process.env.PINATA_JWT,
    pinataGateway: process.env.PINATA_GATEWAY,
});

const ipfsService = {
    /**
     * Uploads an encrypted file buffer to IPFS via Pinata.
     * Returns the uploaded CID.
     */
    uploadEncryptedFile: async (encryptedBuffer, fileName = 'medical_record.enc') => {
        try {
            // Pinata SDK expects a File object. Since we are in Node.js with buffers,
            // we construct a File-like object using Blob/File polyfill provided by Pinata, 
            // or we can upload via buffer approach if standard.
            // The new PinataSDK v2 prefers the `upload.file(new File(...))` approach.
            // Let's create a Blob from the buffer
            const blob = new Blob([encryptedBuffer]);
            const file = new File([blob], fileName, { type: "application/octet-stream" });

            const upload = await pinata.upload.file(file);

            return upload.cid;
        } catch (error) {
            console.error('IPFS Upload Error:', error);
            throw new Error('Failed to upload file to IPFS');
        }
    },

    /**
     * Downloads an encrypted file from IPFS IPFS via Pinata Gateway.
     * Return a Buffer.
     */
    downloadEncryptedFile: async (cid) => {
        try {
            // Easiest way is to fetch from the gateway
            const url = `${process.env.PINATA_GATEWAY}/ipfs/${cid}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Failed to fetch from IPFS Gateway: ${response.statusText}`);
            }

            const arrayBuffer = await response.arrayBuffer();
            return Buffer.from(arrayBuffer);
        } catch (error) {
            console.error('IPFS Download Error:', error);
            throw new Error('Failed to download file from IPFS');
        }
    }
};

module.exports = ipfsService;
