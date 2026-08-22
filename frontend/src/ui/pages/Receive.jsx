import React from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Share, QrCode } from 'lucide-react';
import './Send.css';

export default function Receive() {
  const { contractAddress, currentNetwork } = useWallet();
  const navigate = useNavigate();

  const handleCopy = () => {
    navigator.clipboard.writeText(contractAddress);
    alert('Address copied!');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <ArrowLeft className="back-icon" onClick={() => navigate(-1)} />
        <h2>Receive</h2>
        <div style={{width: 24}}></div>
      </div>

      <div className="form-container fade-in" style={{alignItems: 'center', marginTop: '20px'}}>
        <div style={{background: '#fff', padding: '16px', borderRadius: '16px', marginBottom: '24px'}}>
          <QrCode size={180} color="#000" />
        </div>

        <div className="static-box" style={{textAlign: 'center', wordBreak: 'break-all', marginBottom: '24px'}}>
          {contractAddress}
        </div>

        <div className="action-row" style={{width: '100%', gap: '16px'}}>
          <button className="secondary-btn" onClick={handleCopy} style={{display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center'}}>
            <Copy size={18} /> Copy
          </button>
          <button className="secondary-btn" style={{display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center'}}>
            <Share size={18} /> Share
          </button>
        </div>

        <div className="input-group" style={{width: '100%', marginTop: '32px'}}>
          <label>Network</label>
          <div className="select-box">
            <span>{currentNetwork}</span>
          </div>
        </div>
        
        <p style={{color: '#a78bfa', fontSize: '13px', textAlign: 'center'}}>
          Send only ETH or supported tokens to this address on {currentNetwork}. Incoming ETH hits the contract receive() function.
        </p>

        <button className="primary-btn" style={{marginTop: 16}} onClick={() => navigate('/deposit')}>
          Deposit from MetaMask
        </button>
      </div>
    </div>
  );
}
