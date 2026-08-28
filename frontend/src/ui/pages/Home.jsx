import React, { useState } from "react";
import { useWallet } from '../../ux/context/WalletContext';
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, ArrowDownLeft, FileCode2, Repeat } from "lucide-react";
import TransactionDetailModal from "../components/TransactionDetailModal";
import "./Home.css";

export default function Home() {
  const {
    userAddress,
    contractAddress,
    contractBalance,
    currentNetwork,
    chainId,
    isContractReady,
    isOwnerConnected,
    isBusy,
    isLocked,
    activities,
    tokens,
    owners,
    threshold,
    nonce,
    eoaBalance,
    refreshEoaBalance,
    connectWallet,
    deployContract,
    ensureDeployed,
    addToken,
    removeToken,
    changeWalletThreshold,
    walletType,
    disconnectWallet,
    pendingTxs,
    signPendingTx,
    executePendingTx,
    rejectPendingTx,
    importContract,
    contractDeployer,
    switchToSepolia,
    localAccounts,
    activeAccountIndex,
    importPrivateKey,
    switchActiveAccount,
    localCurrency,
    showDefaultAddress,
    accountIcon,
    institutionalWallets,
    language,
    t,
  } = useWallet();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Tokens");
  const [tokenAddress, setTokenAddress] = useState("");
  const [importAddrInput, setImportAddrInput] = useState("");
  const [selectedTx, setSelectedTx] = useState(null);

  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [showImportKeyModal, setShowImportKeyModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [importKeyIndex, setImportKeyIndex] = useState(0);
  const [privateKeyVal, setPrivateKeyVal] = useState("");

  const handleImportKey = async () => {
    if (!privateKeyVal) return;
    const ok = await importPrivateKey(importKeyIndex, privateKeyVal);
    if (ok) {
      setPrivateKeyVal("");
      setShowImportKeyModal(false);
    }
  };

  const handleImportContract = async () => {
    if (!importAddrInput) return;
    const ok = await importContract(importAddrInput);
    if (ok) {
      setImportAddrInput("");
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return "";
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const getFormattedCurrency = () => {
    const balNum = parseFloat(contractBalance) || 0;
    if (localCurrency === 'USD') {
      return `~ $${(balNum * 3400).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
    }
    if (localCurrency === 'EUR') {
      return `~ €${(balNum * 3100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EUR`;
    }
    if (localCurrency === 'GBP') {
      return `~ £${(balNum * 2650).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} GBP`;
    }
    if (localCurrency === 'ETH') {
      return `~ Ξ${balNum.toFixed(4)} ETH`;
    }
    return `~ $${(balNum * 3400).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  };

  const copyAddress = () => {
    if (!contractAddress) return;
    navigator.clipboard.writeText(contractAddress);
    alert("Address copied");
  };

  const requireWallet = async (path) => {
    const address = await ensureDeployed();
    if (!address) return;
    if (isLocked && path !== "/receive" && path !== "/security") {
      return alert("Wallet is locked. Unlock it in Security first.");
    }
    navigate(path);
  };

  const handleAddToken = async () => {
    const ok = await addToken(tokenAddress);
    if (ok) {
      setTokenAddress("");
      setShowImportTokenModal(false);
    }
  };

  if (!userAddress) {
    return null;
  }

  return (
    <div className="home-container fade-in">
      {!isContractReady && (
        <div style={{
          background: 'var(--danger-glow)',
          border: '1px solid var(--danger)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h4 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{t('contractNotFound')}</h4>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', fontSize: '12px', lineHeight: '1.4' }}>
              {t('contractNotDeployedDesc')}
            </p>
          </div>
          <button
            onClick={async () => {
              const addr = await deployContract();
              if (addr) {
                alert(`Wallet deployed successfully at: ${addr}`);
              }
            }}
            disabled={isBusy}
            style={{
              background: 'var(--danger)',
              color: 'var(--text-primary)',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              marginLeft: '12px',
              opacity: isBusy ? 0.5 : 1
            }}
          >
            {t('deployWallet')}
          </button>
        </div>
      )}

      <div className="home-grid">
        {/* Left Column - Wallet Overview */}
        <div className="home-left-col">
          <div className="mz-account-info" style={{ position: 'relative', width: '100%' }}>
            <div className="mz-account-name" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <span 
                onClick={() => setShowAccountDropdown(!showAccountDropdown)} 
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}
              >
                {localAccounts[activeAccountIndex].name} ˅
              </span>
              {userAddress && (
                <button 
                  onClick={disconnectWallet}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: '12px',
                    textDecoration: 'underline',
                    padding: '4px 8px'
                  }}
                >
                  Disconnect
                </button>
              )}
            </div>

            {showAccountDropdown && (
              <div style={{
                position: 'absolute',
                top: '40px',
                left: '0',
                width: '100%',
                background: '#171717',
                border: '1px solid #262626',
                borderRadius: '8px',
                padding: '8px',
                zIndex: '100',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
              }}>
                {localAccounts.map((acc, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => {
                      if (acc.type === 'local' && !acc.privateKey) {
                        setImportKeyIndex(idx);
                        setShowImportKeyModal(true);
                        setShowAccountDropdown(false);
                      } else {
                        switchActiveAccount(idx);
                        setShowAccountDropdown(false);
                      }
                    }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px',
                      borderRadius: '6px',
                      background: activeAccountIndex === idx ? '#262626' : 'transparent',
                      marginBottom: '4px',
                      cursor: 'pointer',
                      border: activeAccountIndex === idx ? '1px solid #3b82f6' : '1px solid transparent'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff' }}>{acc.name}</div>
                      <div style={{ fontSize: '11px', color: '#a1a1aa' }}>
                        {acc.address ? `${acc.address.substring(0,6)}...${acc.address.substring(acc.address.length-4)}` : 'Key Not Imported'}
                      </div>
                    </div>
                    {acc.type === 'local' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setImportKeyIndex(idx);
                          setShowImportKeyModal(true);
                          setShowAccountDropdown(false);
                        }}
                        style={{
                          background: '#171717',
                          border: '1px solid #3f3f46',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          fontSize: '10px',
                          color: '#fff',
                          cursor: 'pointer',
                          marginLeft: '8px'
                        }}
                      >
                        {acc.privateKey ? 'Edit Key' : '+ Add Key'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {userAddress && (
              <div style={{ fontSize: '11px', color: '#a1a1aa', margin: '36px 0 8px', textAlign: 'center', width: '100%' }}>
                {t('activeSigner')}: <strong style={{ color: '#f59e0b' }}>
                  MetaMask
                </strong> ({showDefaultAddress ? formatAddress(userAddress) : '••••••••'})
              </div>
            )}

            {isContractReady && contractDeployer && (
              <div style={{ fontSize: '11px', color: '#a1a1aa', marginBottom: '12px', textAlign: 'center', width: '100%' }}>
                {t('deployer')}: <strong style={{ color: '#3b82f6' }}>
                  {showDefaultAddress ? formatAddress(contractDeployer) : '••••••••'}
                </strong>
                {userAddress.toLowerCase() === contractDeployer.toLowerCase() ? (
                  <span style={{ color: '#10b981', fontWeight: 'bold' }}> ({t('connected')})</span>
                ) : (
                  <span style={{ color: '#ef4444', fontWeight: 'bold' }}> ({t('readOnly')})</span>
                )}
              </div>
            )}

            <div className="mz-address-badge" onClick={copyAddress} style={{ margin: '8px auto', display: 'flex', width: 'max-content' }}>
              <div className="mz-address-icons" style={{ display: 'flex', alignItems: 'center' }}>
                {accountIcon === 'Polycons' && (
                  <>
                    <span style={{background: '#f59e0b'}}></span>
                    <span style={{background: '#3b82f6', marginLeft: '-4px'}}></span>
                    <span style={{background: '#8b5cf6', marginLeft: '-4px'}}></span>
                    <span style={{background: '#10b981', marginLeft: '-4px'}}></span>
                  </>
                )}
                {accountIcon === 'Blockies' && (
                  <div style={{ width: 14, height: 14, borderRadius: '3px', background: '#3b82f6', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', border: '1px solid rgba(255,255,255,0.2)', padding: '1px', marginRight: 4 }}>
                    <span style={{background: '#fff'}}></span>
                    <span style={{background: '#3b82f6'}}></span>
                    <span style={{background: '#fff'}}></span>
                    <span style={{background: '#3b82f6'}}></span>
                    <span style={{background: '#fff'}}></span>
                    <span style={{background: '#3b82f6'}}></span>
                  </div>
                )}
                {accountIcon === 'Identicons' && (
                  <div style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid #8b5cf6', background: 'radial-gradient(circle, #f59e0b 20%, #3b82f6 60%, #10b981 100%)', marginRight: 4 }}></div>
                )}
              </div>
              {showDefaultAddress ? formatAddress(contractAddress) : '••••••••'} ⧉
              {isLocked && <span style={{ color: '#ef4444', marginLeft: 8 }}>{t('locked')}</span>}
            </div>

            <div style={{
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '12px',
              color: '#a1a1aa'
            }}>
              <span>{t('policy')}: <strong style={{ color: '#fff' }}>{threshold}-of-{owners.length || 3} {t('signatures')}</strong></span>
              {threshold === 1 && (
                <button
                  onClick={async () => {
                    if (confirm('Change threshold to 2-of-3? Future transactions will require 2 owner confirmations before executing.')) {
                      const ok = await changeWalletThreshold(2);
                      if (ok) {
                        alert('Transaction executed! Wallet threshold changed to 2.');
                      }
                    }
                  }}
                  disabled={isBusy}
                  style={{
                    background: '#ef4444',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    opacity: isBusy ? 0.5 : 1
                  }}
                >
                  Set to 2
                </button>
              )}
            </div>
          </div>

          <div className="hero-balance-section" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {institutionalWallets && (
              <div style={{
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid #3b82f6',
                color: '#3b82f6',
                borderRadius: '12px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 'bold',
                marginBottom: '8px',
                letterSpacing: '0.5px',
                textTransform: 'uppercase'
              }}>
                Institutional Custody Mode
              </div>
            )}
            <span className="hero-balance-label">{t('totalBalance')}</span>
            <h2 className="hero-balance-amount">{contractBalance} ETH</h2>
            <span className="hero-balance-usd">{getFormattedCurrency()}</span>
          </div>

          <div className="hero-quick-actions">
            <div className="action-item-circle" onClick={() => requireWallet('/deposit')}>
              <div className="action-icon-wrapper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </div>
              <span>{t('deposit')}</span>
            </div>
            <div className="action-item-circle" onClick={() => requireWallet('/send')}>
              <div className="action-icon-wrapper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
              </div>
              <span>{t('send')}</span>
            </div>
            <div className="action-item-circle" onClick={() => requireWallet('/receive')}>
              <div className="action-icon-wrapper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="20" height="20"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
              </div>
              <span>{t('receive')}</span>
            </div>
          </div>
        </div>


        {/* Right Column - Tabs and Transaction Logs */}
        <div className="home-right-col">
          <div className="tabs">
            {(threshold > 1 ? ["Tokens", "Activity", "Pending"] : ["Tokens", "Activity"]).map(tab => (
              <div
                key={tab}
                className={`tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => setActiveTab(tab)}
                style={{ display: 'flex', alignItems: 'center' }}
              >
                {tab === 'Tokens' ? t('tokens') : tab === 'Activity' ? t('activity') : tab === 'Pending' ? t('pendingTxs') : tab}
                {tab === "Pending" && pendingTxs.length > 0 && (
                  <span className="pending-badge" style={{
                    background: '#ef4444',
                    color: '#fff',
                    borderRadius: '50%',
                    padding: '2px 6px',
                    fontSize: '10px',
                    marginLeft: '6px',
                    fontWeight: 'bold'
                  }}>
                    {pendingTxs.length}
                  </span>
                )}
              </div>
            ))}
          </div>

          {activeTab === "Tokens" && (() => {
            const isAddressQuery = searchQuery.trim().startsWith('0x') && searchQuery.trim().length === 42;
            const filteredTokens = tokens.filter(token => {
              if (!searchQuery) return true;
              if (isAddressQuery) return true;
              return token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
                     token.address.toLowerCase().includes(searchQuery.toLowerCase());
            });

            return (
              <div>
                {/* Sleek Combined Search & Import Input Bar */}
                <div style={{ position: 'relative', marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder={language === 'Tamil' ? "தேடு அல்லது டோக்கன் முகவரியை ஒட்டு..." : "Search tokens or paste address (0x...)"}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '100%',
                      background: '#121212',
                      border: '1px solid #262626',
                      borderRadius: '10px',
                      padding: '12px 16px 12px 40px',
                      color: '#fff',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#3b82f6';
                      e.target.style.boxShadow = '0 0 8px rgba(59, 130, 246, 0.2)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#262626';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <span style={{ position: 'absolute', left: '16px', top: '12px', color: '#737373', fontSize: '14px' }}>🔍</span>
                </div>

                {/* Auto-detected custom token banner */}
                {isAddressQuery && isContractReady && (
                  <div style={{
                    background: 'rgba(59, 130, 246, 0.05)',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    animation: 'slideDown 0.2s ease-out'
                  }}>
                    <div>
                      <div style={{ color: '#fff', fontSize: '13px', fontWeight: 'bold' }}>
                        {language === 'Tamil' ? "புதிய டோக்கன் கண்டறியப்பட்டது" : "New Token Detected"}
                      </div>
                      <div style={{ color: '#a3a3a3', fontSize: '11px', fontFamily: 'monospace', marginTop: '2px' }}>
                        {searchQuery.substring(0, 8)}...{searchQuery.substring(34)}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const ok = await addToken(searchQuery.trim());
                        if (ok) {
                          setSearchQuery("");
                          alert(language === 'Tamil' ? "டோக்கன் வெற்றிகரமாக சேர்க்கப்பட்டது!" : "Token successfully imported!");
                        }
                      }}
                      disabled={isBusy}
                      style={{
                        background: '#3b82f6',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      {language === 'Tamil' ? "சேர்" : "Import"}
                    </button>
                  </div>
                )}

                {/* Ethereum asset (always visible) */}
                {(!searchQuery || "ethereum".includes(searchQuery.toLowerCase()) || "eth".includes(searchQuery.toLowerCase())) && (
                  <div className="activity-item">
                    <div className="activity-left">
                      <div className="activity-icon">Ξ</div>
                      <div className="activity-details">
                        <span className="activity-title">Ethereum</span>
                        <span className="activity-subtitle">{currentNetwork}</span>
                      </div>
                    </div>
                    <div className="activity-amount">{contractBalance} ETH</div>
                  </div>
                )}

                {/* Other filtered token assets */}
                {filteredTokens.map((token) => (
                  <div className="activity-item" key={token.address}>
                    <div className="activity-left">
                      <div className="activity-icon">{token.symbol.substring(0, 1)}</div>
                      <div className="activity-details">
                        <span className="activity-title">{token.symbol}</span>
                        <span className="activity-subtitle">{formatAddress(token.address)}</span>
                      </div>
                    </div>
                    <div className="activity-amount">{parseFloat(token.balance).toLocaleString(undefined, { maximumFractionDigits: 6 })} {token.symbol}</div>
                  </div>
                ))}
              </div>
            );
          })()}

          {activeTab === "Activity" && (
            <div>
              <div className="network-badge">
                ☷ Network: {currentNetwork}
              </div>

              {activities.length === 0 ? (
                <p style={{ color: '#9ca3af', textAlign: 'center' }}>{t('noActivity')}</p>
              ) : (
                activities.slice(0, 8).map((act) => {
                  const getActIcon = (type) => {
                    switch(type) {
                      case 'send': return <ArrowUpRight size={18} color="#f87171" />;
                      case 'receive': return <ArrowDownLeft size={18} color="#10b981" />;
                      case 'swap': return <Repeat size={18} color="#c084fc" />;
                      default: return <FileCode2 size={18} color="#60a5fa" />;
                    }
                  };
                  return (
                    <div className="activity-item" key={act.id} onClick={() => setSelectedTx(act)} style={{ cursor: 'pointer' }}>
                      <div className="activity-left">
                        <div className="activity-icon" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {getActIcon(act.type)}
                          {act.isUserOp && (
                            <div style={{
                              position: 'absolute', bottom: -4, right: -4,
                              background: '#8b5cf6', fontSize: 8, padding: '2px 4px',
                              borderRadius: 4, color: 'white', fontWeight: 'bold'
                            }}>
                              OP
                            </div>
                          )}
                        </div>
                        <div className="activity-details">
                          <span className="activity-title">{act.title}</span>
                          <span className="activity-subtitle">{act.subtitle}</span>
                        </div>
                      </div>
                      <div className="activity-amount">{act.amount}</div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === "Pending" && (
            <div className="pending-section fade-in" style={{ width: '100%' }}>
              <div className="network-badge" style={{ marginBottom: 16 }}>
                Required signatures: {threshold}
              </div>

              {pendingTxs.length === 0 ? (
                <p style={{ color: '#9ca3af', textAlign: 'center', marginTop: 24 }}>{t('noPendingTxs')}</p>
              ) : (
                pendingTxs.map((tx) => {
                  const userHasSigned = tx.signatures[userAddress.toLowerCase()] !== undefined;
                  const collectedSigs = Object.keys(tx.signatures).length;
                  const canExecute = collectedSigs >= threshold;

                  return (
                    <div key={tx.id} className="pending-card" style={{
                      background: '#171717',
                      border: '1px solid #262626',
                      borderRadius: '12px',
                      padding: '16px',
                      marginBottom: '16px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ fontWeight: 'bold', color: '#f59e0b', fontSize: '13px' }}>
                          TX Nonce #{tx.nonce}
                        </span>
                        <span style={{ fontSize: '12px', color: '#a1a1aa' }}>
                          {new Date(tx.timestamp).toLocaleTimeString()}
                        </span>
                      </div>

                      <div style={{ fontSize: '14px', marginBottom: 12, fontWeight: 500, color: '#fff', wordBreak: 'break-all' }}>
                        {tx.description}
                      </div>

                      <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: 16 }}>
                        <strong style={{ display: 'block', marginBottom: 6, color: '#fff' }}>
                          Signatures ({collectedSigs} / {threshold})
                        </strong>
                        {owners.map((owner, idx) => {
                          const hasSigned = tx.signatures[owner.toLowerCase()] !== undefined;
                          return (
                            <div key={owner} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span>Owner {idx + 1} ({owner.substring(0, 6)}...{owner.substring(owner.length - 4)})</span>
                              <span style={{ color: hasSigned ? '#10b981' : '#a1a1aa', fontWeight: 'bold' }}>
                                {hasSigned ? '✓ Signed' : '○ Waiting'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pending-actions">
                        <button
                          className="primary-btn"
                          style={{
                            margin: 0,
                            padding: '10px 16px',
                            fontSize: '13px',
                            background: userHasSigned ? '#262626' : '#f59e0b',
                            color: userHasSigned ? '#a1a1aa' : '#000',
                            cursor: userHasSigned ? 'not-allowed' : 'pointer',
                            width: 'auto',
                            height: 'auto'
                          }}
                          onClick={() => !userHasSigned && signPendingTx(tx.id)}
                          disabled={isBusy || userHasSigned}
                        >
                          {userHasSigned ? 'Signed' : 'Sign'}
                        </button>

                        <button
                          className="primary-btn"
                          style={{
                            margin: 0,
                            padding: '10px 16px',
                            fontSize: '13px',
                            background: canExecute ? '#10b981' : '#262626',
                            color: canExecute ? '#fff' : '#737373',
                            cursor: canExecute ? 'pointer' : 'not-allowed',
                            width: 'auto',
                            height: 'auto'
                          }}
                          onClick={() => canExecute && executePendingTx(tx.id)}
                          disabled={isBusy || !canExecute}
                        >
                          Execute
                        </button>

                        <button
                          className="secondary-btn"
                          style={{
                            margin: 0,
                            padding: '10px 16px',
                            fontSize: '13px',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            background: 'none',
                            width: 'auto',
                            height: 'auto',
                            cursor: 'pointer'
                          }}
                          onClick={() => rejectPendingTx(tx.id)}
                          disabled={isBusy}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>



      {showImportKeyModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#121212',
            border: '1px solid #262626',
            borderRadius: '12px',
            padding: '24px',
            width: '90%',
            maxWidth: '400px'
          }}>
            <h3 style={{ color: '#fff', marginTop: 0 }}>Import Account {importKeyIndex + 1} Private Key</h3>
            <p style={{ color: '#a1a1aa', fontSize: '12px', lineHeight: 1.5 }}>
              Enter the private key of your Sepolia account to enable local signing from the UI for this account index.
            </p>
            <input
              type="password"
              placeholder="0x... private key"
              value={privateKeyVal}
              onChange={(e) => setPrivateKeyVal(e.target.value)}
              style={{
                width: '100%',
                background: '#171717',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
                padding: '12px',
                color: '#fff',
                fontSize: '14px',
                marginTop: '12px',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
              <button 
                className="secondary-btn" 
                onClick={() => { setShowImportKeyModal(false); setPrivateKeyVal(""); }}
                style={{ padding: '10px 16px', margin: 0 }}
              >
                Cancel
              </button>
              <button 
                className="primary-btn" 
                onClick={handleImportKey}
                disabled={!privateKeyVal}
                style={{ padding: '10px 16px', margin: 0, background: '#3b82f6' }}
              >
                Import Key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <TransactionDetailModal 
        isOpen={!!selectedTx} 
        onClose={() => setSelectedTx(null)} 
        activity={selectedTx} 
      />

    </div>
  );
}
