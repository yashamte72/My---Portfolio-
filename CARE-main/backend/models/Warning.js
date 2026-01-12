const mongoose = require('mongoose');

const warningSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  heartRate: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['warning', 'critical'],
    required: true
  },
  message: {
    type: String,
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
warningSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Warning', warningSchema);