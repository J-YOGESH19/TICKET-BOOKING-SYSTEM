import React, { useRef } from 'react';
import './TicketConfirmation.css';

const TicketConfirmation = ({ booking, event }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="ticket-confirmation-wrapper fade-in">
      <div className="ticket-card printable-ticket">
        
        <div className="ticket-left">
          <div className="ticket-header-strip"></div>
          <div className="ticket-body">
            <h2 className="ticket-title">{event.name}</h2>
            <div className="ticket-badge">{event.department}</div>
            
            <div className="ticket-details-grid">
              <div>
                <p className="ticket-label">Date</p>
                <p className="ticket-value">{new Date(event.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="ticket-label">Time</p>
                <p className="ticket-value">{event.time}</p>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <p className="ticket-label">Venue</p>
                <p className="ticket-value">{event.venue}</p>
              </div>
              <div>
                <p className="ticket-label">Admit</p>
                <p className="ticket-value">{booking.num_tickets} person(s)</p>
              </div>
              <div>
                <p className="ticket-label">Amount</p>
                <p className="ticket-value">₹{booking.total_amount}</p>
              </div>
            </div>
            
            <p className="ticket-booking-id">Booking ID: {booking.id}</p>
          </div>
        </div>

        <div className="ticket-divider"></div>

        <div className="ticket-right">
          <div className="qr-placeholder" style={{ background: 'transparent' }}>
            {booking.qr_code ? (
              <img src={booking.qr_code} alt="Ticket QR" style={{ width: '100%', height: '100%' }} />
            ) : (
              <div>SCAN ME</div>
            )}
          </div>
          <p className="ticket-status">{booking.status === 'confirmed' ? 'VALID' : 'CANCELLED'}</p>
        </div>
      </div>
      
      <button className="btn-primary print-btn" onClick={handlePrint} style={{ marginTop: '24px' }}>
        Download / Print Ticket
      </button>
    </div>
  );
};

export default TicketConfirmation;
