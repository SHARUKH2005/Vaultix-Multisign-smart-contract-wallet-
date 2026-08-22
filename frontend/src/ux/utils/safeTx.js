import { ethers } from 'ethers';

// ─── EIP-712 Types ────────────────────────────────────────────────────────────
// Matches deployed contract's TRANSACTION_TYPEHASH:
//   SafeTx(address to,uint256 value,bytes data,uint8 operation,uint256 nonce)
// getTransactionHash() takes only 5 params — no safeTxGas/baseGas/gasPrice etc.

const SAFE_TX_TYPES = {
  Transaction: [
    { name: 'to',        type: 'address' },
    { name: 'value',     type: 'uint256' },
    { name: 'dataHash',  type: 'bytes32' },
    { name: 'operation', type: 'uint8'   },
    { name: 'nonce',     type: 'uint256' },
  ],
};

export const Operation = {
  Call:         0,
  DelegateCall: 1,
};

// ─── Build a SafeTx message (Transaction EIP-712 layout) ─────────────────────
export function buildSafeTxMessage({
  to,
  value     = 0n,
  data      = '0x',
  operation = Operation.Call,
  nonce     = 0n,
}) {
  return {
    to,
    value:     BigInt(value),
    dataHash:  (data.startsWith('0x') && data.length === 66) ? data : ethers.keccak256(data || '0x'),
    operation,
    nonce:     BigInt(nonce),
    data:      data, // Preserve raw data for on-chain contract calls
  };
}

// ─── EIP-712 domain (with name and version matching contract) ─────────────────
function safeDomain(contractAddress, chainId) {
  return {
    name:              'MindZenMultiSigWallet',
    version:           '1.0.0',
    chainId:           Number(chainId),
    verifyingContract: contractAddress,
  };
}

// ─── Sign a SafeTx with MetaMask or a local Wallet ───────────────────────────
// ethers v6: do NOT include EIP712Domain in types — ethers adds it automatically
export async function signSafeTransaction(signer, contractAddress, chainId, txMessage) {
  const domain = safeDomain(contractAddress, chainId);
  return signer.signTypedData(domain, SAFE_TX_TYPES, txMessage);
}

// ─── Get the on-chain transaction hash (5-param) ─────────────────────────────
export async function getSafeTxHash(contract, txMessage) {
  return contract.getTransactionHash(
    txMessage.to,
    txMessage.value,
    txMessage.data,
    txMessage.operation,
    txMessage.nonce,
  );
}

// ─── Pack signatures sorted by NUMERIC owner address (ascending) ─────────────
// Contract: require(recoveredOwner > lastOwner, "Signatures not sorted")
export function packSignatures(signaturesMap) {
  const sorted = Object.entries(signaturesMap).sort(([addrA], [addrB]) => {
    const a = BigInt(addrA.toLowerCase());
    const b = BigInt(addrB.toLowerCase());
    return a < b ? -1 : a > b ? 1 : 0;
  });

  const parts = sorted.map(([, sigHex]) => {
    const sig = ethers.Signature.from(sigHex);
    let v = sig.v;
    if (v < 27) v += 27;
    return ethers.concat([sig.r, sig.s, ethers.toBeHex(v, 1)]);
  });

  return ethers.concat(parts);
}

// legacy alias kept for any imports using the old name
export { packSignatures as packSignature };

// ─── Encode a plain ETH transfer as a SafeTx message ─────────────────────────
// nonce is set to 0n here; proposeOrExecute() overwrites it with the live nonce
export function encodeEthTransfer(to, amountWei) {
  return {
    to,
    value:     BigInt(amountWei),
    data:      '0x',
    operation: Operation.Call,
    nonce:     0n,
  };
}

// ─── Encode an ERC-20 transfer as a SafeTx message ───────────────────────────
export function encodeTokenTransfer(tokenAddress, to, amountWei) {
  const iface = new ethers.Interface(['function transfer(address to, uint256 amount)']);
  const data  = iface.encodeFunctionData('transfer', [to, amountWei]);
  return {
    to:        tokenAddress,
    value:     0n,
    data,
    operation: Operation.Call,
    nonce:     0n,
  };
}

// ─── ABI-encode helpers for onlySelf contract calls ──────────────────────────
export function encodeWithdraw(amountWei) {
  const iface = new ethers.Interface(['function withdraw(uint256 amount)']);
  return iface.encodeFunctionData('withdraw', [amountWei]);
}

export function encodeWithdrawAll() {
  const iface = new ethers.Interface(['function withdrawAll()']);
  return iface.encodeFunctionData('withdrawAll', []);
}

export function encodeAddOwner(newOwner) {
  const iface = new ethers.Interface(['function addOwner(address newOwner)']);
  return iface.encodeFunctionData('addOwner', [newOwner]);
}

export function encodeRemoveOwner(ownerToRemove) {
  const iface = new ethers.Interface(['function removeOwner(address ownerToRemove)']);
  return iface.encodeFunctionData('removeOwner', [ownerToRemove]);
}

export function encodeChangeThreshold(newThreshold) {
  const iface = new ethers.Interface(['function changeThreshold(uint256 newThreshold)']);
  return iface.encodeFunctionData('changeThreshold', [newThreshold]);
}

export function encodeLockWallet() {
  const iface = new ethers.Interface(['function lockWallet()']);
  return iface.encodeFunctionData('lockWallet', []);
}

export function encodeUnlockWallet() {
  const iface = new ethers.Interface(['function unlockWallet()']);
  return iface.encodeFunctionData('unlockWallet', []);
}

export function encodeAddGuardian(guardian) {
  const iface = new ethers.Interface(['function addGuardian(address guardian)']);
  return iface.encodeFunctionData('addGuardian', [guardian]);
}

export function encodeRemoveGuardian(guardian) {
  const iface = new ethers.Interface(['function removeGuardian(address guardian)']);
  return iface.encodeFunctionData('removeGuardian', [guardian]);
}

export function encodeSwapETHForToken(router, path, amountInWei, minOutWei, deadline) {
  const iface = new ethers.Interface([
    'function swapETHForToken(address router, address[] path, uint256 amountIn, uint256 minOut, uint256 deadline)',
  ]);
  return iface.encodeFunctionData('swapETHForToken', [router, path, amountInWei, minOutWei, deadline]);
}
