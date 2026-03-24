// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title IdentityContract
 * @dev Manages the roles and DHID bindings for different healthcare stakeholders.
 */
contract IdentityContract {
    address public admin;

    mapping(address => string) public patientDHIDs;
    mapping(address => string) public roleNames;
    mapping(address => string) public names; // e.g. Doctor name, Lab name

    event PatientRegistered(address indexed wallet, string dhid);
    event DoctorApproved(address indexed wallet, string name);
    event LabApproved(address indexed wallet, string name);
    event InsuranceApproved(address indexed wallet, string name);
    event GovernmentRegistered(address indexed wallet, string deptName);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // Role assignment (we assume the backend relayer acts as admin to register these automatically upon DB approval)
    
    function registerPatient(address wallet, string memory dhid) public onlyAdmin {
        require(bytes(roleNames[wallet]).length == 0, "Wallet already has a role");
        roleNames[wallet] = "patient";
        patientDHIDs[wallet] = dhid;
        emit PatientRegistered(wallet, dhid);
    }

    function registerDoctor(address wallet, string memory name) public onlyAdmin {
        require(bytes(roleNames[wallet]).length == 0, "Wallet already has a role");
        roleNames[wallet] = "doctor";
        names[wallet] = name;
        emit DoctorApproved(wallet, name);
    }

    function registerLab(address wallet, string memory name) public onlyAdmin {
        require(bytes(roleNames[wallet]).length == 0, "Wallet already has a role");
        roleNames[wallet] = "lab";
        names[wallet] = name;
        emit LabApproved(wallet, name);
    }

    function registerInsurance(address wallet, string memory name) public onlyAdmin {
        require(bytes(roleNames[wallet]).length == 0, "Wallet already has a role");
        roleNames[wallet] = "insurance";
        names[wallet] = name;
        emit InsuranceApproved(wallet, name);
    }

    function registerGovernment(address wallet, string memory deptName) public onlyAdmin {
        require(bytes(roleNames[wallet]).length == 0, "Wallet already has a role");
        roleNames[wallet] = "government";
        names[wallet] = deptName;
        emit GovernmentRegistered(wallet, deptName);
    }

    function getRole(address wallet) public view returns (string memory) {
        return roleNames[wallet];
    }
}
