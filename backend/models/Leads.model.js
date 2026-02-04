const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name.'], // Makes this field mandatory
    trim: true, // Removes unnecessary spaces
    maxlength: [50, 'Name cannot be more than 50 characters.']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email.'],
    trim: true,
    lowercase: true, // Stores email in lowercase
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address.'] // Basic email validation
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number.'],
    trim: true
  },
  status: {
    type: String,
    required: true,
    enum: {
      values: ['New', 'Contacted', 'Qualified', 'Cancelled', 'Converted'],
      message: '{VALUE} is not a valid status' // Validation message if wrong status is provided
    },
    default: 'New' // A new lead is automatically set to "New"
  },
  source: {
    type: String,
    enum: ['Website', 'Android App', 'Referral', 'Social Media'],
    default: 'Android App'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters.']
  },
  assignedTo: {
    type: String // Could be a String or later reference a 'User' model
  }
}, {
  timestamps: true // This option automatically adds `createdAt` and `updatedAt` fields
});

// Create the Model from the Schema and export it
module.exports = mongoose.model('Lead', leadSchema);