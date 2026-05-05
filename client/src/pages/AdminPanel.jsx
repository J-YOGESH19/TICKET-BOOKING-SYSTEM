import React, { useState, useEffect } from 'react';
import { getAllEvents, createEvent, deleteEvent } from '../api/events';
import { getAllBookings } from '../api/bookings';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('events'); // events or bookings
  const [events, setEvents] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', department: '', date: '', time: '', venue: '', price: '', total_tickets: '', description: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [eventsData, bookingsData] = await Promise.all([getAllEvents(), getAllBookings()]);
      setEvents(eventsData);
      setAllBookings(bookingsData);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalRevenue = allBookings.reduce((sum, b) => b.status === 'confirmed' ? sum + Number(b.total_amount) : sum, 0);
  const totalTicketsSold = allBookings.reduce((sum, b) => b.status === 'confirmed' ? sum + b.num_tickets : sum, 0);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      await createEvent(formData);
      setIsModalOpen(false);
      setFormData({ name: '', department: '', date: '', time: '', venue: '', price: '', total_tickets: '', description: '' });
      fetchData();
    } catch (error) {
      alert('Error creating event');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Deleting an event might cause foreign key constraints if it has bookings. Ensure it is safe to delete.')) return;
    try {
      await deleteEvent(id);
      fetchData();
    } catch (error) {
      alert('Error deleting event (likely has active bookings)');
    }
  };

  return (
    <div className="admin-panel fade-in">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value">{events.length}</div>
          <div className="stat-label">Total Events</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalTicketsSold}</div>
          <div className="stat-label">Total Tickets Sold</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{totalRevenue.toFixed(2)}</div>
          <div className="stat-label">Total Revenue</div>
        </div>
      </div>

      <div className="admin-body">
        <div className="admin-tabs">
          <button className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`} onClick={() => setActiveTab('events')}>Manage Events</button>
          <button className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>All Bookings</button>
        </div>

        <div className="tab-content fade-in">
          {activeTab === 'events' && (
            <div>
              <div className="tab-header">
                <h2>Events</h2>
                <button className="btn-primary" style={{ width: 'auto' }} onClick={() => setIsModalOpen(true)}>+ Add New Event</button>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Event Name</th>
                      <th>Department</th>
                      <th>Date</th>
                      <th>Price</th>
                      <th>Sold/Total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(event => (
                      <tr key={event.id}>
                        <td>{event.name}</td>
                        <td>{event.department}</td>
                        <td>{new Date(event.date).toLocaleDateString()}</td>
                        <td>₹{event.price}</td>
                        <td>{event.total_tickets - event.available_tickets} / {event.total_tickets}</td>
                        <td>
                          <button className="btn-danger-outline" onClick={() => handleDeleteEvent(event.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              <div className="tab-header">
                <h2>All User Bookings</h2>
              </div>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Email</th>
                      <th>Event</th>
                      <th>Tickets</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>{b.user_name}</td>
                        <td>{b.user_email}</td>
                        <td>{b.event_name}</td>
                        <td>{b.num_tickets}</td>
                        <td>₹{b.total_amount}</td>
                        <td>
                          <span className={`status-pill ${b.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Event Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content fade-in">
            <h2>Create New Event</h2>
            <form onSubmit={handleAddEvent} className="auth-form" style={{ marginTop: '24px' }}>
              <div className="form-group">
                <label>Event Name</label>
                <input type="text" name="name" className="input-base" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input type="text" name="department" className="input-base" value={formData.department} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" name="date" className="input-base" value={formData.date} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" name="time" className="input-base" value={formData.time} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Venue</label>
                <input type="text" name="venue" className="input-base" value={formData.venue} onChange={handleInputChange} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" step="0.01" name="price" className="input-base" value={formData.price} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Total Tickets</label>
                  <input type="number" name="total_tickets" className="input-base" value={formData.total_tickets} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" className="input-base" rows="3" value={formData.description} onChange={handleInputChange} />
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button type="submit" className="btn-primary">Save Event</button>
                <button type="button" className="btn-secondary" style={{ width: '100%' }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
