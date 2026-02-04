// backend/routes/testRoutes.js
const express = require('express');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Public test route
router.get('/public', (req, res) => {
  res.json({ message: 'This is a public route' });
});

// Protected test route
router.get('/protected', auth, (req, res) => {
  res.json({ 
    message: 'This is a protected route',
    user: req.user 
  });
});

module.exports = router;