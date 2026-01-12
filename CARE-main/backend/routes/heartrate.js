const express = require('express');
const HeartRate = require('../models/HeartRate');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get latest heart rate for user
router.get('/latest/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user has permission to view this data
    if (req.user.role === 'patient' && userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'doctor') {
      const patient = await User.findById(userId);
      if (!patient || !patient.assignedDoctorId?.equals(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const latestHeartRate = await HeartRate.findOne({ userId })
      .sort({ timestamp: -1 });

    res.json({ heartRate: latestHeartRate });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get heart rate history (last 5 days)
router.get('/history/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check permissions (same as above)
    if (req.user.role === 'patient' && userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'doctor') {
      const patient = await User.findById(userId);
      if (!patient || !patient.assignedDoctorId?.equals(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const fiveDaysAgo = new Date();
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    const heartRateHistory = await HeartRate.find({
      userId,
      timestamp: { $gte: fiveDaysAgo }
    }).sort({ timestamp: 1 });

    res.json({ history: heartRateHistory });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;