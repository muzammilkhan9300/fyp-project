// backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const adminAuth = require('./adminAuth');

const auth = async (req, res, next) => {
  try {
    console.log('🔍 Auth middleware called');
    console.log('🔍 Headers:', req.headers);
    
    // Get token from header
    const authHeader = req.header('Authorization');
    console.log('🔍 Authorization header:', authHeader);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No Bearer token found');
      return res.status(401).json({ error: 'No token provided, authorization denied' });
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('🔍 Extracted token:', token.substring(0, 20) + '...');

    if (!token) {
      console.log('❌ No token found after Bearer');
      return res.status(401).json({ error: 'No token provided, authorization denied' });
    }

    // Verify token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('🔍 Token decoded successfully:', decoded);
      
      // Find user by id from token
      const user = await User.findById(decoded.id).select('-password');
      console.log('🔍 Found user:', user ? user.email : 'No user found');
      
      if (!user) {
        console.log('❌ User not found for token');
        return res.status(401).json({ error: 'Token is not valid' });
      }

      // Check if user is active
      if (user.status !== 'active') {
        console.log('❌ User account is not active');
        return res.status(401).json({ error: 'Account is deactivated' });
      }

      // Add user to request object
      req.user = user;
      console.log('✅ Authentication successful');
      next();
      
    } catch (jwtError) {
      console.log('❌ JWT verification failed:', jwtError.message);
      return res.status(401).json({ error: 'Token is not valid' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Server error in authentication' });
  }
};

module.exports = { auth, adminAuth };