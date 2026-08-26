import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useWallet } from '../../ux/context/WalletContext';
import { Home, Activity, Settings, Bell, Mail } from 'lucide-react';
import './Layout.css';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isContractReady, ensureDeployed, isLocked, t } = useWallet();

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

  return (
    <div className="wallet-shell">
      <div className="mz-header">
        <div className="mz-logo-area">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 50 L85 15" stroke="white" strokeWidth="10" strokeLinecap="round" />
              <path d="M50 50 L85 85" stroke="white" strokeWidth="10" strokeLinecap="round" />
              <path d="M50 15 A 35 35 0 0 0 15 50 A 35 35 0 0 0 50 85" stroke="white" strokeWidth="8" strokeLinecap="round" />
              <rect x="8" y="32" width="6" height="36" rx="3" fill="white" />
              <rect x="6" y="38" width="10" height="4" fill="white" />
              <rect x="6" y="58" width="10" height="4" fill="white" />
              <circle cx="50" cy="50" r="14" stroke="white" strokeWidth="6" fill="#121212" />
              <circle cx="50" cy="50" r="5" fill="white" />
              <line x1="50" y1="30" x2="50" y2="36" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="50" y1="64" x2="50" y2="70" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="30" y1="50" x2="36" y2="50" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="64" y1="50" x2="70" y2="50" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="36" y1="36" x2="40" y2="40" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="60" y1="60" x2="64" y2="64" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="60" y1="36" x2="56" y2="40" stroke="white" strokeWidth="4" strokeLinecap="round" />
              <line x1="36" y1="60" x2="32" y2="64" stroke="white" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div className="mz-title-text" style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '18px', fontWeight: '800', letterSpacing: '0.5px' }}>
              Vaulti<span style={{ color: '#3b82f6' }}>X</span>
            </div>
          </div>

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
