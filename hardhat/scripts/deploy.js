const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const Identity = await hre.ethers.getContractFactory("IdentityContract");
  const identity = await Identity.deploy();
  await identity.deployed();

  const Records = await hre.ethers.getContractFactory("MedicalRecordContract");
  const records = await Records.deploy();
  await records.deployed();

  const Access = await hre.ethers.getContractFactory("AccessControlContract");
  const access = await Access.deploy();
  await access.deployed();

  const Emergency = await hre.ethers.getContractFactory("EmergencyAccessContract");
  const emergency = await Emergency.deploy();
  await emergency.deployed();

  const Claim = await hre.ethers.getContractFactory("ClaimAuditContract");
  const claim = await Claim.deploy();
  await claim.deployed();

  console.log("IdentityContract:", identity.address);
  console.log("MedicalRecordContract:", records.address);
  console.log("AccessControlContract:", access.address);
  console.log("EmergencyAccessContract:", emergency.address);
  console.log("ClaimAuditContract:", claim.address);

  // Update backend .env automatically
  const envPath = path.join(__dirname, "../../backend/.env");
  let env = fs.readFileSync(envPath, "utf8");

  env = env.replace(/CONTRACT_IDENTITY=.*/g, `CONTRACT_IDENTITY=${identity.address}`);
  env = env.replace(/CONTRACT_RECORDS=.*/g, `CONTRACT_RECORDS=${records.address}`);
  env = env.replace(/CONTRACT_ACCESS=.*/g, `CONTRACT_ACCESS=${access.address}`);
  env = env.replace(/CONTRACT_EMERGENCY=.*/g, `CONTRACT_EMERGENCY=${emergency.address}`);
  env = env.replace(/CONTRACT_CLAIMS=.*/g, `CONTRACT_CLAIMS=${claim.address}`);

  fs.writeFileSync(envPath, env);

  console.log("✅ backend/.env updated with new contract addresses");

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});