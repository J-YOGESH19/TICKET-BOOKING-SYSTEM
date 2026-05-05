const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getMyBookings, cancelBooking, getAllBookings, verifyTicket } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { adminCheck } = require('../middleware/adminMiddleware');

router.post('/create-order', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);
router.get('/my', protect, getMyBookings);
router.delete('/:id', protect, cancelBooking);
router.get('/all', protect, adminCheck, getAllBookings);
router.post('/verify-ticket', protect, adminCheck, verifyTicket);

module.exports = router;
