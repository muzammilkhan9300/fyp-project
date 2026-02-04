const express = require('express');
const router = express.Router();
const Quote = require('../models/Quote');
const Project = require('../models/Project');
const { customerAuth } = require('../middleware/customerAuth');

// @desc    Get all quotes for logged-in customer
// @route   GET /api/customer/quotes
// @access  Private (Customer)
router.get('/', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    
    console.log('📋 Fetching quotes for customer:', customerEmail);

    const quotes = await Quote.find({ 'customer.email': customerEmail })
      .populate({
        path: 'items.inventoryItem',
        select: 'name description category unitPrice'
      })
      .populate({
        path: 'project',
        select: 'projectNumber title status startDate expectedCompletion'
      })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${quotes.length} quotes for customer ${customerEmail}`);

    // Add calculated totals to each quote
    const quotesWithTotals = quotes.map(quote => {
      const quoteObj = quote.toObject ? quote.toObject() : quote;
      
      // Calculate item totals
      if (quoteObj.items && Array.isArray(quoteObj.items)) {
        quoteObj.items.forEach(item => {
          item.total = (item.quantity || 0) * (item.unitPrice || 0);
        });
      }

      // Calculate overall totals
      const subtotal = quoteObj.items ? quoteObj.items.reduce((sum, item) => sum + (item.total || 0), 0) : 0;
      const taxRate = quoteObj.taxRate || 0.1;
      const taxAmount = subtotal * taxRate;
      const grandTotal = subtotal + taxAmount;

      return {
        ...quoteObj,
        subtotal,
        taxAmount,
        grandTotal
      };
    });

    res.json({
      success: true,
      count: quotesWithTotals.length,
      quotes: quotesWithTotals
    });

  } catch (error) {
    console.error('❌ Error fetching customer quotes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your quotes'
    });
  }
});

// @desc    Get single quote for logged-in customer
// @route   GET /api/customer/quotes/:id
// @access  Private (Customer)
router.get('/:id', customerAuth, async (req, res) => {
  try {
    const customerEmail = req.customer.email;
    const quoteId = req.params.id;

    console.log('🔍 Fetching quote details for customer:', { quoteId, customerEmail });

    // Enhanced population
    const quote = await Quote.findById(quoteId)
      .populate({
        path: 'items.inventoryItem',
        select: 'name description category unitPrice stockQuantity sku'
      })
      .populate({
        path: 'project',
        select: 'projectNumber title status startDate expectedCompletion address notes'
      });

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
        message: 'Access denied. This quote does not belong to you.'
      });
    }

    console.log('✅ Quote access granted:', quote.quoteNumber);

    // Convert to plain object for modification
    const quoteObj = quote.toObject ? quote.toObject() : quote;

    // Calculate item totals
    if (quoteObj.items && Array.isArray(quoteObj.items)) {
      quoteObj.items.forEach(item => {
        item.total = (item.quantity || 0) * (item.unitPrice || 0);
      });
    }

    // Calculate overall totals
    const subtotal = quoteObj.items ? quoteObj.items.reduce((sum, item) => sum + (item.total || 0), 0) : 0;
    const taxRate = quoteObj.taxRate || 0.1;
    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    // Add calculated totals to the quote object
    const quoteWithTotals = {
      ...quoteObj,
      subtotal,
      taxAmount,
      grandTotal
    };

    res.json({
      success: true,
      quote: quoteWithTotals
    });

  } catch (error) {
    console.error('❌ Error fetching quote details:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid quote ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching quote details'
    });
  }
});

// @desc    Accept a quote (WITH PROJECT CREATION)
// @route   PATCH /api/customer/quotes/:id/accept
// @access  Private (Customer)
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

    // Check if project already exists for this quote
    if (quote.project) {
      return res.status(400).json({
        success: false,
        message: 'This quote already has an associated project'
      });
    }

    // ========== CREATE NEW PROJECT FROM QUOTE ==========
    
    // Generate unique project number
    const projectCount = await Project.countDocuments();
    const projectNumber = `PROJ-${String(projectCount + 1).padStart(4, '0')}`;

    // Prepare project data that matches your Project model
    const projectData = {
      name: `Solar Installation - ${quote.customer.name}`.substring(0, 100), // Use 'name' not 'title'
      projectNumber: projectNumber,
      description: `Project created from accepted quote: ${quote.quoteNumber}`,
      
      // Customer info
      customer: {
        name: quote.customer.name,
        email: quote.customer.email,
        phone: quote.customer.phone || 'Not provided',
        address: quote.customer.address || 'Address not provided',
        companyName: quote.customer.companyName || ''
      },
      
      // Link to quote
      quote: quote._id,
      
      // Project details
      status: 'Planning', // Must be exactly 'Planning' (capital P)
      priority: 'Medium', // Must be exactly 'Medium' (capital M)
      source: 'quote',
      
      // Financial details
      budget: quote.totalAmount || 0,
      systemSize: quote.systemSize || 0,
      
      // Dates
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      
      // Location
      location: {
        address: quote.customer.address || 'Address not provided'
      },
      
      // Customer notes
      customerNotes: `Project initiated from accepted quote: ${quote.quoteNumber}. Customer: ${quote.customer.name} (${quote.customer.email})`,
      
      // System details
      systemDetails: quote.systemDetails ? {
        panelCount: quote.systemDetails.panelCount || 0,
        inverterSize: quote.systemDetails.inverterSize || 0,
        batteryCount: quote.systemDetails.batteryCount || 0,
        location: quote.customer.address || 'Unknown',
        monthlySavings: quote.systemDetails.monthlySavings || 0
      } : {
        panelCount: 0,
        inverterSize: 0,
        batteryCount: 0,
        location: quote.customer.address || 'Unknown'
      },
      
      // Progress
      progress: 0
    };

    console.log('📝 Creating project with data:', JSON.stringify(projectData, null, 2));

    // Create and save the project
    const project = new Project(projectData);
    
    // Validate before saving
    try {
      await project.validate();
    } catch (validationError) {
      console.error('❌ Project validation failed:', validationError.errors);
      throw validationError;
    }
    
    await project.save();

    console.log('🏗️ Project created successfully:', {
      id: project._id,
      name: project.name,
      projectNumber: project.projectNumber
    });

    // ========== UPDATE QUOTE STATUS AND LINK PROJECT ==========
    
    quote.status = 'accepted';
    quote.acceptedAt = new Date();
    quote.project = project._id; // Link project to quote
    await quote.save();

    console.log('✅ Quote updated:', {
      quoteNumber: quote.quoteNumber,
      newStatus: quote.status,
      projectLinked: !!quote.project
    });

    // ========== PREPARE RESPONSE ==========
    
    // Get updated quote with populated project
    const updatedQuote = await Quote.findById(quoteId)
      .populate('items.inventoryItem')
      .populate({
        path: 'project',
        select: 'name projectNumber status startDate endDate'
      });

    res.json({
      success: true,
      message: 'Quote accepted successfully! A new project has been created for your solar installation.',
      quote: updatedQuote,
      project: {
        id: project._id,
        name: project.name,
        projectNumber: project.projectNumber,
        status: project.status,
        startDate: project.startDate,
        endDate: project.endDate
      }
    });

  } catch (error) {
    console.error('❌ Error accepting quote:', error);
    
    // Handle specific errors
    if (error.name === 'ValidationError') {
      console.error('📝 Detailed validation errors:');
      if (error.errors) {
        Object.keys(error.errors).forEach(key => {
          console.error(`   Field: ${key}`);
          console.error(`   Message: ${error.errors[key].message}`);
          console.error(`   Value: ${error.errors[key].value}`);
        });
      }
      
      return res.status(400).json({
        success: false,
        message: 'Project creation failed due to validation errors',
        errors: error.errors ? Object.keys(error.errors).map(key => ({
          field: key,
          message: error.errors[key].message
        })) : ['Unknown validation error']
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error accepting quote. Please try again later.'
    });
  }
});

// @desc    Reject a quote
// @route   PATCH /api/customer/quotes/:id/reject
// @access  Private (Customer)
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

    // Check if quote is already linked to a project
    if (quote.project) {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject a quote that is already associated with a project'
      });
    }

    // Update quote status
    quote.status = 'rejected';
    quote.rejectionReason = reason || 'Customer rejected';
    quote.rejectedAt = new Date();
    await quote.save();

    // Get updated quote with populated data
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

module.exports = router;