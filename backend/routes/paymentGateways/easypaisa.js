// backend/routes/paymentGateways/easypaisa.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// EasyPaisa Payment Integration
router.use((req, res) => {
  res.status(410).json({ message: 'Payment gateways disabled' });
});


module.exports = router;