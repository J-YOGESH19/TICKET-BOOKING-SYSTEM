import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import './AuthPages.css'; // Just to reuse safe styles

const QRScannerPage = () => {
  const [scanResult, setScanResult] = useState(null);
  const [ticketData, setTicketData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'reader',
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scanner.render(onScanSuccess, onScanFailure);

    function onScanSuccess(decodedText, decodedResult) {
      if (!loading) {
        scanner.pause();
        verifyScannedTicket(decodedText, scanner);
      }
    }

    function onScanFailure(error) {
      // ignore
    }

    return () => {
      scanner.clear().catch(error => console.error("Failed to clear html5QrcodeScanner. ", error));
    };
  }, []);

  const verifyScannedTicket = async (qrDataString, scanner) => {
    setLoading(true);
    setScanResult(null);
    setTicketData(null);
    setError('');

    try {
      const token = localStorage.getItem('token');
      // POST data to verification endpoint
      const response = await axios.post('http://localhost:5000/api/bookings/verify-ticket', {
        qr_data: qrDataString
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.valid) {
        setScanResult('success');
        setTicketData(response.data.ticket);
      }
    } catch (err) {
      setScanResult('error');
      setError(err.response?.data?.message || 'Invalid or Corrupted QR Code');
    } finally {
      setLoading(false);
      setTimeout(() => {
        scanner.resume();
      }, 5000); // Wait 5 seconds before resuming
    }
  };

  return (
    <div className="auth-container fade-in" style={{ padding: '24px' }}>
      <div className="auth-card" style={{ maxWidth: '600px', width: '100%' }}>
        <h2>Ticket Scanner</h2>
        <p className="auth-subtitle">Scan attendee e-tickets for verification.</p>
        
        <div id="reader" style={{ width: '100%', marginBottom: '24px' }}></div>
        
        {loading && <div style={{ textAlign: 'center' }}>Verifying...</div>}

        {scanResult === 'success' && ticketData && (
          <div className="toast toast-success" style={{ textAlign: 'left', background: 'var(--success)', color: 'white' }}>
            <h3 style={{ margin: '0 0 12px 0' }}>✅ VALID TICKET</h3>
            <p><strong>Name:</strong> {ticketData.user_name}</p>
            <p><strong>Email:</strong> {ticketData.user_email}</p>
            <p><strong>Event:</strong> {ticketData.event_name}</p>
            <p><strong>Tickets:</strong> {ticketData.num_tickets}</p>
            <p><strong>Status:</strong> {ticketData.status.toUpperCase()}</p>
          </div>
        )}

        {scanResult === 'error' && (
          <div className="toast toast-error">
            <h3>❌ INVALID TICKET</h3>
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScannerPage;
