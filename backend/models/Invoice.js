const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
});

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    // unique: true,
    sparse: true // Add this to make it not strictly required during creation
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  quote: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quote'
  },
  items: [invoiceItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  taxAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    // required: true,
    min: 0
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
    default: 'draft'
  },
  notes: {
    type: String
  },
  terms: {
    type: String
  }
}, {
  timestamps: true
});

// FIXED Auto-generate invoice number
invoiceSchema.pre('save', async function(next) {
  // Only generate invoice number if it doesn't exist
  if (!this.invoiceNumber) {
    try {
      const count = await mongoose.model('Invoice').countDocuments();
      this.invoiceNumber = `STP-INV-${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;
    } catch (error) {
      // Fallback if count fails
      this.invoiceNumber = `STP-INV-${new Date().getFullYear()}${Date.now().toString().slice(-4)}`;
    }
  }

  // Calculate totals if items exist
  if (this.items && this.items.length > 0) {
    this.subtotal = this.items.reduce((sum, item) => sum + (item.total || item.quantity * item.unitPrice), 0);
    this.totalAmount = this.subtotal + (this.taxAmount || 0) - (this.discountAmount || 0);
  }
  
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);