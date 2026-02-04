// backend/routes/invoices.js
const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Customer = require('../models/Customer');
const Quote = require('../models/Quote');

// Get all invoices
router.get('/', async (req, res) => {
  try {
    const { status, customerId } = req.query;
    
    let filter = {};
    
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (customerId) {
      filter.customer = customerId;
    }

    const invoices = await Invoice.find(filter)
      .populate('customer', 'contactPerson email phone companyName')
      .populate('project', 'title systemSize')
      .populate('quote', 'quoteNumber')
      .sort({ createdAt: -1 });
      
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get customer invoices
router.get('/customer/:customerId', async (req, res) => {
  try {
    const invoices = await Invoice.find({ customer: req.params.customerId })
      .populate('project', 'title')
      .populate('quote', 'quoteNumber')
      .sort({ createdAt: -1 });
      
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Create new invoice
router.post('/', async (req, res) => {
  try {
    const { customer, items, subtotal, taxAmount, discountAmount, totalAmount, dueDate, status, notes, terms } = req.body;

    console.log('📝 Creating new invoice for customer:', customer);

    // Validate required fields - DON'T require invoiceNumber
    if (!customer || !dueDate) {
      return res.status(400).json({ 
        message: 'Customer and dueDate are required' 
      });
    }

    // Calculate totals if not provided
    const calculatedSubtotal = items?.reduce((sum, item) => sum + (item.total || item.quantity * item.unitPrice), 0) || 0;
    const calculatedTotal = totalAmount || calculatedSubtotal + (taxAmount || 0) - (discountAmount || 0);

    // Create invoice - let the model handle auto-numbering
    const invoice = new Invoice({
      customer,
      items: items || [],
      subtotal: subtotal || calculatedSubtotal,
      taxAmount: taxAmount || 0,
      discountAmount: discountAmount || 0,
      totalAmount: calculatedTotal,
      dueDate: new Date(dueDate),
      status: status || 'draft',
      notes,
      terms
    });

    await invoice.save();
    
    console.log('✅ Invoice created successfully:', invoice.invoiceNumber);

    // Populate and return
    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('customer', 'contactPerson email phone companyName');

    res.status(201).json(populatedInvoice);

  } catch (error) {
    console.error('❌ Invoice creation error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Invoice number already exists' });
    }
    
    res.status(400).json({ message: error.message });
  }
});

// Create invoice from quote
router.post('/from-quote/:quoteId', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.quoteId)
      .populate('items.inventoryItem');
    
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Convert quote items to invoice items
    const invoiceItems = quote.items.map(item => ({
      description: `${item.inventoryItem.name} - ${item.inventoryItem.brand}`,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.totalPrice
    }));

    // Calculate totals
    const subtotal = invoiceItems.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = (subtotal * quote.taxes) / 100;
    const discountAmount = (subtotal * quote.discount) / 100;
    const totalAmount = subtotal + taxAmount - discountAmount;

    const invoice = new Invoice({
      customer: quote.customer._id,
      quote: quote._id,
      project: quote.project,
      items: invoiceItems,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      notes: 'Generated from quote ' + quote.quoteNumber,
      terms: 'Payment due within 30 days. Late payments subject to 2% monthly interest.'
    });

    await invoice.save();
    
    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('customer', 'contactPerson email phone companyName')
      .populate('project', 'title')
      .populate('quote', 'quoteNumber');

    res.status(201).json(populatedInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update invoice status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('customer', 'contactPerson email phone companyName')
     .populate('project', 'title')
     .populate('quote', 'quoteNumber');
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    
    res.json(invoice);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Generate PDF (placeholder - you can integrate with libraries like pdfkit)
router.get('/:id/pdf', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer', 'contactPerson email phone companyName address')
      .populate('project', 'title systemSize')
      .populate('quote', 'quoteNumber');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Here you would generate actual PDF using pdfkit, puppeteer, or other libraries
    // For now, return invoice data that can be used to generate PDF on frontend
    res.json({
      message: 'PDF generation endpoint - integrate with PDF library',
      invoice: invoice,
      pdfData: {
        invoiceNumber: invoice.invoiceNumber,
        customer: invoice.customer,
        items: invoice.items,
        totals: {
          subtotal: invoice.subtotal,
          taxAmount: invoice.taxAmount,
          discountAmount: invoice.discountAmount,
          totalAmount: invoice.totalAmount
        },
        dueDate: invoice.dueDate
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;