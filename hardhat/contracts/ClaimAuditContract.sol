// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ClaimAuditContract
 * @dev Logs insurance claim decisions and medicine distribution confirmations.
 */
contract ClaimAuditContract {
    address public admin;

    event ClaimDecisionLogged(string claimId, address indexed insurer, address indexed patient, string status);
    event MedicineDistributionLogged(address indexed patient, address indexed govtDept, string medicineName, uint256 quantity);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin (relayer) can log these audits");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // Called by relayer when Insurance company approves or rejects a claim
    function logClaimDecision(string memory claimId, address insurerWallet, address patientWallet, string memory status) public onlyAdmin {
        emit ClaimDecisionLogged(claimId, insurerWallet, patientWallet, status);
    }

    // Called by relayer when Government distributes medicine at a camp and Patient confirms receipt
    function logMedicineDistribution(address patientWallet, address govtWallet, string memory medicineName, uint256 quantity) public onlyAdmin {
        emit MedicineDistributionLogged(patientWallet, govtWallet, medicineName, quantity);
    }
}
