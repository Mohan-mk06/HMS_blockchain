// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title MedicalRecordContract
 * @dev Stores an immutable hash of medical records after they are uploaded to IPFS
 */
contract MedicalRecordContract {
    address public admin;

    struct Record {
        string patientDHID;
        address uploader;
        bytes32 fileHash;
        uint256 timestamp;
    }

    // mapping from recordId to Record details
    mapping(string => Record) public records;

    event RecordUploaded(string recordId, string patientDHID, address indexed uploader, bytes32 fileHash);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin (relayer) can log records");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function uploadRecord(string memory recordId, string memory patientDHID, address uploaderWallet, bytes32 fileHash) public onlyAdmin {
        require(records[recordId].timestamp == 0, "Record already exists");

        records[recordId] = Record({
            patientDHID: patientDHID,
            uploader: uploaderWallet,
            fileHash: fileHash,
            timestamp: block.timestamp
        });

        emit RecordUploaded(recordId, patientDHID, uploaderWallet, fileHash);
    }

    function getRecord(string memory recordId) public view returns (string memory, address, bytes32, uint256) {
        Record memory rec = records[recordId];
        require(rec.timestamp != 0, "Record does not exist");
        return (rec.patientDHID, rec.uploader, rec.fileHash, rec.timestamp);
    }

    function verifyRecord(string memory recordId, bytes32 providedHash) public view returns (bool) {
        Record memory rec = records[recordId];
        require(rec.timestamp != 0, "Record does not exist");
        return rec.fileHash == providedHash;
    }
}
