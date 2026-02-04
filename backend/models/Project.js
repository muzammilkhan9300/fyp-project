const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  // Required for all projects
  name: {
    type: String,
    required: [true, 'Please provide a project name.'],
    trim: true,
    maxlength: [100, 'Project name cannot be more than 100 characters.']
  },
  
  // For quote-generated projects (make lead optional when quote exists)
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: function() {
      return !this.quote; // Only required if no quote
    }
  },
  
  // For quote-based projects
  quote: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quote'
  },
  
  // Customer info (for quote projects)
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String,
    companyName: String
  },
  
  // Project metadata
  projectNumber: {
    type: String,
    unique: true,
    sparse: true // Allows null values for uniqueness
  },
  
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters.']
  },
  
  status: {
    type: String,
    required: true,
    enum: {
      values: ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
      message: '{VALUE} is not a valid status'
    },
    default: 'Planning'
  },
  
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  startDate: {
    type: Date,
    default: Date.now
  },
  
  endDate: {
    type: Date
  },
  
  budget: {
    type: Number,
    min: 0
  },
  
  actualCost: {
    type: Number,
    min: 0
  },
  
  location: {
    address: String,
    city: String,
    state: String,
    zipCode: String
  },
  
  systemSize: {
    type: Number,
    min: 0
  },
  
  panelType: {
    type: String,
    enum: ['Monocrystalline', 'Polycrystalline', 'Thin-Film', 'Not Specified'],
    default: 'Not Specified'
  },
  
  installerNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot be more than 1000 characters.']
  },
  
  customerNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot be more than 1000 characters.']
  },
  
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Tracking
  source: {
    type: String,
    enum: ['lead', 'quote', 'direct'],
    default: 'direct'
  },
  
  // System details
  systemDetails: {
    panelCount: Number,
    inverterSize: Number,
    batteryCount: Number,
    location: String,
    monthlySavings: Number
  }
  
}, {
  timestamps: true
});

// Add indexes
projectSchema.index({ lead: 1 });
projectSchema.index({ quote: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ assignedTo: 1 });
projectSchema.index({ priority: 1 });

module.exports = mongoose.model('Project', projectSchema);