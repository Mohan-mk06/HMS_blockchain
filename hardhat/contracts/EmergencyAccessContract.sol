// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EmergencyAccessContract
 * @dev Logs all emergency access events on the blockchain to ensure immutable audits.
 */
contract EmergencyAccessContract {
    address public admin;

    struct EmergencyEvent {
        address doctorWallet;
        address patientWallet;
        string reason;
        string approvalMode; // "manual" or "timeout"
        uint256 timestamp;
    }

    // patientWallet => array of EmergencyEvents
    mapping(address => EmergencyEvent[]) public patientEmergencyLogs;

    event EmergencyAccessLogged(address indexed doctor, address indexed patient, string reason, string approvalMode, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin (relayer) can log emergency events");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // Called by relayer once backend determines emergency access is granted (either manual co-approval or timeout)
    function logEmergencyAccess(address doctorWallet, address patientWallet, string memory reason, string memory approvalMode, uint256 timestamp) public onlyAdmin {
        
        patientEmergencyLogs[patientWallet].push(EmergencyEvent({
            doctorWallet: doctorWallet,
            patientWallet: patientWallet,
            reason: reason,
            approvalMode: approvalMode,
            timestamp: timestamp
        }));

        emit EmergencyAccessLogged(doctorWallet, patientWallet, reason, approvalMode, timestamp);
    }

    // Read function for external auditors
    function getEmergencyLogs(address patientWallet) public view returns (EmergencyEvent[] memory) {
        return patientEmergencyLogs[patientWallet];
    }
}
