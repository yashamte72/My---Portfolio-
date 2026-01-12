const mongoose = require('mongoose');

const heartRateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  heartRate: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient querying
heartRateSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('HeartRate', heartRateSchema);