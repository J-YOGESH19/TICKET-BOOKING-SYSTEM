import React, { useState, useEffect } from 'react';
import { getMyBookings, cancelBooking } from '../api/bookings';
import './MyBookingsPage.css';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchBookings = async () => {
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) return;
    
    setActionLoading(id);
    try {
      await cancelBooking(id);
      await fetchBookings(); // Refresh data
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="loading-state">Loading Your Bookings...</div>;

  return (
    <div className="bookings-page fade-in">
      <div className="bookings-header">
        <h1>My Bookings</h1>
        <p className="subtitle">Manage all your event tickets.</p>
      </div>

      {bookings.length > 0 ? (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Event</th>
                <th>Date & Time</th>
                <th>Tickets</th>
                <th>Total Paid</th>
                <th>Status</th>
                <th>QR Code</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id}>
                  <td style={{ fontFamily: 'monospace' }}>#{booking.id}</td>
                  <td style={{ fontWeight: 600 }}>{booking.event_name}</td>
                  <td>{new Date(booking.event_date).toLocaleDateString()} @ {booking.event_time}</td>
                  <td>{booking.num_tickets}</td>
                  <td>₹{booking.total_amount}</td>
                  <td>
                    <span className={`status-pill ${booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    {booking.status === 'confirmed' && booking.qr_code ? (
                      <img src={booking.qr_code} alt="QR" style={{ width: '48px', height: '48px', borderRadius: '4px', border: '1px solid #ddd' }} />
                    ) : (
                      <span style={{ color: '#888', fontSize: '0.8rem' }}>N/A</span>
                    )}
                  </td>
                  <td>
                    {booking.status === 'confirmed' && (
                      <button 
                        className="btn-danger-outline" 
                        onClick={() => handleCancel(booking.id)}
                        disabled={actionLoading === booking.id}
                      >
                        {actionLoading === booking.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-events">You have no bookings yet.</div>
      )}
    </div>
  );
};

export default MyBookingsPage;
