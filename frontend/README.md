# MindZen MultiSig Wallet - Frontend

This is the React + Vite frontend application for the MindZen MultiSig Wallet. It integrates with the deployed `MindZenMultiSigWallet` Solidity contract to manage owners, execute multisig proposals, import custom tokens, handle social recovery, and execute Uniswap swaps.

For the full project documentation and deployment guide, please refer to the main [Root README](../README.md).

---

## 🎨 Tech Stack & Tools

* **Core:** React 19 + Vite 8
* **Routing:** React Router v7
* **Web3 Integration:** Ethers.js v6 (MetaMask / EOA and raw private keys)
* **Styling:** Custom CSS with theme support (Light, Dark, Cyberpunk, and System modes)
* **Icons:** Lucide React
* **Linting:** Oxlint for quick static analysis

---

## 🛠️ Development

### Setup

Ensure you have installed the root packages and compiled the Solidity contract (which outputs the ABI to `src/ux/utils/SimpleWallet.json`).

```bash
# From this directory
npm install
```

### Commands

* `npm run dev`: Start the Vite dev server at `http://localhost:5173`.
* `npm run build`: Build production assets in the `dist` folder.
* `npm run preview`: Serve production build locally.
* `npm run lint`: Run the `oxlint` linter on project files.
