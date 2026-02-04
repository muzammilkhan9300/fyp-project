const mongoose = require('mongoose');

const quotationSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectType: {
    type: String,
    enum: ['residential', 'commercial', 'industrial'],
    required: true
  },
  systemSize: {
    type: Number, // in kW
    required: true
  },
  totalCost: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'converted'],
    default: 'pending'
  },
  items: [{
    name: String,
    quantity: Number,
    unitPrice: Number,
    total: Number
  }],
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  notes: String,
  expiryDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quotation', quotationSchema);