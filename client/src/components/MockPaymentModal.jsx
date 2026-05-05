import React, { useState } from 'react';
import './MockPaymentModal.css';

const MockPaymentModal = ({ amount, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('qr');
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = () => {
    if (activeTab === 'upi' && !upiId.includes('@')) {
      alert('Please enter a valid UPI ID (e.g. name@ybl)');
      return;
    }

    setIsProcessing(true);
    
    // Simulate network request and payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      
      // Call success callback after showing the checkmark for a moment
      setTimeout(() => {
        onSuccess();
      }, 1500);
    }, 2000);
  };

  // Generate a mock UPI URL for the QR code
  const upiUrl = encodeURIComponent(`upi://pay?pa=mockmerchant@upi&pn=Ticket%20Booking&am=${amount}&cu=INR`);
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${upiUrl}`;

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="payment-header">
          <button className="close-btn" onClick={onClose} disabled={isProcessing || isSuccess}>×</button>
          <h3>Secure UPI Payment</h3>
          <div className="payment-amount">₹{amount.toFixed(2)}</div>
        </div>

        <div className="payment-body">
          {isSuccess ? (
            <div className="success-animation">
              <div className="checkmark-circle">
                <span className="checkmark">✓</span>
              </div>
              <div className="success-text">Payment Successful!</div>
            </div>
          ) : (
            <>
              <div className="payment-tabs">
                <div 
                  className={`payment-tab ${activeTab === 'qr' ? 'active' : ''}`}
                  onClick={() => setActiveTab('qr')}
                >
                  Scan QR Code
                </div>
                <div 
                  className={`payment-tab ${activeTab === 'upi' ? 'active' : ''}`}
                  onClick={() => setActiveTab('upi')}
                >
                  Enter UPI ID
                </div>
              </div>

              {activeTab === 'qr' ? (
                <div className="qr-section">
                  <p style={{marginBottom: '15px', color: '#555', fontSize: '0.9rem'}}>Scan with any UPI App (GPay, PhonePe, Paytm)</p>
                  <div className="qr-code-container">
                    <img src={qrCodeUrl} alt="UPI QR Code" />
                  </div>
                  <button className="pay-btn" onClick={handlePayment} disabled={isProcessing}>
                    {isProcessing ? (
                      <><span className="spinner"></span> Processing...</>
                    ) : (
                      'Simulate Payment from App'
                    )}
                  </button>
                </div>
              ) : (
                <div className="upi-section">
                  <div className="upi-input-group">
                    <label>UPI ID / VPA</label>
                    <input 
                      type="text" 
                      className="upi-input" 
                      placeholder="e.g. username@okaxis" 
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                  </div>
                  <p style={{marginBottom: '20px', color: '#777', fontSize: '0.85rem', textAlign: 'center'}}>
                    A payment request will be sent to your UPI app.
                  </p>
                  <button className="pay-btn" onClick={handlePayment} disabled={isProcessing || !upiId}>
                    {isProcessing ? (
                      <><span className="spinner"></span> Requesting...</>
                    ) : (
                      `Pay ₹${amount.toFixed(2)}`
                    )}
                  </button>
                </div>
              )}
              
              <div style={{marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px'}}>
                 <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" height="20" />
                 <span style={{color: '#aaa', fontSize: '0.8rem'}}>Secured by UPI</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MockPaymentModal;
