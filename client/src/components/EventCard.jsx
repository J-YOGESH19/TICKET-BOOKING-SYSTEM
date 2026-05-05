import React from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import CountdownTimer from './CountdownTimer';
import './EventCard.css';

const EventCard = ({ event }) => {
  const hashString = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return hash;
  };
  
  const colors = ['#6C63FF', '#FF6584', '#43E97B', '#F6C90E', '#9B51E0'];
  const badgeColor = colors[Math.abs(hashString(event.department)) % colors.length];

  return (
    <div className="event-card fade-in">
      <div className="event-badge" style={{ backgroundColor: badgeColor }}>
        {event.department}
      </div>
      <h3 className="event-title">{event.name}</h3>
      <div className="event-info">
        <p>📅 {new Date(event.date).toLocaleDateString()} @ {event.time}</p>
        <p>📍 {event.venue}</p>
      </div>
      
      <div className="event-price">₹{event.price}</div>
      
      <ProgressBar total={event.total_tickets} available={event.available_tickets} />
      <CountdownTimer date={event.date} time={event.time} />
      
      <Link to={`/events/${event.id}`} className="event-link-btn btn-primary" style={{ display: 'block', textAlign: 'center', marginTop: '16px', textDecoration: 'none' }}>
        View Details
      </Link>
    </div>
  );
};

export default EventCard;
