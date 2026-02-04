const mongoose = require('mongoose');

const quoteItemSchema = new mongoose.Schema({
  inventoryItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Inventory',
    required: false // ← CHANGED to false
  },
  description: {
    type: String,
    // required: true // ← ADDED this field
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
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  }
});

const quoteSchema = new mongoose.Schema({
  quoteNumber: {
    type: String,
    unique: true
  },
  customer: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      default: "Address not provided" // ← ADD default
    }
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  systemSize: {
    type: Number,
    required: true
  },
  items: [quoteItemSchema],
  laborCost: {
    type: Number,
    default: 0,
    min: 0
  },
  transportationCost: {
    type: Number,
    default: 0,
    min: 0
  },
  taxes: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    min: 0
    // REMOVED unique: true
  },
  validity: {
    type: Number,
    default: 30
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'accepted', 'rejected', 'expired', 'generated'],
    default: 'draft'
  },
  notes: {
    type: String
  },
  terms: {
    type: String,
    default: 'Payment: 50% advance, 50% on completion. Warranty: 25 years on panels, 10 years on inverter, 5 years on workmanship.'
  }
}, {
  timestamps: true
});

// Auto-generate quote number
quoteSchema.pre('save', async function(next) {
  if (!this.quoteNumber) {
    const count = await mongoose.model('Quote').countDocuments();
    this.quoteNumber = `STP-Q-${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;
  }
  
  // Calculate total amount - safe calculation
  const itemsTotal = this.items && this.items.length > 0 
    ? this.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
    : 0;
    
  const subtotal = itemsTotal + (this.laborCost || 0) + (this.transportationCost || 0);
  const taxAmount = (subtotal * (this.taxes || 0)) / 100;
  const discountAmount = (subtotal * (this.discount || 0)) / 100;
  this.totalAmount = subtotal + taxAmount - discountAmount;
  
  next();
});

module.exports = mongoose.model('Quote', quoteSchema);