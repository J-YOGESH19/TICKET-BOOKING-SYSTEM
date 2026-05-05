import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { createOrder, verifyPayment } from '../api/bookings';
import MockPaymentModal from './MockPaymentModal';

const BookingForm = ({ event, onBookingSuccess }) => {
  const { user } = useContext(AuthContext);
  const [numTickets, setNumTickets] = useState(1);
  const [totalCost, setTotalCost] = useState(event.price);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingOrderData, setPendingOrderData] = useState(null);

  useEffect(() => {
    setTotalCost(numTickets * event.price);
  }, [numTickets, event.price]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in to book a ticket');
      return;
    }
    
    setError('');
    setLoading(true);

    try {
      // 1. Create order
      const orderData = await createOrder({
        event_id: event.id,
        num_tickets: parseInt(numTickets)
      });

      if (orderData.isMock) {
        // Fallback or Test Mode: Show Professional UPI Modal
        setPendingOrderData(orderData);
        setShowPaymentModal(true);
        setLoading(false);
        return;
      }

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'mock_key',
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Ticket Booking Platform",
        description: `Booking tickets`,
        order_id: orderData.order_id,
        handler: async function (response) {
          try {
            const paymentData = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              event_id: event.id,
              num_tickets: parseInt(numTickets),
              isMock: false
            });
            onBookingSuccess({ ...paymentData, num_tickets: numTickets, total_amount: totalCost });
          } catch (verifyErr) {
            setError(verifyErr.response?.data?.message || 'Payment Verification Failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#4A90E2"
        }
      };

      const windowRazorpay = new window.Razorpay(options);
      windowRazorpay.on('payment.failed', function (response){
        setError(`Payment failed! Reason: ${response.error.description}`);
      });
      windowRazorpay.open();
      setLoading(false); // Enable the button again quickly
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate booking flow');
      setLoading(false);
    }
  };

  const handleMockPaymentSuccess = async () => {
    setShowPaymentModal(false);
    setLoading(true);
    try {
      const paymentData = await verifyPayment({
        event_id: event.id,
        num_tickets: parseInt(numTickets),
        isMock: true
      });
      setLoading(false);
      onBookingSuccess({ ...paymentData, num_tickets: numTickets, total_amount: totalCost });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment Verification Failed');
      setLoading(false);
    }
  };

  return (
    <div className="booking-form-card">
      <h3>Book Tickets</h3>
      
      {error && <div className="toast toast-error" style={{marginBottom: '16px'}}>{error}</div>}
      
      {!user ? (
        <div className="toast toast-warning">Please login to book tickets.</div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Name</label>
            <input type="text" className="input-base" value={user.name} disabled />
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="input-base" value={user.email} disabled />
          </div>
          
          <div className="form-group">
            <label>Department</label>
            <input type="text" className="input-base" value={user.department} disabled />
          </div>

          <div className="form-group">
            <label>Number of Tickets</label>
            <input 
              type="number" 
              className="input-base" 
              min="1" 
              max={Math.min(10, event.available_tickets)}
              value={numTickets} 
              onChange={(e) => setNumTickets(e.target.value)} 
              required 
            />
          </div>

          <div className="live-cost" style={{ fontSize: '1.2rem', fontWeight: 'bold', margin: '12px 0' }}>
            Total Cost: <span style={{ color: 'var(--primary)' }}>₹{Number(totalCost).toFixed(2)}</span>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading || event.available_tickets < 1}
          >
            {loading ? 'Processing...' : (event.available_tickets < 1 ? 'Sold Out' : 'Confirm Booking')}
          </button>
        </form>
      )}

      {showPaymentModal && (
        <MockPaymentModal 
          amount={totalCost} 
          onClose={() => {
            setShowPaymentModal(false);
            setPendingOrderData(null);
          }}
          onSuccess={handleMockPaymentSuccess}
        />
      )}
    </div>
  );
};

export default BookingForm;
