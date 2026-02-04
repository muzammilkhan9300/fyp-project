// backend/routes/quotes.js
const express = require('express');
const router = express.Router();
const Quote = require('../models/Quote');
const Inventory = require('../models/Inventory');
const {customerAuth} = require('../middleware/customerAuth')

// Get all quotes
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    
    let filter = {};
    
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (search) {
      filter.$or = [
        { quoteNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
        { 'customer.email': { $regex: search, $options: 'i' } }
      ];
    }

    const quotes = await Quote.find(filter)
      .populate('items.inventoryItem')
      .populate('project')
      .sort({ createdAt: -1 });
      
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single quote
router.get('/:id', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('items.inventoryItem')
      .populate('project');
      
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }
    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// Make sure these routes exist in customerQuotes.js:

// Accept quote route
router.patch('/:id/accept', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    const quoteId = req.params.id;

    console.log('✅ Quote acceptance attempt:', { quoteId, customerEmail });

    const quote = await Quote.findById(quoteId);

    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    // Check if quote belongs to this customer
    if (quote.customer.email !== customerEmail) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if quote can be accepted
    if (quote.status !== 'sent') {
      return res.status(400).json({
        success: false,
        message: `Quote cannot be accepted. Current status: ${quote.status}`
      });
    }

    // Update quote status
    quote.status = 'accepted';
    quote.acceptedAt = new Date();
    await quote.save();

    // Populate the updated quote
    const updatedQuote = await Quote.findById(quoteId)
      .populate('items.inventoryItem')
      .populate('project');

    console.log('🎉 Quote accepted successfully:', quote.quoteNumber);

    res.json({
      success: true,
      message: 'Quote accepted successfully! Our team will contact you shortly.',
      quote: updatedQuote
    });

  } catch (error) {
    console.error('❌ Error accepting quote:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting quote'
    });
  }
});

// Reject quote route
router.patch('/:id/reject', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    const quoteId = req.params.id;
    const { reason } = req.body;

    console.log('❌ Quote rejection attempt:', { quoteId, customerEmail });

    const quote = await Quote.findById(quoteId);

    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    // Check if quote belongs to this customer
    if (quote.customer.email !== customerEmail) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if quote can be rejected
    if (quote.status !== 'sent') {
      return res.status(400).json({
        success: false,
        message: `Quote cannot be rejected. Current status: ${quote.status}`
      });
    }

    // Update quote status
    quote.status = 'rejected';
    quote.rejectionReason = reason || 'Customer rejected';
    await quote.save();

    // Populate the updated quote
    const updatedQuote = await Quote.findById(quoteId)
      .populate('items.inventoryItem')
      .populate('project');

    console.log('Quote rejected:', quote.quoteNumber);

    res.json({
      success: true,
      message: 'Quote rejected successfully.',
      quote: updatedQuote
    });

  } catch (error) {
    console.error('Error rejecting quote:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting quote'
    });
  }
});

// Add this to backend/routes/quotes.js - Customer-specific quotes
router.get('/customer/quotes', async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ message: 'Customer email is required' });
    }

    console.log('🔍 Fetching quotes for customer:', email);

    // Find quotes for this specific customer
    const quotes = await Quote.find({ 'customer.email': email })
      .populate('items.inventoryItem')
      .populate('project')
      .sort({ createdAt: -1 });

    console.log('✅ Found quotes for customer:', quotes.length);
    
    res.json(quotes);
  } catch (error) {
    console.error('❌ Error fetching customer quotes:', error);
    res.status(500).json({ message: error.message });
  }
});

// Create new quote
router.post('/', async (req, res) => {
  try {
    // Validate inventory items
    for (let item of req.body.items) {
      const inventoryItem = await Inventory.findById(item.inventoryItem);
      if (!inventoryItem) {
        return res.status(400).json({ message: `Inventory item ${item.inventoryItem} not found` });
      }
      if (inventoryItem.quantity < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${inventoryItem.name}. Available: ${inventoryItem.quantity}, Requested: ${item.quantity}` 
        });
      }
    }

    const quote = new Quote(req.body);
    await quote.save();
    
    // Populate the saved quote
    const populatedQuote = await Quote.findById(quote._id)
      .populate('items.inventoryItem')
      .populate('project');
      
    res.status(201).json(populatedQuote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


// In backend/routes/quotes.js - Update acceptance route
router.patch('/:id/accept', async (req, res) => {
  try {
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      { status: 'accepted', acceptedAt: new Date() },
      { new: true }
    ).populate('items.inventoryItem');

    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Auto-create project from accepted quote
    const projectCount = await Project.countDocuments();
    const project = new Project({
      projectNumber: `STP-P-${new Date().getFullYear()}${String(projectCount + 1).padStart(4, '0')}`,
      title: `Solar Installation - ${quote.customer.name}`,
      customer: quote.customer,
      quote: quote._id,
      systemSize: quote.systemSize,
      totalAmount: quote.totalAmount,
      status: 'planning',
      timeline: {
        startDate: new Date(),
        expectedEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      }
    });

    await project.save();

    res.json({
      message: 'Quote accepted and project created',
      quote: quote,
      project: {
        id: project._id,
        projectNumber: project.projectNumber,
        title: project.title
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Generate quote from calculator (PUBLIC route - no auth required)
router.post('/from-calculator', async (req, res) => {
  try {
    const { customer, systemSize, totalCost, calculationData, source, items } = req.body;

    console.log("📥 Received quote request from calculator");

    // Comprehensive validation
    if (!customer) {
      return res.status(400).json({
        success: false,
        message: 'Customer information is required'
      });
    }

    const missingFields = [];
    if (!customer.name) missingFields.push('name');
    if (!customer.email) missingFields.push('email');
    if (!customer.phone) missingFields.push('phone');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required customer fields: ${missingFields.join(', ')}`
      });
    }

    if (!systemSize || systemSize <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid system size is required'
      });
    }

    if (!totalCost || totalCost <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid total cost is required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customer.email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Generate quote number
    const quoteCount = await Quote.countDocuments();
    // Generate unique quote number
const generateUniqueQuoteNumber = async () => {
  let quoteNumber;
  let isUnique = false;
  
  while (!isUnique) {
    const count = await Quote.countDocuments();
    quoteNumber = `SOL-${String(count + 1).padStart(4, '0')}`;
    
    // Check if this quote number already exists
    const existingQuote = await Quote.findOne({ quoteNumber });
    if (!existingQuote) {
      isUnique = true;
    }
  }
  
  return quoteNumber;
};

// Then in your route:
const quoteNumber = await generateUniqueQuoteNumber();

    // Prepare quote data with fallbacks
    const quoteData = {
      quoteNumber,
      customer: {
        name: customer.name.trim(),
        email: customer.email.toLowerCase().trim(),
        phone: customer.phone.trim(),
        address: customer.address?.trim() || "Address not provided"
      },
      systemSize: parseFloat(systemSize),
      systemDetails: {
        systemSize: parseFloat(systemSize),
        totalCost: parseFloat(totalCost),
        panelCount: calculationData?.panelCount || 1,
        inverterSize: calculationData?.inverterSize || systemSize * 1.25,
        batteryCount: calculationData?.batteryCount || 0,
        location: calculationData?.location || 'Unknown',
        monthlySavings: calculationData?.monthlySavings || 0,
      },
      calculationData: calculationData || {},
      source: source || 'solar_calculator',
      status: 'draft',
      items: items || [
        {
          description: 'Solar Panel System',
          quantity: calculationData?.panelCount || 1,
          unitPrice: Math.round(totalCost / (calculationData?.panelCount || 1)),
          totalPrice: parseFloat(totalCost)
        }
      ]
    };

    console.log("💾 Creating quote with data:", quoteData);

    const quote = new Quote(quoteData);
    await quote.save();

    console.log("✅ Quote created successfully:", quote._id);

    res.status(201).json({
      success: true,
      message: 'Quote generated successfully! Our team will contact you shortly.',
      quote: {
        _id: quote._id,
        quoteNumber: quote.quoteNumber,
        customer: quote.customer,
        systemSize: quote.systemSize,
        totalAmount: quote.totalAmount,
        status: quote.status
      }
    });

  } catch (error) {
    console.error('❌ Quote generation error:', error);

    // Handle different error types
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message,
        value: err.value
      }));

      return res.status(400).json({
        success: false,
        message: 'Quote data validation failed',
        errors: errors
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Quote number already exists. Please try again.'
      });
    }

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format provided.'
      });
    }

    // Generic server error
    res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again later.',
      reference: `ERR-${Date.now()}`
    });
  }
});

// Update quote
router.put('/:id', async (req, res) => {
  try {
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('items.inventoryItem').populate('project');
    
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }
    res.json(quote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update quote status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const quote = await Quote.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('items.inventoryItem').populate('project');
    
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }
    res.json(quote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete quote
router.delete('/:id', async (req, res) => {
  try {
    const quote = await Quote.findByIdAndDelete(req.params.id);
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }
    res.json({ message: 'Quote deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send quote email (placeholder - integrate with your email service)
router.post('/:id/send', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('items.inventoryItem')
      .populate('project');
      
    if (!quote) {
      return res.status(404).json({ message: 'Quote not found' });
    }

    // Update status to sent
    quote.status = 'sent';
    await quote.save();

    // Here you would integrate with your email service
    console.log('Quote email would be sent to:', quote.customer.email);
    console.log('Quote details:', {
      quoteNumber: quote.quoteNumber,
      customer: quote.customer.name,
      totalAmount: quote.totalAmount
    });

    res.json({ 
      success: true, 
      message: 'Quote sent successfully to ' + quote.customer.email 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;