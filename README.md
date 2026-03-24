<<<<<<< HEAD
# 🏥 Blockchain Healthcare System

A Patient-Centric Secure Medical Record Management System built with React, Node.js, MongoDB, Solidity, and Hardhat.

---

## 📁 Project Structure

```
Blockchain-new(project)/
├── backend/          # Node.js + Express API server
├── frontend/         # React + Vite frontend
├── contracts/        # Solidity smart contracts (.sol files)
├── hardhat/          # Hardhat config, deploy scripts
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

---

## ⚙️ Prerequisites

Make sure you have these installed on your machine before starting:

| Tool       | Version   | Download Link |
|------------|-----------|---------------|
| **Node.js** | v18+     | [nodejs.org](https://nodejs.org/) |
| **npm**     | v9+      | Comes with Node.js |
| **MongoDB** | v6+      | [mongodb.com/try/download](https://www.mongodb.com/try/download/community) |
| **Git**     | Latest   | [git-scm.com](https://git-scm.com/) |

> **Tip:** Run `node -v` and `npm -v` in your terminal to check if Node.js and npm are installed.

---

## 🚀 Quick Setup (Step-by-Step)

### Step 0: Clone the Repository

```bash
git clone <your-repo-url>
cd Blockchain-new(project)
```

---

### Step 1: Setup Backend

Open a terminal and run these commands **one by one**:

```bash
# Navigate to backend folder
cd backend

# Install all backend dependencies
npm install

# Create the .env file from the template
# (On Windows)
copy .env.example .env
# (On Mac/Linux)
# cp .env.example .env
```

> ✏️ **IMPORTANT:** Open the `backend/.env` file and update the values if needed:
> - `MONGO_URI` — your MongoDB connection string
> - `JWT_SECRET` — change this to a unique secret
> - `PINATA_JWT` — your Pinata API JWT token (for IPFS)
> - Contract addresses — update after deploying smart contracts

**Start the backend server:**

```bash
# Start the backend (stays running in this terminal)
node server.js
```

The server will start at `http://localhost:5001`

---

### Step 2: Setup Frontend

Open a **new/second terminal** and run:

```bash
# Navigate to frontend folder
cd frontend

# Install all frontend dependencies
npm install

# Create the .env file from the template
# (On Windows)
copy .env.example .env
# (On Mac/Linux)
# cp .env.example .env
```

**Start the frontend dev server:**

```bash
# Start the React development server
npm run dev
```

The frontend will start at `http://localhost:5173` (Vite default)

---

### Step 3: Setup Smart Contracts (Hardhat)

Open a **new/third terminal** and run:

```bash
# Navigate to hardhat folder
cd hardhat

# Install hardhat and dependencies
npm install
```

**Start a local blockchain node:**

```bash
# Start the Hardhat local blockchain (keep this running)
npx hardhat node
```

> This will start a local Ethereum blockchain at `http://127.0.0.1:8545` and print 20 test accounts with private keys.

**Deploy contracts** (open a **fourth terminal**):

```bash
cd hardhat

# Deploy all smart contracts to the local blockchain
npx hardhat run scripts/deploy.js --network localhost
```

> After deploying, copy the printed contract addresses and paste them into `backend/.env` for the `CONTRACT_*` variables.

---

### Step 4: Start MongoDB

Make sure MongoDB is running on your machine:

```bash
# If MongoDB is installed as a service, it may already be running.
# Otherwise, start it manually:
mongod
```

> Default MongoDB runs at `mongodb://localhost:27017`

---

## 📋 Summary of All Commands

Here's a quick copy-paste reference for all the commands. You need **4 terminals**:

### Terminal 1 — MongoDB
```bash
mongod
```

### Terminal 2 — Hardhat Local Blockchain
```bash
cd hardhat
npm install
npx hardhat node
```

### Terminal 3 — Deploy Contracts + Start Backend
```bash
# Deploy contracts first
cd hardhat
npx hardhat run scripts/deploy.js --network localhost

# Then go back and start backend
cd ../backend
npm install
copy .env.example .env
# Edit .env file with contract addresses and other config
node server.js
```

### Terminal 4 — Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

---

## 🔑 Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5001` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/healthcare_blockchain` |
| `JWT_SECRET` | Secret key for JWT tokens | Change this! |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `ENCRYPTION_MASTER_KEY` | AES-256 key (32 chars) | Change this! |
| `PINATA_JWT` | Pinata IPFS API token | Get from [pinata.cloud](https://www.pinata.cloud/) |
| `PINATA_GATEWAY` | Pinata gateway URL | `https://gateway.pinata.cloud` |
| `PROVIDER_URL` | Blockchain RPC URL | `http://127.0.0.1:8545` |
| `RELAYER_PRIVATE_KEY` | Wallet private key (for gas) | Use Hardhat account #0 |
| `CONTRACT_IDENTITY` | IdentityContract address | Fill after deploy |
| `CONTRACT_RECORDS` | MedicalRecordContract address | Fill after deploy |
| `CONTRACT_ACCESS` | AccessControlContract address | Fill after deploy |
| `CONTRACT_EMERGENCY` | EmergencyAccessContract address | Fill after deploy |
| `CONTRACT_CLAIMS` | ClaimAuditContract address | Fill after deploy |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5001/api` |

---

## 🛑 Troubleshooting

| Problem | Solution |
|---------|----------|
| `npm install` fails | Delete `node_modules` folder and `package-lock.json`, then run `npm install` again |
| MongoDB connection error | Make sure `mongod` is running |
| Contract deployment fails | Make sure `npx hardhat node` is running in another terminal |
| Frontend can't reach backend | Check that backend is running and `VITE_API_URL` in `frontend/.env` is correct |
| Port already in use | Kill the process using the port or change the port in `.env` |

---

## 📝 Tech Stack

- **Frontend:** React 19, Vite, TailwindCSS, Radix UI, React Router
- **Backend:** Node.js, Express 5, MongoDB, Mongoose, JWT
- **Blockchain:** Solidity 0.8.19, Hardhat, Ethers.js
- **Storage:** Pinata IPFS
- **Security:** AES-256 encryption, bcrypt, rate limiting
=======
# Patient-controlled-HMS-using-blockchain
>>>>>>> 07abb55d8c5fdd2eaeabd3385959cb766ce25767
