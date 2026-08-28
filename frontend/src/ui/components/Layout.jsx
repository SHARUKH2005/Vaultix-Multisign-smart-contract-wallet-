import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useWallet } from '../../ux/context/WalletContext';
import { Home, Activity, Settings, Bell, Mail } from 'lucide-react';
import './Layout.css';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userAddress, connectWallet, isContractReady, ensureDeployed, isLocked, t } = useWallet();

  const [showNotifications, setShowNotifications] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(3);
  const [notifications, setNotifications] = React.useState([
    { id: 1, title: 'Deposit Received', message: '0.25 ETH successfully deposited to your wallet.', time: '5m ago', read: false },
    { id: 2, title: 'Contract Deployed', message: 'Your smart contract wallet is live on-chain.', time: '2h ago', read: false },
    { id: 3, title: 'Security Alert', message: 'Wallet recovery phrase backed up successfully.', time: '1d ago', read: false }
  ]);

  const notifRef = React.useRef(null);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    setUnreadCount(0);
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const navItems = [
    { path: '/', icon: <Home size={20} />, label: 'Home' },
    { path: '/activity', icon: <Activity size={20} />, label: 'Activity' },
    { path: '/settings', icon: <Settings size={20} />, label: 'Settings' },
    { path: '/contact', icon: <Mail size={20} />, label: 'Contact' },
  ];

  const requireWallet = async (path) => {
    const address = await ensureDeployed();
    if (!address) return;
    if (isLocked && path !== '/receive') {
      return alert('Wallet is locked. Unlock it in Security settings first.');
    }
    navigate(path);
  };

  if (!userAddress) {
    return (
      <div className="mz-connect-viewport">
        <div className="mz-connect-glass-card fade-in">
          <div className="mz-connect-left">
            <div className="mz-brand-container">
              <svg width="42" height="42" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 50 L85 15" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" />
                <path d="M50 50 L85 85" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" />
                <path d="M50 15 A 35 35 0 0 0 15 50 A 35 35 0 0 0 50 85" stroke="var(--primary)" strokeWidth="8" strokeLinecap="round" />
                <circle cx="50" cy="50" r="14" stroke="var(--primary)" strokeWidth="6" fill="#08090d" />
                <circle cx="50" cy="50" r="5" fill="var(--primary)" />
              </svg>
              <h2 className="mz-brand-title">Vaulti<span>X</span></h2>
            </div>
            <p className="mz-brand-subtitle">Next-generation multi-sig smart contract custody</p>
            
            <div className="mz-features-list">
              <div className="mz-feature-item">
                <span className="mz-feature-icon">🛡️</span>
                <div className="mz-feature-info">
                  <h4>Multi-Sig Security</h4>
                  <p>M-of-N signatures keep your digital assets safe from single points of failure.</p>
                </div>
              </div>
              <div className="mz-feature-item">
                <span className="mz-feature-icon">⚡</span>
                <div className="mz-feature-info">
                  <h4>Smart Customization</h4>
                  <p>Manage guardians, custom gas sponsorships, and token lists in one place.</p>
                </div>
              </div>
              <div className="mz-feature-item">
                <span className="mz-feature-icon">🌐</span>
                <div className="mz-feature-info">
                  <h4>DApp Connectivity</h4>
                  <p>Seamlessly connect with Web3 applications under enterprise-grade custody.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mz-connect-right">
            <h3>Connect Signer</h3>
            <p className="mz-connect-prompt">Select your preferred signer wallet to access your smart contract vault.</p>
            
            <button className="mz-connect-option metamask" onClick={connectWallet}>
              <div className="mz-option-logo">🦊</div>
              <div className="mz-option-meta">
                <span className="mz-option-name">MetaMask</span>
                <span className="mz-option-desc">Connect using browser extension</span>
              </div>
              <span className="mz-option-arrow">→</span>
            </button>

            <button className="mz-connect-option disabled" onClick={() => alert("WalletConnect support coming soon! Please use MetaMask.")}>
              <div className="mz-option-logo">🌐</div>
              <div className="mz-option-meta">
                <span className="mz-option-name">WalletConnect</span>
                <span className="mz-option-desc">Scan with mobile wallet</span>
              </div>
              <span className="mz-option-arrow">→</span>
            </button>

            <button className="mz-connect-option disabled" onClick={() => alert("Coinbase Wallet support coming soon! Please use MetaMask.")}>
              <div className="mz-option-logo">🛡️</div>
              <div className="mz-option-meta">
                <span className="mz-option-name">Coinbase Wallet</span>
                <span className="mz-option-desc">Connect using Coinbase extension</span>
              </div>
              <span className="mz-option-arrow">→</span>
            </button>
            
            <p className="mz-connect-disclaimer">
              By connecting your wallet, you agree to VaultiX's <a href="#">Terms of Service</a> & <a href="#">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wallet-shell">
      <div className="mz-header">
        <div className="mz-logo-area">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 50 L85 15" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" />
              <path d="M50 50 L85 85" stroke="var(--primary)" strokeWidth="10" strokeLinecap="round" />
              <path d="M50 15 A 35 35 0 0 0 15 50 A 35 35 0 0 0 50 85" stroke="var(--primary)" strokeWidth="8" strokeLinecap="round" />
              <rect x="8" y="32" width="6" height="36" rx="3" fill="var(--primary)" />
              <circle cx="50" cy="50" r="14" stroke="var(--primary)" strokeWidth="6" fill="var(--bg-shell)" />
              <circle cx="50" cy="50" r="5" fill="var(--primary)" />
            </svg>
            <div className="mz-title-text" style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '18px', fontWeight: '800', letterSpacing: '0.5px', color: 'var(--text-primary)' }}>
              Vaulti<span style={{ color: 'var(--primary)' }}>X</span>
            </div>
          </div>

          <div className="header-nav-container">
            {navItems.map(item => {
              const translatedLabel = 
                item.label === 'Home' ? t('dashboard') :
                item.label === 'Activity' ? t('activity') :
                item.label === 'Settings' ? t('settings') :
                item.label === 'Contact' ? t('supportHelp') : item.label;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`header-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  title={translatedLabel}
                >
                  {item.icon}
                  <span>{translatedLabel}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mz-header-right">
          {/* Notifications Button & Dropdown */}
          <div className="notif-dropdown-container" ref={notifRef}>
            <button 
              className={`notif-btn ${showNotifications ? 'active' : ''}`} 
              onClick={handleToggleNotifications}
              title="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {showNotifications && (
              <div className="notif-dropdown">
                <div className="notif-dropdown-header">
                  <h3>Notifications</h3>
                  {notifications.length > 0 && (
                    <button 
                      className="notif-clear-btn"
                      onClick={() => setNotifications([])}
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <div className="notif-dropdown-list">
                  {notifications.length === 0 ? (
                    <div className="notif-empty-state">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className="notif-item">
                        <div className="notif-item-header">
                          <span className="notif-item-title">{notif.title}</span>
                          <span className="notif-item-time">{notif.time}</span>
                        </div>
                        <p className="notif-item-msg">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mz-content">
        <Outlet />
      </div>
    </div>
  );
}
