<!-- markdownlint-disable MD025 -->
<!-- markdownlint-disable MD001 -->
# 🔐 VaultiX — MultiSig Smart Contract Wallet

**VaultiX** is a smart-contract-based multi-signature wallet designed to provide secure and flexible management of digital assets through shared ownership and programmable transaction approvals.

Instead of relying on a single private key, VaultiX allows multiple owners to control a wallet through a configurable **N-of-M multisignature system**. A transaction can only be executed after the required number of owners have approved it.

For example, with a 2-of-3 configuration, any transaction requires approval from at least two of the three owners.

```text
              VaultiX

        ┌───────────────┐
        │    Owner 1    │
        └───────┬───────┘
                │
        ┌───────▼───────┐
        │    Owner 2    │
        └───────┬───────┘
                │
        ┌───────▼───────┐
        │    Owner 3    │
        └───────┬───────┘
                │
                ▼
          2-of-3 Approval
                │
                ▼
        VaultiX Smart Contract
                │
                ▼
           Transaction
```

VaultiX was built to explore the architecture behind smart-contract wallets, including multisignature authorization, EIP-712 signatures, recovery mechanisms, asset management, and decentralized finance integrations.

![VaultiX Transaction Workflow](assets/vaultix_workflow.jpg)

> **Development status:** VaultiX is currently intended for development and testnet use. It should not be used to store significant real-world assets until the smart contracts have undergone comprehensive testing and an independent security audit.

---

## ✨ What VaultiX Provides

VaultiX combines wallet management and programmable authorization into a single smart-contract wallet.

### 🔑 Multi-Signature Authorization

VaultiX supports configurable **N-of-M ownership**.

Examples:

```text
1-of-1  → 1 owner, 1 approval
2-of-3  → 2 approvals from 3 owners
3-of-5  → 3 approvals from 5 owners
```

This allows organizations, teams, and individuals to choose how many approvals should be required before assets can be moved.

---

### 🔏 EIP-712 Transaction Signing

VaultiX uses **EIP-712 typed data** for multisig transaction signing.

Instead of signing an opaque message, owners sign structured transaction data that can be interpreted by compatible wallets.

The transaction signing process is based on:

```text
Transaction Data
       │
       ▼
EIP-712 Domain
       │
       ▼
Typed Data Hash
       │
       ▼
Owner Signature
       │
       ▼
Smart Contract Verification
```

The wallet also uses transaction nonces and domain information to help protect against replay and cross-context signature reuse.

---

### 👥 Owner Management

VaultiX allows the wallet's authorized owners to manage the ownership configuration.

Depending on the configured rules, owners can:

* Add owners
* Remove owners
* Replace owners
* Change the approval threshold
* Execute wallet transactions

For sensitive configuration changes, the same multisignature authorization model can be used.

---

### 🧑‍🤝‍🧑 Social Recovery

VaultiX includes a guardian-based recovery mechanism designed to provide an alternative recovery path if wallet owners lose access to their accounts.

Guardians can be configured within the wallet and participate in the recovery process according to the smart contract's rules.

The recovery flow can update the owner configuration and restore access to the wallet.

```text
Owner Access Lost
       │
       ▼
Guardian
       │
       ▼
Recovery Process
       │
       ▼
New Owner Configuration
       │
       ▼
VaultiX Wallet Restored
```

Because recovery can directly affect wallet ownership, this functionality requires careful security testing before production use.

---

### 🔒 Emergency Lock

VaultiX includes an emergency wallet-locking mechanism.

When the wallet is locked, restricted transaction execution can be paused until an authorized participant unlocks it.

```text
Emergency
    │
    ▼
Lock Wallet
    │
    ▼
Transactions Restricted
    │
    ▼
Authorized Unlock
    │
    ▼
Wallet Resumes
```

This provides an additional control mechanism for emergency situations.

---

### 💰 ETH Management

VaultiX can receive and manage native ETH.

Users can:

* View wallet ETH balance
* Receive ETH
* Send ETH
* Track deposits
* Track outgoing transactions

A typical transfer follows the multisignature authorization process before the transaction is executed.

---

### 🪙 ERC20 Asset Management

VaultiX supports ERC20 token operations.

The wallet can:

* Track ERC20 assets
* Display token balances
* Transfer tokens
* Approve tokens
* Monitor token-related activity

The frontend combines contract state and blockchain events to present wallet activity.

---

### 🔄 Decentralized Exchange Integration

VaultiX includes integration with a **Uniswap V2-compatible router** to demonstrate direct interaction between a smart-contract wallet and DeFi protocols.

A typical swap follows:

```text
VaultiX
   │
   │ ETH
   ▼
DEX Router
   │
   │ Swap
   ▼
ERC20 Token
   │
   ▼
VaultiX
```

The swap functionality is intended to demonstrate how smart-contract wallets can interact with external protocols while maintaining their authorization model.

Production deployment should include strict router validation, slippage protection, deadline checks, and appropriate external-call protections.

---

### ⚡ Single-Owner Execution

VaultiX supports an optimized execution path when the wallet threshold is set to `1`.

This provides a simpler execution flow for wallets configured as single-owner wallets without requiring unnecessary multisignature processing.

---

## 🏗️ Architecture

VaultiX is organized as a monorepo containing the smart-contract layer and the frontend application.

```text
                         VaultiX
                           │
              ┌────────────┴────────────┐
              │                         │
              ▼                         ▼
       Smart Contract               Frontend
          Layer                    React + Vite
              │                         │
              │                         │
              └────────────┬────────────┘
                           │
                           ▼
                    EVM Blockchain
```

### Smart Contract Layer

The Solidity smart contract contains the core wallet logic:

```text
Owner Management
       │
       ├── Threshold
       ├── Nonce
       ├── EIP-712
       ├── Transaction Execution
       ├── Guardians
       ├── Recovery
       ├── Emergency Lock
       ├── ETH
       ├── ERC20
       └── DEX
```

### Frontend Layer

The React application provides the interface through which users interact with the wallet.

```text
Dashboard
Send
Receive
Assets
Activity
Pending Transactions
Owners
Guardians
Settings
```

---

## 🔐 How the Security Model Works

VaultiX does not have a private key of its own.

The smart contract wallet is controlled by its contract logic and the owners' signatures.

```text
Owner 1
Private Key
     │
     ▼
Signature
     │
     │
Owner 2
Private Key
     │
     ▼
Signature
     │
     └──────────────┐
                    ▼
             VaultiX Contract
                    │
                    ▼
          Signature Verification
                    │
                    ▼
             Threshold Check
                    │
                    ▼
                Execution
```

The owners' private keys remain with their respective wallets.

**VaultiX should never require users to provide or upload their seed phrases or private keys.**

---

## 📁 Project Structure

```text
vaultix/
│
├── blockchain/
│   ├── SimpleWallet.sol
│   ├── compile.js
│   ├── deploy.js
│   ├── .env.example
│   │
│   └── deployments/
│       └── <chainId>.json
│
├── frontend/
│   ├── src/
│   │   ├── ui/
│   │   │   ├── pages/
│   │   │   └── components/
│   │   │
│   │   └── ux/
│   │       ├── WalletContext/
│   │       └── safeTx/
│   │
│   └── package.json
│
├── package.json
└── README.md
```

---

## 🛠️ Technology Stack

| Layer                | Technology                   |
| -------------------- | ---------------------------- |
| Smart Contract       | Solidity                     |
| Blockchain           | Ethereum / EVM               |
| Compiler             | solc                         |
| Contract Interaction | ethers.js                    |
| Frontend             | React                        |
| Build Tool           | Vite                         |
| Wallet Connection    | MetaMask / EVM Wallets       |
| Signature Standard   | EIP-712                      |
| DEX Integration      | Uniswap V2-compatible Router |
| Development Network  | Ethereum Sepolia             |

---

## ⚙️ Getting Started

### Prerequisites

Before running VaultiX locally, make sure you have the following installed on your system:

* **Node.js**: Version 18.x or higher
* **npm**: Node Package Manager (comes bundled with Node.js)
* **Git**: To clone the repository
* **Web3 Wallet**: An EVM-compatible browser wallet (e.g., MetaMask) configured for the **Sepolia Testnet**

---

### 📥 1. Clone the Repository from GitHub

To get the codebase onto your local computer:

1. Go to the GitHub page of this repository.
2. Click the green **Code** button at the top right of the repository view.
3. Copy either the HTTPS or SSH clone URL.
4. Open your terminal or command prompt and run the following command (replace `<repository-url>` with the URL you copied):

   ```bash
   git clone <repository-url>
   ```

5. Navigate into the cloned folder:

   ```bash
   cd "smart contract wallet"
   ```

---

### 📦 2. Install Project Dependencies

VaultiX is structured with a root directory containing contract compilation utilities and a `frontend` folder containing the React application. You need to install dependencies for both:

1. **Install root dependencies**:

   ```bash
   npm install
   ```

2. **Install frontend dependencies**:

   ```bash
   cd frontend
   npm install
   cd ..
   ```

---

## 🔐 Environment Configuration

Create a `.env` file inside the `blockchain` directory.

```env
SEPOLIA_RPC_URL=YOUR_SEPOLIA_RPC_URL
PRIVATE_KEY=YOUR_DEPLOYMENT_WALLET_PRIVATE_KEY
```

The deployment account should be a dedicated testnet account containing only test ETH.

Do not use a wallet containing real funds for development deployment.

Also make sure `.env` is included in `.gitignore`:

```gitignore
.env
.env.*
!.env.example
```

**Never commit private keys or seed phrases to a repository.**

---

## 🧱 Compile the Contract

From the project root:

```bash
npm run compile
```

This compiles the Solidity contract and generates the ABI and bytecode required by the deployment process and frontend.

---

## 🚀 Deploy to Sepolia

After obtaining Sepolia test ETH, run:

```bash
npm run deploy
```

The deployment script connects to the configured Sepolia RPC, deploys the wallet contract, and stores the deployment information.

Deployment information is written to:

```text
blockchain/deployments/<chainId>.json
```

For Sepolia:

```text
blockchain/deployments/11155111.json
```

---

## 💻 Run the Frontend

Start the Vite development server:

```bash
npm run dev
```

Then open:

```text
http://localhost:5173
```

Connect an EVM-compatible wallet and switch to the network where the VaultiX contract has been deployed.

---

## 🔗 Frontend Configuration

The frontend needs the deployed contract address and matching ABI.

Example:

```env
VITE_CHAIN_ID=11155111
VITE_CONTRACT_ADDRESS=YOUR_DEPLOYED_CONTRACT_ADDRESS
```

The frontend should only contain public configuration such as:

* Contract address
* Chain ID
* RPC endpoint
* Public API configuration

**Private keys must never be included in the frontend.**

---

## 🔄 Multisig Transaction Flow

A typical VaultiX transaction follows these steps:

```text
Create Transaction
       │
       ▼
Generate EIP-712 Hash
       │
       ▼
Owner 1 Signs
       │
       ▼
Owner 2 Signs
       │
       ▼
Threshold Reached
       │
       ▼
Contract Verifies Signatures
       │
       ▼
Transaction Executed
       │
       ▼
Blockchain Event
```

For a 2-of-3 wallet:

```text
Owner 1 ✓
Owner 2 ✓
Owner 3 ✗

Approvals = 2
Required  = 2

Transaction → Executed
```

---

## 🧪 Testing

Before using VaultiX with real assets, the smart contracts should be thoroughly tested.

Important areas include:

### Ownership

* Add owner
* Remove owner
* Replace owner
* Duplicate owner protection
* Zero-address protection

### Threshold

* Change threshold
* Invalid threshold handling
* 1-of-1 configuration
* 2-of-3 configuration
* 3-of-5 configuration

### Transactions

* Transaction creation
* EIP-712 signing
* Signature verification
* Duplicate signature protection
* Nonce validation
* Replay protection
* Failed transaction handling

### Assets

* ETH deposits
* ETH transfers
* ERC20 transfers
* Token balance handling
* Insufficient balance handling

### Recovery

* Guardian management
* Recovery authorization
* Owner replacement
* Threshold reset
* Unauthorized recovery attempts

### Emergency Controls

* Wallet locking
* Restricted execution while locked
* Wallet unlocking
* Unauthorized unlock attempts

### DEX

* ETH-to-token swaps
* Router validation
* Token validation
* Slippage protection
* Minimum output validation
* Deadline validation
* Failed swap handling

---

## 🛡️ Security

Security is a core consideration of VaultiX because the smart contract has direct control over digital assets.

The project should be treated as experimental until it has undergone a complete security review.

Before mainnet deployment, recommended steps include:

* Unit testing
* Integration testing
* Fuzz testing
* Invariant testing
* Static analysis
* Manual Solidity review
* Gas analysis
* Access-control review
* Signature verification review
* Recovery mechanism review
* External-call review
* Independent smart-contract audit

### Never do the following

```text
❌ Store user seed phrases
❌ Store user private keys
❌ Ask users for MetaMask private keys
❌ Commit .env files
❌ Use development private keys with real funds
❌ Deploy unaudited contracts for real asset custody
```

---

## 🗺️ Roadmap

### Smart Contract

* [x] Multi-owner authorization
* [x] Configurable threshold
* [x] EIP-712 signatures
* [x] Nonce-based transaction protection
* [x] ETH management
* [x] ERC20 management
* [x] Guardian recovery
* [x] Emergency locking
* [x] DEX swap integration

### Frontend

* [x] Wallet connection
* [x] Dashboard
* [x] ETH and token balances
* [x] Send / Receive
* [x] Pending transactions
* [x] Activity tracking
* [x] Owner management
* [x] Guardian management
* [x] Theme support
* [x] English / Tamil localization

### Future Improvements

* [ ] Comprehensive automated test suite
* [ ] Fuzz and invariant testing
* [ ] Advanced transaction indexing
* [ ] Wallet notifications
* [ ] Additional DeFi integrations
* [ ] Hardware wallet support
* [ ] Enhanced recovery controls
* [ ] Independent security audit
* [ ] Mainnet deployment

---

## 🌐 Deployment Strategy

VaultiX should move through the following stages before handling real assets:

```text
Local Development
       │
       ▼
Local Blockchain Testing
       │
       ▼
Sepolia Testnet
       │
       ▼
Functional Testing
       │
       ▼
Security Testing
       │
       ▼
Contract Verification
       │
       ▼
Independent Audit
       │
       ▼
Production Deployment
       │
       ▼
Mainnet
```

The first public version of VaultiX should remain on a testnet until the smart contract has been sufficiently tested and reviewed.

---

## 🎯 Project Goal

VaultiX was built to understand and implement the underlying architecture of a smart-contract wallet rather than simply creating another wallet interface.

The project brings together several important Web3 concepts:

```text
Multi-Signature Authorization
          +
EIP-712 Signatures
          +
Smart Contract Asset Management
          +
Social Recovery
          +
Emergency Controls
          +
ERC20 Support
          +
DeFi Integration
```

The objective is to provide a practical foundation for exploring how programmable wallets can improve control, collaboration, and security when managing blockchain assets.

---

## 📄 License

This project is released under the MIT License.

---

## VaultiX

**A programmable multi-signature wallet built with Solidity and React.**

Built for learning, experimentation, and exploring the architecture of secure smart-contract wallets.
