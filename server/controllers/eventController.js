const pool = require('../config/db');

const getAllEvents = async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events ORDER BY date ASC');
    res.status(200).json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving events' });
  }
};

const getSingleEvent = async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (events.length === 0) return res.status(404).json({ message: 'Event not found' });
    res.status(200).json(events[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving event' });
  }
};

const createEvent = async (req, res) => {
  const { name, department, date, time, venue, price, total_tickets, description } = req.body;
  try {
    await pool.query(
      `INSERT INTO events (name, department, date, time, venue, price, total_tickets, available_tickets, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, department, date, time, venue, price, total_tickets, total_tickets, description]
    );
    res.status(201).json({ message: 'Event created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating event' });
  }
};

const updateEvent = async (req, res) => {
  const { name, department, date, time, venue, price, description } = req.body;
  try {
    await pool.query(
      `UPDATE events SET name = ?, department = ?, date = ?, time = ?, venue = ?, price = ?, description = ? WHERE id = ?`,
      [name, department, date, time, venue, price, description, req.params.id]
    );
    res.status(200).json({ message: 'Event updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating event' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
};

module.exports = { getAllEvents, getSingleEvent, createEvent, updateEvent, deleteEvent };
