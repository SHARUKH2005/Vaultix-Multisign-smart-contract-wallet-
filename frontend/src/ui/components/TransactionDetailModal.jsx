import React, { useState } from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { ArrowLeft, Copy, Check, ExternalLink, ArrowUpRight, ArrowDownLeft, Repeat, FileCode2 } from 'lucide-react';
import './TransactionDetailModal.css';

export default function TransactionDetailModal({ isOpen, onClose, activity }) {
  const { owners, localAccounts, guardians, contractAddress, userAddress } = useWallet();
  const [copied, setCopied] = useState(false);

  if (!isOpen || !activity) return null;

  // Helper to format short address
  const shortAddr = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  // Helper to resolve address name/label
  const resolveAddressLabel = (address) => {
    if (!address) return 'unknown';
    const addrLower = address.toLowerCase();
    
    if (contractAddress && addrLower === contractAddress.toLowerCase()) {
      return 'VaultiX Wallet';
    }
    if (userAddress && addrLower === userAddress.toLowerCase()) {
      return 'Account 1 (You)'; // MetaMask / Active signer
    }
    
    // Check owners
    if (owners) {
      const ownerIndex = owners.findIndex(o => o.toLowerCase() === addrLower);
      if (ownerIndex !== -1) {
        return `Owner ${ownerIndex + 1}`;
      }
    }
    
    // Check local accounts
    if (localAccounts) {
      const localAcc = localAccounts.find(la => la.address.toLowerCase() === addrLower);
      if (localAcc) {
        return localAcc.name;
      }
    }
    
    // Check guardians
    if (guardians) {
      const guardianIndex = guardians.findIndex(g => g.toLowerCase() === addrLower);
      if (guardianIndex !== -1) {
        return `Guardian ${guardianIndex + 1}`;
      }
    }

    if (addrLower === '0x7a250d5630b4cf539739df2c5dacb4c659f2488d' || addrLower === '0xee567fe1712faf6149d80da1e6934efe354124cfe3') {
      return 'Uniswap Router';
    }

    // Default
    return 'ethereum';
  };

  // Helper to get address avatar color gradient
  const getAddressAvatarColors = (address) => {
    if (!address) return ['#e2761b', '#ff8c00']; // default orange
    
    const label = resolveAddressLabel(address).toLowerCase();
    if (label.includes('you') || label.includes('owner') || label.includes('account 1')) {
      return ['#f97316', '#ea580c']; // Orange theme for owner/signer
    }
    if (label.includes('wallet')) {
      return ['#8b5cf6', '#6d28d9']; // Purple theme for contract wallet
    }
    if (label.includes('guardian')) {
      return ['#06b6d4', '#0891b2']; // Cyan theme for guardian
    }
    if (label.includes('uniswap')) {
      return ['#ec4899', '#db2777']; // Pink theme for uniswap
    }
    
    // Default green-ish for external/ethereum
    return ['#10b981', '#059669'];
  };

  // Copy to clipboard helper
  const handleCopy = () => {
    if (!activity.txHash) return;
    navigator.clipboard.writeText(activity.txHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Etherscan URL resolver
  const getEtherscanUrl = (txHash, networkId) => {
    if (!txHash) return '#';
    switch (Number(networkId)) {
      case 11155111:
        return `https://sepolia.etherscan.io/tx/${txHash}`;
      case 1:
        return `https://etherscan.io/tx/${txHash}`;
      case 8453:
        return `https://basescan.org/tx/${txHash}`;
      case 42161:
        return `https://arbiscan.io/tx/${txHash}`;
      case 10:
        return `https://optimistic.etherscan.io/tx/${txHash}`;
      default:
        return `https://sepolia.etherscan.io/tx/${txHash}`;
    }
  };

  // Get matching icon for transaction type
  const getTransactionTypeIcon = () => {
    const iconSize = 24;
    switch (activity.type) {
      case 'send':
        return <ArrowUpRight size={iconSize} className="tx-type-icon-inner" />;
      case 'receive':
        return <ArrowDownLeft size={iconSize} className="tx-type-icon-inner" />;
      case 'swap':
        return <Repeat size={iconSize} className="tx-type-icon-inner" />;
      default:
        return <FileCode2 size={iconSize} className="tx-type-icon-inner" />;
    }
  };

  const fromLabel = resolveAddressLabel(activity.fromAddr);
  const toLabel = resolveAddressLabel(activity.toAddr);
  const fromColors = getAddressAvatarColors(activity.fromAddr);
  const toColors = getAddressAvatarColors(activity.toAddr);

  // Format action text for header
  const getHeaderTitle = () => {
    if (activity.type === 'send') return `Sent ${activity.tokenSymbol || 'ETH'}`;
    if (activity.type === 'receive') return `Received ${activity.tokenSymbol || 'ETH'}`;
    if (activity.type === 'swap') return 'Swap';
    return activity.title || 'Transaction';
  };

  return (
    <div className="tx-detail-modal-overlay" onClick={onClose}>
      <div className="tx-detail-modal-container fade-scale-in" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="tx-detail-modal-header">
          <button className="tx-back-btn" onClick={onClose} title="Back">
            <ArrowLeft size={18} />
          </button>
          <span className="tx-header-title">{getHeaderTitle()}</span>
          <div style={{ width: '36px' }}></div> {/* Spacer to center title */}
        </div>

        {/* Hero Section */}
        <div className="tx-detail-hero">
          <div className="tx-status-circle">
            {getTransactionTypeIcon()}
          </div>
          <h2 className="tx-detail-amount">
            {activity.amount || `${activity.type === 'receive' ? '+' : '-'}${activity.rawAmount || '0'} ${activity.tokenSymbol || 'ETH'}`}
          </h2>
        </div>

        <div className="tx-divider"></div>

        {/* Details Table */}
        <div className="tx-detail-list">
          <div className="tx-detail-row">
            <span className="tx-detail-label">Status</span>
            <span className="tx-detail-value status-confirmed">
              {activity.status || 'Confirmed'}
            </span>
          </div>

          <div className="tx-detail-row">
            <span className="tx-detail-label">Date</span>
            <span className="tx-detail-value">{activity.date}</span>
          </div>

          <div className="tx-detail-row">
            <span className="tx-detail-label">From</span>
            <div className="tx-address-badge-container">
              <div 
                className="tx-address-avatar" 
                style={{ background: `linear-gradient(135deg, ${fromColors[0]}, ${fromColors[1]})` }}
              >
                {fromLabel.charAt(0).toUpperCase()}
              </div>
              {activity.fromAddr ? (
                <span className="tx-detail-value text-address" title={activity.fromAddr}>
                  {fromLabel} <span className="tx-addr-parenthesis">({shortAddr(activity.fromAddr)})</span>
                </span>
              ) : (
                <span className="tx-detail-value">{fromLabel}</span>
              )}
            </div>
          </div>

          <div className="tx-detail-row">
            <span className="tx-detail-label">To</span>
            <div className="tx-address-badge-container">
              <div 
                className="tx-address-avatar" 
                style={{ background: `linear-gradient(135deg, ${toColors[0]}, ${toColors[1]})` }}
              >
                {toLabel.charAt(0).toUpperCase()}
              </div>
              {activity.toAddr ? (
                <span className="tx-detail-value text-address" title={activity.toAddr}>
                  {toLabel} <span className="tx-addr-parenthesis">({shortAddr(activity.toAddr)})</span>
                </span>
              ) : (
                <span className="tx-detail-value">{toLabel}</span>
              )}
            </div>
          </div>

          <div className="tx-detail-row">
            <span className="tx-detail-label">Network</span>
            <div className="tx-network-badge-container">
              <div className="tx-network-badge-icon">
                {activity.networkName ? activity.networkName.charAt(0).toUpperCase() : 'S'}
              </div>
              <span className="tx-detail-value">{activity.networkName || 'Sepolia'}</span>
            </div>
          </div>

          {activity.txHash && (
            <div className="tx-detail-row">
              <span className="tx-detail-label">Transaction ID</span>
              <div className="tx-hash-pill-container" onClick={handleCopy}>
                <span className="tx-hash-text">{shortAddr(activity.txHash)}</span>
                <button className="tx-copy-btn">
                  {copied ? <Check size={13} style={{ color: '#10b981' }} /> : <Copy size={13} />}
                </button>
                {copied && <span className="tx-copied-tooltip">Copied!</span>}
              </div>
            </div>
          )}
        </div>

        <div className="tx-divider"></div>

        {/* Total amount */}
        <div className="tx-total-amount-row">
          <span className="tx-total-label">Total amount</span>
          <span className="tx-total-value">
            {activity.rawAmount || '0'} {activity.tokenSymbol || 'ETH'}
          </span>
        </div>

        {/* Explorer Link */}
        {activity.txHash && (
          <a 
            href={getEtherscanUrl(activity.txHash, activity.networkId)}
            target="_blank"
            rel="noopener noreferrer"
            className="tx-explorer-link"
          >
            <span>View on Block Explorer</span>
            <ExternalLink size={14} />
          </a>
        )}
        
      </div>
    </div>
  );
}
