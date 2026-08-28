import React, { useState } from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { ArrowUpRight, ArrowDownLeft, FileCode2, Repeat } from 'lucide-react';
import TransactionDetailModal from '../components/TransactionDetailModal';
import './Home.css';

export default function ActivityPage() {
  const { activities } = useWallet();
  const [filter, setFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);

  const getIcon = (type) => {
    switch(type) {
      case 'send': return <ArrowUpRight size={18} color="#f87171" />;
      case 'receive': return <ArrowDownLeft size={18} color="#10b981" />;
      case 'swap': return <Repeat size={18} color="#c084fc" />;
      default: return <FileCode2 size={18} color="#60a5fa" />;
    }
  };

  const filtered = activities.filter((act) => {
    if (filter === 'sent') return act.type === 'send' || act.type === 'swap';
    if (filter === 'received') return act.type === 'receive';
    return true;
  });

  return (
    <div className="page-container fade-in">
      <h2 style={{color: '#fff', marginBottom: '24px', marginTop: 0}}>Activity</h2>

      <div className="tabs" style={{marginBottom: '24px'}}>
        {[
          { id: 'all', label: 'All' },
          { id: 'sent', label: 'Sent' },
          { id: 'received', label: 'Received' },
        ].map((tab) => (
          <div
            key={tab.id}
            className={`tab ${filter === tab.id ? 'active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </div>
        ))}
      </div>

      <div className="activity-list">
        {filtered.length === 0 ? (
          <p style={{color: '#9ca3af', textAlign: 'center', marginTop: '20px'}}>No activities yet.</p>
        ) : (
          filtered.map(act => (
          <div key={act.id} className="activity-item" style={{cursor: 'pointer'}} onClick={() => setSelectedTx(act)}>
            <div className="activity-left">
              <div className="activity-icon" style={{position: 'relative'}}>
                {getIcon(act.type)}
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
            <div className="activity-details" style={{alignItems: 'flex-end'}}>
              <span className="activity-amount">{act.amount}</span>
              <span style={{fontSize: 12, color: '#10b981'}}>{act.status}</span>
            </div>
          </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <TransactionDetailModal 
        isOpen={!!selectedTx} 
        onClose={() => setSelectedTx(null)} 
        activity={selectedTx} 
      />
    </div>
  );
}
