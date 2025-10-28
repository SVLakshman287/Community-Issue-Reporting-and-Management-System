const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  skills: [{
    type: String,
    enum: ['pothole', 'streetlight', 'garbage', 'water', 'electricity', 'general']
  }],
  status: {
    type: String,
    enum: ['available', 'busy', 'inactive'],
    default: 'available'
  },
  currentLocation: {
    latitude: Number,
    longitude: Number
  },
  assignedReports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }],
  completedReports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalReports: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Worker', workerSchema);
