const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const customerAuth = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'No authentication token, access denied' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_customer');
    
    // Find customer by ID from token
    const customer = await Customer.findById(decoded.id).select('-password');
    
    if (!customer) {
      return res.status(401).json({ 
        success: false,
        message: 'Token is not valid - customer not found' 
      });
    }

    // Add customer to request object
    req.customer = customer;
    next();
    
  } catch (error) {
    console.error('Customer auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'Token expired' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Server error in authentication' 
    });
  }
};

// Optional: Middleware to check if customer owns the resource
const customerResourceAuth = (resourceType) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      const customerId = req.customer._id;

      // This will be implemented based on specific resources
      // For now, it's a placeholder for resource-specific checks
      console.log(`Customer ${customerId} accessing ${resourceType} ${resourceId}`);
      next();
    } catch (error) {
      res.status(403).json({ 
        success: false,
        message: 'Access denied to this resource' 
      });
    }
  };
};

module.exports = { customerAuth, customerResourceAuth };