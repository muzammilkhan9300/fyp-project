// backend/controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// FIXED: Include user role and data in the token
const signToken = (user) => {
  return jwt.sign(
    { 
      id: user._id,
      email: user.email,
      role: user.role, // CRITICAL: Include role
      name: user.name  // Include other useful data
    }, 
    process.env.JWT_SECRET, 
    {
      expiresIn: '7d'
    }
  );
};

exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role = 'customer' } = req.body; // Default role

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    // Create new user
    const newUser = await User.create({
      name,
      email,
      password,
      role
    });

    // Generate token WITH USER DATA
    const token = signToken(newUser);

    // Remove password from output
    newUser.password = undefined;

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
        phone: newUser.phone,
        department: newUser.department
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    console.log('=== LOGIN ATTEMPT START ===');
    console.log('Request body:', req.body);

    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    console.log('Looking for user:', email);
    
    // Find user - SIMPLE VERSION
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    console.log('✅ User found:', user.email);
    console.log('User role:', user.role);
    console.log('User status:', user.status);

    // Check password - SIMPLE DIRECT APPROACH
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Generate token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { 
        id: user._id,
        email: user.email,
        role: user.role
      }, 
      process.env.JWT_SECRET || 'fallback-secret-123',
      { expiresIn: '7d' }
    );

    console.log('✅ Token generated successfully');
    console.log('=== LOGIN SUCCESS ===');

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error('💥 LOGIN ERROR:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during login'
    });
  }
};

// Add this function to create admin user
exports.createAdmin = async (req, res) => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@solartech.com' });
    if (existingAdmin) {
      return res.json({ 
        success: true,
        message: 'Admin user already exists', 
        admin: {
          id: existingAdmin._id,
          name: existingAdmin.name,
          email: existingAdmin.email,
          role: existingAdmin.role
        }
      });
    }

    // Create admin user
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@solartech.com',
      password: 'admin123',
      role: 'admin',
      status: 'active',
      department: 'Management'
    });

    await adminUser.save();
    
    res.status(201).json({ 
      success: true,
      message: 'Admin user created successfully',
      admin: {
        id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};