import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSingleEvent } from '../api/events';
import BookingForm from '../components/BookingForm';
import TicketConfirmation from '../components/TicketConfirmation';
import ProgressBar from '../components/ProgressBar';
import CountdownTimer from '../components/CountdownTimer';
import './EventDetailPage.css';

const EventDetailPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await getSingleEvent(id);
        setEvent(data);
      } catch (error) {
        console.error('Error fetching event details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, bookingData]);

  if (loading) return <div className="loading-state">Loading Event Details...</div>;
  if (!event) return <div className="no-events">Event not found.</div>;

  const lat = Number(event.latitude) || 28.6139;
  const lng = Number(event.longitude) || 77.2090;
  const mapQuery = (event.latitude && event.longitude) 
    ? `${lat},${lng}` 
    : encodeURIComponent(event.venue || 'India');

  return (
    <div className="event-detail-page fade-in">
      {!bookingData ? (
        <div className="event-detail-grid">
          <div className="event-detail-info">
            <Link to="/" className="back-link">← Back to Events</Link>
            <div className="event-badge" style={{ display: 'inline-block', marginBottom: '16px', background: 'var(--primary)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
              {event.department}
            </div>
            <h1 className="event-detail-title">{event.name}</h1>
            
            <div className="event-detail-meta">
              <p><strong>Date & Time:</strong> {new Date(event.date).toLocaleDateString()} @ {event.time}</p>
              <p><strong>Venue:</strong> {event.venue}</p>
              <p><strong>Price:</strong> <span style={{ color: 'var(--primary)', fontSize: '1.2rem', fontWeight: 'bold' }}>₹{event.price}</span></p>
            </div>
            
            <div className="event-detail-desc">
              <h3>About This Event</h3>
              <p>{event.description || 'No description provided.'}</p>
            </div>

            <div className="event-detail-map" style={{ marginTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h3>Event Location</h3>
                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '4px 12px' }}
                >
                  Get Directions
                </a>
              </div>
              
              <iframe
                title="Event Location Map"
                width="100%"
                height="250"
                style={{ border: 0, borderRadius: '8px' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${mapQuery}&zoom=14`}
                allowFullScreen
              ></iframe>
            </div>

            <div className="event-detail-status">
              <CountdownTimer date={event.date} time={event.time} />
              <div style={{ marginTop: '16px' }}>
                <ProgressBar total={event.total_tickets} available={event.available_tickets} />
              </div>
            </div>
          </div>
          
          <div className="event-detail-booking">
            <BookingForm 
              event={event} 
              onBookingSuccess={(data) => setBookingData(data)} 
            />
          </div>
        </div>
      ) : (
        <div className="success-state fade-in">
          <h2>🎉 Booking Confirmed!</h2>
          <p>Your tickets have been successfully booked.</p>
          <TicketConfirmation 
            booking={{ 
              id: bookingData.booking_id ? `TKT-${bookingData.booking_id}` : 'TKT-' + Math.floor(Math.random() * 1000000), 
              num_tickets: bookingData.num_tickets, 
              total_amount: bookingData.total_amount, 
              status: 'confirmed',
              qr_code: bookingData.qr_code
            }} 
            event={event} 
          />
          <Link to="/my-bookings" className="btn-secondary" style={{ marginTop: '24px', display: 'inline-block' }}>
            View All My Bookings
          </Link>
        </div>
      )}
    </div>
  );
};

export default EventDetailPage;
