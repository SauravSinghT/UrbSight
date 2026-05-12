const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
  },
  // ADD THIS FIELD
  city: {
    type: String,
    required: [true, 'City is required for allocation'],
    default: 'Haldwani' // Optional: set a default for existing records
  },
  location: {
    type: String,
    required: [true, 'Please provide a specific location'],
  },
  description: {
    type: String,
    required: [true, 'Please describe the problem'],
  },
  photo: {
    type: String, // We will store the base64 string here
    default: null,
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending',
  },
  assignedOfficer: {
    type: String,
    default: null
  },
  adminRemarks: {
    type: String,
    default: ""
  },
  resolvedAt: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  }
}, { timestamps: true });

// Replace your old module.exports with this:
module.exports = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);