import React, { useState } from 'react';
import { useWallet } from '../../ux/context/WalletContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ShieldAlert } from 'lucide-react';
import './Send.css';

export default function Send() {
  const { currentNetwork, contractBalance, tokens, executeSend, isContractReady, isBusy, isLocked, threshold, nonce, owners } = useWallet();
  const navigate = useNavigate();

  const [asset, setAsset] = useState('ETH');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const selectedToken = tokens.find((t) => t.address === asset);
  const symbol = selectedToken?.symbol || 'ETH';
  const balance = selectedToken ? selectedToken.balance : contractBalance;

  const handleReview = () => {
    if (!isContractReady) return alert('Deploy or import a smart wallet first');
    if (isLocked) return alert('Wallet is locked');
    if (!recipient || !amount) return alert('Please enter details');
    setStep(2);
  };

  const handleConfirm = async () => {
    setIsLoading(true);
    const success = await executeSend(recipient, amount, asset === 'ETH' ? null : asset);
    setIsLoading(false);
    if (success) setStep(3);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <ArrowLeft className="back-icon" onClick={() => navigate(-1)} />
        <h2>Send</h2>
        <div style={{width: 24}}></div>
      </div>

      {step === 1 && (
        <div className="form-container fade-in">
          <div className="input-group">
            <label>Asset</label>
            <select
              className="select-box"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              style={{ appearance: 'none' }}
            >
              <option value="ETH">ETH — {contractBalance}</option>
              {tokens.map((t) => (
                <option key={t.address} value={t.address}>
                  {t.symbol} — {t.balance}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label>Recipient</label>
            <input
              type="text"
              placeholder="0x..."
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Amount</label>
            <div className="amount-input-wrapper">
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
              <span className="currency-suffix">{symbol}</span>
            </div>
            <div className="balance-hint" style={{ marginTop: 8 }}>Balance: {balance}</div>
          </div>

          <div className="input-group">
            <label>Network</label>
            <div className="static-box">{currentNetwork}</div>
          </div>

          <p className="user-op-hint">
            Safe execTransaction + EIP-712 sign · nonce {nonce} · {threshold}-of-{owners.length || 1} sigs required
          </p>

          <button className="primary-btn mt-auto" onClick={handleReview}>
            Review Transaction
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="review-container fade-in">
          <div className="ai-security-card">
            <div className="ai-header">
              <ShieldAlert size={20} color="#f59e0b" />
              <span>Review</span>
            </div>
            <p className="ai-desc">
              Sending <strong>{amount} {symbol}</strong> from the smart wallet.
              Only the owner can confirm this transaction.
            </p>
          </div>

          <div className="tx-summary">
            <div className="summary-row">
              <span>To</span>
              <span className="highlight-text">{recipient.substring(0,6)}...{recipient.substring(recipient.length-4)}</span>
            </div>
            <div className="summary-row">
              <span>Amount</span>
              <span className="highlight-text">{amount} {symbol}</span>
            </div>
            <div className="summary-row">
              <span>Network</span>
              <span>{currentNetwork}</span>
            </div>
            <div className="summary-row">
              <span>Contract fn</span>
              <span>execTransaction (EIP-712)</span>
            </div>
          </div>

          <div className="action-row" style={{marginTop: 'auto'}}>
            <button className="secondary-btn" onClick={() => setStep(1)} disabled={isLoading || isBusy}>Cancel</button>
            <button className="primary-btn" onClick={handleConfirm} disabled={isLoading || isBusy}>
              {isLoading || isBusy ? "Sending..." : "Confirm Send"}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="success-container fade-in">
          <CheckCircle size={64} color="#10b981" />
          <h3>{threshold > 1 ? "Transaction proposed" : "Transaction sent"}</h3>
          <p>
            {threshold > 1
              ? "The proposal was saved. Switch accounts to sign and execute it in the Pending tab."
              : "The smart wallet executed the transfer on-chain."}
          </p>
          <button className="primary-btn mt-auto" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
}
