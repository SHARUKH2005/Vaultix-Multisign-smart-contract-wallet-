import React, { useState } from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { 
  Shield, 
  Key, 
  Coins, 
  Settings as SettingsIcon, 
  Plus, 
  Eye, 
  EyeOff, 
  Trash2, 
  Lock, 
  Unlock, 
  Cpu, 
  UserCheck, 
  Info,
  LogOut,
  ChevronRight,
  Sliders,
  Palette
} from 'lucide-react';
import './Settings.css';

export default function Settings() {
  const {
    isContractReady,
    contractAddress,
    isBusy,
    tokens,
    addToken,
    removeToken,
    owners,
    threshold,
    changeWalletThreshold,
    provider,
    userAddress,
    currentNetwork,
    chainId,
    eoaBalance,
    disconnectWallet,
    guardians,
    addGuardian,
    removeGuardian,
    addOwner,
    removeOwner,
    lockWallet,
    unlockWallet,
    isLocked,
    localAccounts,
    activeAccountIndex,
    importPrivateKey,
    switchActiveAccount,
    importContract,
    theme,
    setTheme,
    language,
    setLanguage,
    localCurrency,
    setLocalCurrency,
    accountIcon,
    setAccountIcon,
    showDefaultAddress,
    setShowDefaultAddress,
    defaultAddressNetwork,
    setDefaultAddressNetwork,
    fullSizeView,
    setFullSizeView,
    institutionalWallets,
    setInstitutionalWallets,
    t,
  } = useWallet();

  const [activeSubMenu, setActiveSubMenu] = useState('general'); // general, preferences, display, security, owners, assets, accounts, developer, about
  const [tokenAddress, setTokenAddress] = useState('');
  const [newThreshold, setNewThreshold] = useState(threshold);

  // Forms states
  const [newGuardianAddr, setNewGuardianAddr] = useState('');
  const [newOwnerAddr, setNewOwnerAddr] = useState('');
  const [newOwnerThreshold, setNewOwnerThreshold] = useState(threshold);
  const [removeOwnerAddr, setRemoveOwnerAddr] = useState('');
  const [removeOwnerThreshold, setRemoveOwnerThreshold] = useState(threshold);
  const [privateKeyVal, setPrivateKeyVal] = useState('');
  const [privateKeyIndex, setPrivateKeyIndex] = useState(1); // Default to local Account 2 index
  const [importAddrInput, setImportAddrInput] = useState('');

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 8)}...${addr.substring(addr.length - 6)}`;
  };

  const handleAddToken = async () => {
    if (!tokenAddress) return;
    const ok = await addToken(tokenAddress);
    if (ok) setTokenAddress('');
  };

  const handleUpdateThreshold = async () => {
    if (newThreshold === threshold) return;
    await changeWalletThreshold(newThreshold);
  };

  const handleAddGuardian = async () => {
    if (!newGuardianAddr) return;
    const ok = await addGuardian(newGuardianAddr);
    if (ok) setNewGuardianAddr('');
  };

  const handleRemoveGuardian = async (addr) => {
    if (!addr) return;
    await removeGuardian(addr);
  };

  const handleAddOwner = async () => {
    if (!newOwnerAddr) return;
    const ok = await addOwner(newOwnerAddr, newOwnerThreshold);
    if (ok) {
      setNewOwnerAddr('');
    }
  };

  const handleRemoveOwner = async () => {
    if (!removeOwnerAddr) return;
    const ok = await removeOwner(removeOwnerAddr, removeOwnerThreshold);
    if (ok) {
      setRemoveOwnerAddr('');
    }
  };

  const handleImportKey = async () => {
    if (!privateKeyVal) return;
    const ok = await importPrivateKey(privateKeyIndex, privateKeyVal);
    if (ok) {
      setPrivateKeyVal('');
      alert('Private key imported successfully!');
    }
  };

  const handleImportContract = async () => {
    if (!importAddrInput) return;
    const ok = await importContract(importAddrInput);
    if (ok) {
      setImportAddrInput('');
      alert('Smart contract wallet imported successfully!');
    }
  };

  const handleDeployContract = async () => {
    const addr = await deployContract();
    if (addr) {
      alert(`Wallet deployed successfully at: ${addr}`);
    }
  };

  return (
    <div className="settings-container fade-in">
      <div className="settings-sidebar">
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'general' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('general')}
        >
          <SettingsIcon size={18} />
          <span>{t('general')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'preferences' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('preferences')}
        >
          <Sliders size={18} />
          <span>{t('preferences')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'security' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('security')}
        >
          <Shield size={18} />
          <span>{t('securityGuardians')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'owners' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('owners')}
        >
          <UserCheck size={18} />
          <span>{t('ownersPolicy')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'assets' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('assets')}
        >
          <Coins size={18} />
          <span>{t('tokensAssets')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'accounts' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('accounts')}
        >
          <Key size={18} />
          <span>{t('accountsKeys')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'developer' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('developer')}
        >
          <Cpu size={18} />
          <span>{t('developerTools')}</span>
        </div>
        <div 
          className={`settings-sidebar-item ${activeSubMenu === 'about' ? 'active' : ''}`}
          onClick={() => setActiveSubMenu('about')}
        >
          <Info size={18} />
          <span>{t('aboutWallet')}</span>
        </div>
      </div>

      <div className="settings-content-pane">
        {activeSubMenu === 'general' && (
          <div>
            <h3 className="section-title">General Preferences</h3>
            
            <div className="settings-card">
              <h4>Active Network Connection</h4>
              <p className="settings-card-desc">Your wallet client is connected to: <strong style={{ color: '#ef4444' }}>{currentNetwork}</strong> (Chain ID: {chainId})</p>
            </div>

            <div className="settings-card" style={{ marginTop: 20 }}>
              <h4>Active Signer Account (EOA)</h4>
              <p className="settings-card-desc">Address: <strong style={{ color: '#fff' }}>{userAddress || 'Not Connected'}</strong></p>
              <p className="settings-card-desc" style={{ marginTop: 6 }}>Balance: <strong style={{ color: '#fff' }}>{eoaBalance} ETH</strong></p>
            </div>

            {isContractReady && (
              <div className="settings-card" style={{ marginTop: 20 }}>
                <h4>Active Smart Wallet</h4>
                <p className="settings-card-desc">Address: <strong style={{ color: '#fff' }}>{contractAddress}</strong></p>
              </div>
            )}

            <div className="settings-card" style={{ marginTop: 20, border: '1px dashed #ef4444' }}>
              <h4>Disconnect Connection</h4>
              <p className="settings-card-desc">Disconnect MetaMask and clear the local active smart wallet cache.</p>
              <button 
                className="hide-token-btn" 
                style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, borderColor: '#ef4444', color: '#ef4444' }}
                onClick={disconnectWallet}
              >
                <LogOut size={14} />
                <span>Disconnect Wallet</span>
              </button>
            </div>
          </div>
        )}

        {activeSubMenu === 'preferences' && (
          <div>
            <h3 className="section-title">{t('preferences')}</h3>
            
            {/* Dropdown list items card */}
            <div className="settings-card">
              <div className="settings-row-item">
                <span className="settings-row-title">{t('theme')}</span>
                <select 
                  value={theme} 
                  onChange={(e) => setTheme(e.target.value)}
                  className="settings-row-value"
                  style={{
                    background: '#171717',
                    border: 'none',
                    color: '#a3a3a3',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontSize: '14px',
                    outline: 'none',
                    direction: 'rtl'
                  }}
                >
                  <option value="System">System</option>
                  <option value="Dark">Dark</option>
                  <option value="Light">Light</option>
                  <option value="Cyberpunk">Cyberpunk</option>
                </select>
              </div>

              <div className="settings-row-item">
                <span className="settings-row-title">{t('language')}</span>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value)}
                  className="settings-row-value"
                  style={{
                    background: '#171717',
                    border: 'none',
                    color: '#a3a3a3',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontSize: '14px',
                    outline: 'none',
                    direction: 'rtl'
                  }}
                >
                  <option value="English">English</option>
                  <option value="Tamil">தமிழ் (Tamil)</option>
                  <option value="Español">Español</option>
                  <option value="Français">Français</option>
                  <option value="Deutsch">Deutsch</option>
                </select>
              </div>

              <div className="settings-row-item">
                <span className="settings-row-title">{t('localCurrency')}</span>
                <select 
                  value={localCurrency} 
                  onChange={(e) => setLocalCurrency(e.target.value)}
                  className="settings-row-value"
                  style={{
                    background: '#171717',
                    border: 'none',
                    color: '#a3a3a3',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontSize: '14px',
                    outline: 'none',
                    direction: 'rtl'
                  }}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="ETH">ETH (Ξ)</option>
                </select>
              </div>

              <div className="settings-row-item">
                <span className="settings-row-title">{t('accountIcon')}</span>
                <select 
                  value={accountIcon} 
                  onChange={(e) => setAccountIcon(e.target.value)}
                  className="settings-row-value"
                  style={{
                    background: '#171717',
                    border: 'none',
                    color: '#a3a3a3',
                    textAlign: 'right',
                    cursor: 'pointer',
                    fontSize: '14px',
                    outline: 'none',
                    direction: 'rtl'
                  }}
                >
                  <option value="Polycons">Polycons</option>
                  <option value="Blockies">Blockies</option>
                  <option value="Identicons">Identicons</option>
                </select>
              </div>
            </div>

            {/* Toggle switch 1: Show default address */}
            <div className="settings-card" style={{ marginTop: 24 }}>
              <label className="switch-container">
                <div className="switch-label-area">
                  <span className="switch-label">{t('showDefaultAddr')}</span>
                  <span className="switch-desc">{t('showDefaultAddrDesc')}</span>
                </div>
                <input 
                  type="checkbox" 
                  className="switch-input" 
                  checked={showDefaultAddress} 
                  onChange={(e) => setShowDefaultAddress(e.target.checked)} 
                />
                <span className="switch-slider"></span>
              </label>

              {showDefaultAddress && (
                <div style={{ marginTop: 12 }}>
                  <select
                    value={defaultAddressNetwork}
                    onChange={(e) => setDefaultAddressNetwork(e.target.value)}
                    style={{
                      background: '#121212',
                      border: '1px solid #262626',
                      color: '#fff',
                      borderRadius: '8px',
                      padding: '12px',
                      width: '100%',
                      fontSize: '14px',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Ethereum and EVMs">Ethereum and EVMs</option>
                    <option value="Sepolia Testnet">Sepolia Testnet</option>
                  </select>
                </div>
              )}
            </div>

            {/* Toggle switch 2: Show extension in full-size view */}
            <div className="settings-card" style={{ marginTop: 24 }}>
              <label className="switch-container">
                <div className="switch-label-area">
                  <span className="switch-label">{t('showFullSizeView')}</span>
                  <span className="switch-desc">{t('showFullSizeViewDesc')}</span>
                </div>
                <input 
                  type="checkbox" 
                  className="switch-input" 
                  checked={fullSizeView} 
                  onChange={(e) => setFullSizeView(e.target.checked)} 
                />
                <span className="switch-slider"></span>
              </label>
            </div>

            {/* Toggle switch 3: Manage institutional wallets */}
            <div className="settings-card" style={{ marginTop: 24 }}>
              <label className="switch-container">
                <div className="switch-label-area">
                  <span className="switch-label">{t('manageInstWallets')}</span>
                  <span className="switch-desc">{t('manageInstWalletsDesc')}</span>
                </div>
                <input 
                  type="checkbox" 
                  className="switch-input" 
                  checked={institutionalWallets} 
                  onChange={(e) => setInstitutionalWallets(e.target.checked)} 
                />
                <span className="switch-slider"></span>
              </label>
            </div>
          </div>
        )}

        {activeSubMenu === 'security' && (
          <div>
            <h3 className="section-title">Security & Guardians</h3>
            
            <div className="settings-card">
              <h4>Emergency Wallet Locking</h4>
              <p className="settings-card-desc">Lock your wallet immediately to halt all outbound operations. Guardians or owners can unlock it directly.</p>
              
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="status-badge" style={{ background: isLocked ? '#450a0a' : '#064e3b', color: isLocked ? '#fca5a5' : '#a7f3d0', padding: '6px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold' }}>
                  {isLocked ? '🔒 Wallet Locked' : '🔓 Wallet Unlocked'}
                </span>
                
                {isLocked ? (
                  <button 
                    className="token-add-btn" 
                    style={{ margin: 0, background: '#10b981' }} 
                    onClick={unlockWallet} 
                    disabled={isBusy}
                  >
                    Unlock Wallet
                  </button>
                ) : (
                  <button 
                    className="token-add-btn" 
                    style={{ margin: 0 }} 
                    onClick={lockWallet} 
                    disabled={isBusy || !isContractReady}
                  >
                    Lock Wallet
                  </button>
                )}
              </div>
            </div>

            <div className="settings-card" style={{ marginTop: 24 }}>
              <h4>Wallet Guardians</h4>
              <p className="settings-card-desc">Guardians can bypass wallet locks and initiate emergency address recovery.</p>
              
              {isContractReady ? (
                <div style={{ marginTop: 16 }}>
                  <div className="token-add-row">
                    <input
                      value={newGuardianAddr}
                      onChange={(e) => setNewGuardianAddr(e.target.value)}
                      placeholder="Enter guardian address"
                      className="token-add-input"
                    />
                    <button className="token-add-btn" onClick={handleAddGuardian} disabled={isBusy}>
                      Add Guardian
                    </button>
                  </div>

                  <div className="settings-token-list" style={{ marginTop: 20 }}>
                    {guardians.length === 0 ? (
                      <p className="no-tokens-text">No guardians designated.</p>
                    ) : (
                      guardians.map((guardian) => (
                        <div className="settings-token-item" key={guardian}>
                          <span style={{ color: '#fff', fontSize: '13px', fontFamily: 'monospace' }}>{formatAddress(guardian)}</span>
                          <button 
                            className="hide-token-btn" 
                            style={{ padding: '6px' }}
                            onClick={() => handleRemoveGuardian(guardian)}
                            disabled={isBusy}
                            title="Remove Guardian"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <p style={{ color: '#ef4444', fontSize: '13px', marginTop: 12 }}>Please connect a deployed smart wallet first.</p>
              )}
            </div>
          </div>
        )}

        {activeSubMenu === 'owners' && (
          <div>
            <h3 className="section-title">Owners & Signature Policy</h3>
            
            <div className="settings-card">
              <h4>Multisig Threshold Settings</h4>
              <p className="settings-card-desc">Adjust the signature requirement rules for approving outgoing transactions.</p>
              
              {isContractReady ? (
                <div style={{ marginTop: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                  <select 
                    value={newThreshold}
                    onChange={(e) => setNewThreshold(Number(e.target.value))}
                    style={{
                      background: '#171717',
                      border: '1px solid #262626',
                      color: '#fff',
                      padding: '10px',
                      borderRadius: '8px',
                      flex: 1
                    }}
                  >
                    {owners.map((_, i) => (
                      <option key={i+1} value={i+1}>{i+1} of {owners.length} owners</option>
                    ))}
                  </select>
                  <button 
                    className="token-add-btn" 
                    style={{ margin: 0 }}
                    onClick={handleUpdateThreshold}
                    disabled={isBusy || newThreshold === threshold}
                  >
                    Update Policy
                  </button>
                </div>
              ) : (
                <p style={{ color: '#ef4444', fontSize: '13px', marginTop: 12 }}>Please connect a deployed smart wallet first.</p>
              )}
            </div>

            <div className="settings-card" style={{ marginTop: 24 }}>
              <h4>Manage Wallet Owners</h4>
              <p className="settings-card-desc">Propose multisig transactions to expand or shrink the owner keys list.</p>
              
              {isContractReady ? (
                <div style={{ marginTop: 16 }}>
                  {/* Add Owner form */}
                  <div style={{ borderBottom: '1px solid #262626', paddingBottom: 20, marginBottom: 20 }}>
                    <h5>Propose Adding Owner</h5>
                    <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                      <input
                        value={newOwnerAddr}
                        onChange={(e) => setNewOwnerAddr(e.target.value)}
                        placeholder="Owner address to add"
                        className="token-add-input"
                      />
                      <select
                        value={newOwnerThreshold}
                        onChange={(e) => setNewOwnerThreshold(Number(e.target.value))}
                        style={{
                          background: '#171717',
                          border: '1px solid #262626',
                          color: '#fff',
                          padding: '10px',
                          borderRadius: '8px',
                          width: '120px'
                        }}
                      >
                        {Array.from({ length: owners.length + 1 }, (_, i) => (
                          <option key={i+1} value={i+1}>{i+1} threshold</option>
                        ))}
                      </select>
                      <button className="token-add-btn" style={{ margin: 0 }} onClick={handleAddOwner} disabled={isBusy}>
                        Propose
                      </button>
                    </div>
                  </div>

                  {/* Remove Owner form */}
                  <div>
                    <h5>Propose Removing Owner</h5>
                    <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                      <select
                        value={removeOwnerAddr}
                        onChange={(e) => setRemoveOwnerAddr(e.target.value)}
                        className="token-add-input"
                        style={{ background: '#171717', color: '#fff' }}
                      >
                        <option value="">Select owner to remove</option>
                        {owners.map(o => (
                          <option key={o} value={o}>{formatAddress(o)}</option>
                        ))}
                      </select>
                      <select
                        value={removeOwnerThreshold}
                        onChange={(e) => setRemoveOwnerThreshold(Number(e.target.value))}
                        style={{
                          background: '#171717',
                          border: '1px solid #262626',
                          color: '#fff',
                          padding: '10px',
                          borderRadius: '8px',
                          width: '120px'
                        }}
                      >
                        {Array.from({ length: Math.max(1, owners.length - 1) }, (_, i) => (
                          <option key={i+1} value={i+1}>{i+1} threshold</option>
                        ))}
                      </select>
                      <button className="token-add-btn" style={{ margin: 0, backgroundColor: '#b91c1c' }} onClick={handleRemoveOwner} disabled={isBusy || !removeOwnerAddr}>
                        Propose
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: 24 }}>
                    <h5>Active Owners List</h5>
                    <div className="settings-token-list" style={{ marginTop: 10 }}>
                      {owners.map((owner, idx) => (
                        <div className="settings-token-item" key={owner}>
                          <span style={{ color: '#fff', fontSize: '13px', fontFamily: 'monospace' }}>Owner {idx + 1}: {formatAddress(owner)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ color: '#ef4444', fontSize: '13px', marginTop: 12 }}>Please connect a deployed smart wallet first.</p>
              )}
            </div>
          </div>
        )}

        {activeSubMenu === 'assets' && (
          <div>
            <h3 className="section-title">Manage Token Assets</h3>
            
            <div className="settings-card">
              <h4>Add Custom ERC-20 Token</h4>
              <p className="settings-card-desc">Propose a multisig transaction to track an ERC-20 token in your wallet.</p>
              {isContractReady ? (
                <div className="token-add-row" style={{ marginTop: 12 }}>
                  <input
                    value={tokenAddress}
                    onChange={(e) => setTokenAddress(e.target.value)}
                    placeholder="Enter ERC-20 token address"
                    className="token-add-input"
                  />
                  <button className="token-add-btn" onClick={handleAddToken} disabled={isBusy}>
                    Add Token
                  </button>
                </div>
              ) : (
                <p style={{ color: '#ef4444', fontSize: '13px' }}>Please connect a deployed contract wallet first.</p>
              )}
            </div>

            <div className="settings-card" style={{ marginTop: 24 }}>
              <h4>Active Token Assets</h4>
              <p className="settings-card-desc">Toggle visibility or remove tokens from your display list.</p>
              <div className="settings-token-list" style={{ marginTop: 16 }}>
                {tokens.length === 0 ? (
                  <p className="no-tokens-text">No active tokens found.</p>
                ) : (
                  tokens.map((token) => (
                    <div className="settings-token-item" key={token.address}>
                      <div className="settings-token-left">
                        <div className="token-avatar">{token.symbol.substring(0, 1)}</div>
                        <div>
                          <div className="token-symbol">{token.symbol}</div>
                          <div className="token-address-sub">{token.address.substring(0, 8)}...{token.address.substring(token.address.length - 6)}</div>
                        </div>
                      </div>
                      <div className="settings-token-actions">
                        <span className="token-balance-text">{token.balance} {token.symbol}</span>
                        <button 
                          className="hide-token-btn"
                          onClick={() => removeToken(token.address)}
                          title="Hide/Remove Token"
                        >
                          <EyeOff size={16} />
                          <span>Hide</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubMenu === 'accounts' && (
          <div>
            <h3 className="section-title">Accounts & Signing Keys</h3>
            
            <div className="settings-card">
              <h4>Import Private Key</h4>
              <p className="settings-card-desc">Import secondary signer private keys into local slots to sign and verify multi-sig transactions locally.</p>
              
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <select
                    value={privateKeyIndex}
                    onChange={(e) => setPrivateKeyIndex(Number(e.target.value))}
                    style={{
                      background: '#171717',
                      border: '1px solid #262626',
                      color: '#fff',
                      padding: '12px',
                      borderRadius: '8px',
                      width: '160px'
                    }}
                  >
                    <option value={1}>Slot 2 (Local)</option>
                    <option value={2}>Slot 3 (Local)</option>
                  </select>
                  
                  <input
                    type="password"
                    value={privateKeyVal}
                    onChange={(e) => setPrivateKeyVal(e.target.value)}
                    placeholder="Enter private key (64 hex characters)"
                    className="token-add-input"
                  />
                </div>
                
                <button 
                  className="token-add-btn" 
                  style={{ width: 'max-content', margin: 0 }}
                  onClick={handleImportKey}
                  disabled={isBusy}
                >
                  Import Key
                </button>
              </div>
            </div>

            <div className="settings-card" style={{ marginTop: 24 }}>
              <h4>Local Wallet Signers</h4>
              <p className="settings-card-desc">Switch between imported signer profiles to execute multisig checks.</p>
              
              <div className="settings-token-list" style={{ marginTop: 16 }}>
                {localAccounts.map((acc, index) => (
                  <div 
                    className={`settings-token-item ${activeAccountIndex === index ? 'active-border' : ''}`} 
                    key={index}
                    style={{ 
                      cursor: 'pointer',
                      border: activeAccountIndex === index ? '1.5px solid #ef4444' : '1px solid #1f1f1f'
                    }}
                    onClick={() => switchActiveAccount(index)}
                  >
                    <div>
                      <div className="token-symbol" style={{ color: activeAccountIndex === index ? '#ef4444' : '#fff' }}>{acc.name}</div>
                      <div className="token-address-sub" style={{ fontSize: '12px' }}>
                        {acc.address ? formatAddress(acc.address) : 'No key imported'}
                      </div>
                    </div>
                    {activeAccountIndex === index && (
                      <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 'bold' }}>✓ ACTIVE</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSubMenu === 'developer' && (
          <div>
            <h3 className="section-title">Developer & Contract Tools</h3>
            
            <div className="settings-card">
              <h4>Deploy Smart Wallet</h4>
              <p className="settings-card-desc">Deploy a brand-new SimpleWallet multisig contract on the connected chain.</p>
              
              <button 
                className="token-add-btn" 
                style={{ marginTop: 16, marginInline: 0 }} 
                onClick={handleDeployContract} 
                disabled={isBusy}
              >
                Deploy New Wallet
              </button>
            </div>

            <div className="settings-card" style={{ marginTop: 24 }}>
              <h4>Import Existing Contract Address</h4>
              <p className="settings-card-desc">Point your DApp dashboard to an existing SimpleWallet deployment address.</p>
              
              <div className="token-add-row" style={{ marginTop: 16 }}>
                <input
                  value={importAddrInput}
                  onChange={(e) => setImportAddrInput(e.target.value)}
                  placeholder="Enter contract address (0x...)"
                  className="token-add-input"
                />
                <button className="token-add-btn" onClick={handleImportContract} disabled={isBusy}>
                  Attach Wallet
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSubMenu === 'about' && (
          <div>
            <h3 className="section-title">About VaultiX Wallet</h3>
            
            <div className="settings-card">
              <h4>DApp Client Version</h4>
              <p className="settings-card-desc">v1.2.0 (Stable release)</p>
            </div>

            <div className="settings-card" style={{ marginTop: 20 }}>
              <h4>EIP-712 Compatibility</h4>
              <p className="settings-card-desc">Compatible with EIP-712 Typed Structured Data signing. Uses off-chain signature collation for gasless multisig approvals.</p>
            </div>

            <div className="settings-card" style={{ marginTop: 20 }}>
              <h4>Smart Contract Infrastructure</h4>
              <p className="settings-card-desc">Built on a secure, gas-optimized Solidity multisig base supporting recovery guardians, threshold changes, and custom ERC-20 asset tracking.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
