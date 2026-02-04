const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const { customerAuth } = require('../middleware/customerAuth');

// @desc    Register a new customer
// @route   POST /api/customer/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, companyName, address } = req.body;

    console.log('📝 Customer registration attempt:', { email, name });

    // Validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter all required fields: name, email, phone, password'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ email: email.toLowerCase() });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Customer already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create customer
    const customer = new Customer({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      companyName: companyName?.trim() || '',
      address: address?.trim() || ''
    });

    await customer.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: customer._id }, 
      process.env.JWT_SECRET || 'fallback_secret_customer',
      { expiresIn: '30d' }
    );

    // Return customer data (without password)
    const customerResponse = {
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      companyName: customer.companyName,
      address: customer.address,
      createdAt: customer.createdAt
    };

    console.log('✅ Customer registered successfully:', customerResponse.email);

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      token,
      customer: customerResponse
    });

  } catch (error) {
    console.error('❌ Customer registration error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// @desc    Login customer
// @route   POST /api/customer/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Customer login attempt:', email);

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password'
      });
    }

    // Find customer by email
    const customer = await Customer.findOne({ email: email.toLowerCase() });
    if (!customer) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, customer.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: customer._id },
      process.env.JWT_SECRET || 'fallback_secret_customer',
      { expiresIn: '30d' }
    );

    // Return customer data (without password)
    const customerResponse = {
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      companyName: customer.companyName,
      address: customer.address,
      createdAt: customer.createdAt
    };

    console.log('✅ Customer login successful:', customerResponse.email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      customer: customerResponse
    });

  } catch (error) {
    console.error('❌ Customer login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// @desc    Get current customer profile
// @route   GET /api/customer/auth/me
// @access  Private (Customer)
router.get('/me', customerAuth, async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer._id).select('-password');
    
    res.json({
      success: true,
      customer
    });
  } catch (error) {
    console.error('Get customer profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update customer profile
// @route   PUT /api/customer/auth/profile
// @access  Private (Customer)
router.put('/profile', customerAuth, async (req, res) => {
  try {
    const { name, phone, companyName, address } = req.body;
    
    const customer = await Customer.findByIdAndUpdate(
      req.customer._id,
      {
        name: name?.trim(),
        phone: phone?.trim(),
        companyName: companyName?.trim(),
        address: address?.trim()
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      customer
    });
  } catch (error) {
    console.error('Update customer profile error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during profile update'
    });
  }
});

module.exports = router;