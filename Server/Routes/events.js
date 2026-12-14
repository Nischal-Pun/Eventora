const express = require('express');
const router = express.Router();
const {protect, admin} = require('../Middleware/auth');
const {getAllEvents, getEventById, createEvent, updateEvent, deleteEvent} = require('../Controllers/eventController');

// GET ALL EVENTS
router.get('/', getAllEvents);

// GET EVENT BY ID
router.get('/:id', getEventById);

// CREATE EVENT (ADMIN ONLY)
router.post('/', protect, admin, createEvent);

// UPDATE EVENT (ADMIN ONLY)
router.put('/:id',protect, admin, updateEvent);

// DELETE EVENT (ADMIN ONLY)
router.delete('/:id',protect, admin, deleteEvent);


module.exports = router;