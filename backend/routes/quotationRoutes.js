const express = require('express');
const Quotation = require('../models/Quotation');
const { auth } = require('../middleware/auth');
const router = express.Router();

// GET /api/quotations - Get all quotations
router.get('/', auth, async (req, res) => {
  try {
    const quotations = await Quotation.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.json(quotations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/quotations/count - Get quotations count by status
router.get('/count', auth, async (req, res) => {
  try {
    const counts = await Quotation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Convert to object format
    const quotationCounts = {
      pending: 0,
      approved: 0,
      rejected: 0,
      converted: 0
    };
    
    counts.forEach(item => {
      quotationCounts[item._id] = item.count;
    });
    
    res.json(quotationCounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/quotations - Create new quotation
router.post('/', auth, async (req, res) => {
  try {
    const quotation = new Quotation(req.body);
    await quotation.save();
    
    const populatedQuotation = await Quotation.findById(quotation._id)
      .populate('customer', 'name email phone');
    
    res.status(201).json(populatedQuotation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;