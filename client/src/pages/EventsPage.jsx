import React, { useState, useEffect } from 'react';
import { getAllEvents } from '../api/events';
import EventCard from '../components/EventCard';
import './EventsPage.css';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getAllEvents();
        setEvents(data);
      } catch (error) {
        console.error('Error fetching events:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <div className="loading-state">Loading Events...</div>;

  return (
    <div className="events-page fade-in">
      <div className="events-header">
        <h1>Upcoming Events</h1>
        <p className="subtitle">Discover and book tickets for internal department events.</p>
      </div>

      <div className="events-grid">
        {events.length > 0 ? (
          events.map(event => (
            <EventCard key={event.id} event={event} />
          ))
        ) : (
          <div className="no-events">No upcoming events found.</div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
