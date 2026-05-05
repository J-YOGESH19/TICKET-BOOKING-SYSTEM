const express = require('express');
const router = express.Router();
const { getAllEvents, getSingleEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const { adminCheck } = require('../middleware/adminMiddleware');

router.get('/', getAllEvents);
router.get('/:id', getSingleEvent);
router.post('/', protect, adminCheck, createEvent);
router.put('/:id', protect, adminCheck, updateEvent);
router.delete('/:id', protect, adminCheck, deleteEvent);

module.exports = router;
