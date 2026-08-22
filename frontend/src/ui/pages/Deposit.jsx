import React, { useState } from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ArrowDownLeft } from 'lucide-react';
import './Send.css';

export default function Deposit() {
  const { userBalance, currentNetwork, isContractReady, deposit, isBusy } = useWallet();
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState(1);

  const handleConfirm = async () => {
    if (!isContractReady) return alert('Deploy or import a smart wallet first');
    if (!amount || Number(amount) <= 0) return alert('Enter an amount');
    const success = await deposit(amount);
    if (success) setStep(2);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <ArrowLeft className="back-icon" onClick={() => navigate(-1)} />
        <h2>Buy / Deposit</h2>
        <div style={{ width: 24 }}></div>
      </div>

      {step === 1 && (
        <div className="form-container fade-in">
          <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 0 }}>
            Send ETH from your connected MetaMask account into the smart wallet using the contract <code>deposit()</code> function.
          </p>

          <div className="input-group">
            <label>From (MetaMask)</label>
            <div className="select-box">
              <span>Available: {userBalance} ETH</span>
            </div>
          </div>

          <div className="input-group">
            <label>Amount</label>
            <div className="amount-input-wrapper">
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <span className="currency-suffix">ETH</span>
            </div>
          </div>

          <div className="input-group">
            <label>Network</label>
            <div className="static-box">{currentNetwork}</div>
          </div>

          <button className="primary-btn mt-auto" onClick={handleConfirm} disabled={isBusy}>
            {isBusy ? 'Depositing...' : 'Deposit ETH'}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="success-container fade-in">
          <CheckCircle size={64} color="#10b981" />
          <h3>Deposit confirmed</h3>
          <p>{amount} ETH was added to your smart wallet via deposit().</p>
          <button className="primary-btn mt-auto" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
}
