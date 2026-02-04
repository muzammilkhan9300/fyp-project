// backend/routes/payments.js
const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const auth = require('../middleware/auth');

// Get all payments (admin)
router.get('/', async (req, res) => {
  try {
    const { status, customerId, startDate, endDate } = req.query;
    
    let filter = {};
    
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (customerId) {
      filter.customer = customerId;
    }
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter)
      .populate('customer', 'contactPerson email phone')
      .populate('project', 'title systemSize')
      .populate('quote', 'quoteNumber totalAmount')
      .sort({ createdAt: -1 });
      
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get customer payments
router.get('/customer/:customerId', async (req, res) => {
  try {
    const payments = await Payment.find({ customer: req.params.customerId })
      .populate('project', 'title systemSize')
      .populate('quote', 'quoteNumber')
      .sort({ createdAt: -1 });
      
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new payment
router.post('/', async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    
    const populatedPayment = await Payment.findById(payment._id)
      .populate('customer', 'contactPerson email phone')
      .populate('project', 'title')
      .populate('quote', 'quoteNumber');
      
    res.status(201).json(populatedPayment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update payment status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, transactionId, receiptUrl } = req.body;
    
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        ...(transactionId && { transactionId }),
        ...(receiptUrl && { receiptUrl }),
        ...(status === 'completed' && { paymentDate: new Date() })
      },
      { new: true }
    ).populate('customer', 'contactPerson email phone')
     .populate('project', 'title')
     .populate('quote', 'quoteNumber');
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    res.json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get payment statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const totalPayments = await Payment.countDocuments();
    const completedPayments = await Payment.countDocuments({ status: 'completed' });
    const pendingPayments = await Payment.countDocuments({ status: 'pending' });
    
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const monthlyRevenue = await Payment.aggregate([
      { 
        $match: { 
          status: 'completed',
          paymentDate: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    res.json({
      totalPayments,
      completedPayments,
      pendingPayments,
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Process payment (for bank transfers)
router.post('/process', async (req, res) => {
  try {
    const { invoiceId, amount, paymentMethod, customerId, description } = req.body;

    // Validate invoice
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({ message: 'Invoice already paid' });
    }

    // Create payment record
    const payment = new Payment({
      customer: customerId,
      amount: amount,
      paymentMethod: paymentMethod,
      status: 'pending',
      dueDate: invoice.dueDate,
      description: description,
      transactionId: `TXN${Date.now()}`,
      paymentId: `PAY${Date.now()}`
    });

    await payment.save();

    // Update invoice status
    invoice.status = 'pending';
    await invoice.save();

    res.json({
      success: true,
      message: 'Payment initiated successfully',
      payment: payment
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({ message: 'Payment processing failed' });
  }
});

module.exports = router;