import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useWallet } from '../../ux/context/WalletContext';
import { Home, Activity, Settings, Bell, Mail } from 'lucide-react';
import './Layout.css';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isContractReady, ensureDeployed, isLocked } = useWallet();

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
          <img src="/logo.png" alt="Mind Zen Logo" className="mz-logo-img" />
          <div className="mz-title-text">Mind Zen Wallet</div>

          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`header-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              title={item.label}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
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
