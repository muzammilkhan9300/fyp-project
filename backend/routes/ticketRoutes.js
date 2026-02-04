const express = require('express');
const Ticket = require('../models/Ticket');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/tickets - Get all tickets
router.get('/', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/tickets - Create new ticket
router.post('/', auth, async (req, res) => {
  try {
    const ticket = new Ticket(req.body);
    await ticket.save();
    
    // Populate the created ticket
    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('customer', 'name email phone')
      .populate('assignedTo', 'name email');
    
    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/tickets/count - Get tickets count
router.get('/count', auth, async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: 'open' });
    
    res.json({
      total: totalTickets,
      open: openTickets
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;