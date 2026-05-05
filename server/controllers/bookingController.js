const pool = require('../config/db');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const QRCode = require('qrcode');
const { sendConfirmationEmail } = require('../utils/emailService');

const razorpay = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'mock_rp_id') ? new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
}) : null;

const createOrder = async (req, res) => {
  const { event_id, num_tickets } = req.body;
  const user_id = req.user.id;

  const connection = await pool.getConnection();
  try {
     const [events] = await connection.query('SELECT available_tickets, price FROM events WHERE id = ?', [event_id]);
     if (events.length === 0) return res.status(404).json({ message: 'Event not found' });
     const event = events[0];
     if (event.available_tickets < num_tickets) return res.status(400).json({ message: 'Not enough tickets' });

     const total_amount_inr = event.price * num_tickets;

     if (!razorpay) {
        return res.status(200).json({ 
          order_id: 'mock_order_' + Date.now(), 
          amount: total_amount_inr * 100,
          currency: 'INR',
          isMock: true
        });
     }

     const options = {
       amount: total_amount_inr * 100,
       currency: "INR",
       receipt: `receipt_order_${event_id}_${user_id}`
     };

     const order = await razorpay.orders.create(options);
     res.status(200).json({
       order_id: order.id,
       amount: order.amount,
       currency: order.currency,
       isMock: false
     });
  } catch (err) {
     console.error(err);
     res.status(500).json({ message: 'Razorpay order creation failed' });
  } finally {
     connection.release();
  }
};

const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, event_id, num_tickets, isMock } = req.body;
  const user_id = req.user.id;

  if (!isMock && razorpay) {
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                                    .update(body.toString())
                                    .digest('hex');
    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [events] = await connection.query('SELECT available_tickets, price FROM events WHERE id = ? FOR UPDATE', [event_id]);
    if (events.length === 0) throw new Error('Event not found');
    const event = events[0];
    if (event.available_tickets < num_tickets) throw new Error('Not enough tickets available');

    await connection.query('UPDATE events SET available_tickets = available_tickets - ? WHERE id = ?', [num_tickets, event_id]);

    const total_amount = event.price * num_tickets;
    const payment_id_to_store = isMock ? 'mock_pay_' + Date.now() : razorpay_payment_id;

    // Insert booking first to get the booking ID
    const [result] = await connection.query(
      'INSERT INTO bookings (user_id, event_id, num_tickets, total_amount, payment_id, payment_status) VALUES (?, ?, ?, ?, ?, ?)', 
      [user_id, event_id, num_tickets, total_amount, payment_id_to_store, 'completed']
    );

    const [userRows] = await connection.query('SELECT name, email FROM users WHERE id = ?', [user_id]);
    const user = userRows[0];

    // Fetch event name for the email
    const [eventRows] = await connection.query('SELECT name FROM events WHERE id = ?', [event_id]);
    const eventName = eventRows[0].name;

    // Generate QR Code containing human-readable verification data
    const ticketDataString = `🎟️ TICKET CONFIRMED\n------------------\nEvent: ${eventName}\nName: ${user.name}\nTickets: ${num_tickets}\nBooking ID: TKT-${result.insertId}`;
    const qrCodeBase64 = await QRCode.toDataURL(ticketDataString);

    // Update booking with QR code
    await connection.query('UPDATE bookings SET qr_code = ? WHERE id = ?', [qrCodeBase64, result.insertId]);

    // Trigger confirmation email
    sendConfirmationEmail(
      user.email,
      user.name,
      eventName,
      { num_tickets, total_amount },
      qrCodeBase64
    );

    await connection.commit();
    res.status(201).json({ message: 'Tickets booked successfully', booking_id: result.insertId, qr_code: qrCodeBase64 });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: error.message || 'Server error during booking' });
  } finally {
    connection.release();
  }
};

const getMyBookings = async (req, res) => {
  const user_id = req.user.id;
  try {
    const [bookings] = await pool.query(`
      SELECT b.id, b.num_tickets, b.total_amount, b.booking_date, b.status, b.qr_code, e.name as event_name, e.date as event_date, e.time as event_time, e.venue as event_venue
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `, [user_id]);
    res.status(200).json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving your bookings' });
  }
};

const cancelBooking = async (req, res) => {
  const booking_id = req.params.id;
  const user_id = req.user.id;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [bookings] = await connection.query('SELECT * FROM bookings WHERE id = ? FOR UPDATE', [booking_id]);
    if (bookings.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookings[0];
    if (booking.user_id !== user_id && req.user.role !== 'admin') {
      await connection.rollback();
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      await connection.rollback();
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    // Restore tickets
    await connection.query('UPDATE events SET available_tickets = available_tickets + ? WHERE id = ?', [booking.num_tickets, booking.event_id]);
    
    // Update booking status
    await connection.query('UPDATE bookings SET status = "cancelled" WHERE id = ?', [booking_id]);

    await connection.commit();
    res.status(200).json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Server error cancelling booking' });
  } finally {
    connection.release();
  }
};

const getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(`
      SELECT b.id, b.num_tickets, b.total_amount, b.booking_date, b.status, 
             e.name as event_name, u.name as user_name, u.email as user_email
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN users u ON b.user_id = u.id
      ORDER BY b.booking_date DESC
    `);
    res.status(200).json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving all bookings' });
  }
};

const verifyTicket = async (req, res) => {
  const { qr_data } = req.body;
  if (!qr_data) return res.status(400).json({ message: "No QR data provided" });
  
  try {
    let booking_id;
    if (qr_data.includes('Booking ID: TKT-')) {
      const match = qr_data.match(/Booking ID: TKT-(\d+)/);
      if (match) booking_id = match[1];
    } else {
      try {
        const data = JSON.parse(qr_data);
        booking_id = data.booking_id;
      } catch (e) {
        console.error('Failed to parse old QR format:', e);
      }
    }

    if (!booking_id) return res.status(400).json({ valid: false, message: 'Invalid QR format' });

    const [bookings] = await pool.query(
      `SELECT b.*, u.name as user_name, u.email as user_email, e.name as event_name 
       FROM bookings b 
       JOIN users u ON b.user_id = u.id 
       JOIN events e ON b.event_id = e.id 
       WHERE b.id = ? AND b.status = 'confirmed'`,
      [booking_id]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ valid: false, message: 'Ticket not found or cancelled' });
    }
    
    return res.status(200).json({ valid: true, ticket: bookings[0] });
  } catch (err) {
    console.error(err);
    res.status(400).json({ valid: false, message: 'Invalid QR format' });
  }
};

module.exports = { createOrder, verifyPayment, getMyBookings, cancelBooking, getAllBookings, verifyTicket };
