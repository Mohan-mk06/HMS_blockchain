// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AccessControlContract
 * @dev Manages the logging of granted and revoked permissions, including expiries.
 */
contract AccessControlContract {
    address public admin;

    struct AccessDetail {
        string scope;
        uint256 grantedAt;
        uint256 expiresAt;   
        bool isActive;
    }

    // requesterWallet => patientWallet => AccessDetail
    mapping(address => mapping(address => AccessDetail)) public accessLogs;

    event AccessGranted(address indexed requester, address indexed patient, string scope, uint256 expiresAt);
    event AccessRevoked(address indexed requester, address indexed patient);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin (relayer) can log access");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // Called by relayer when Patient approves access request on backend
    function grantAccess(address requesterWallet, address patientWallet, string memory scope, uint256 expiresAt) public onlyAdmin {
        accessLogs[requesterWallet][patientWallet] = AccessDetail({
            scope: scope,
            grantedAt: block.timestamp,
            expiresAt: expiresAt,
            isActive: true
        });

        emit AccessGranted(requesterWallet, patientWallet, scope, expiresAt);
    }

    // Called by relayer when Patient revokes access
    function revokeAccess(address requesterWallet, address patientWallet) public onlyAdmin {
        require(accessLogs[requesterWallet][patientWallet].isActive, "No active access found");
        
        accessLogs[requesterWallet][patientWallet].isActive = false;

        emit AccessRevoked(requesterWallet, patientWallet);
    }

    // Checks on-chain if access is active and not expired
    function hasAccess(address requesterWallet, address patientWallet) public view returns (bool) {
        AccessDetail memory detail = accessLogs[requesterWallet][patientWallet];
        if (!detail.isActive) return false;
        
        // Expiry check
        if (detail.expiresAt > 0 && block.timestamp > detail.expiresAt) {
            return false;
        }

        return true;
    }
}
