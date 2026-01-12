const express = require('express');
const Warning = require('../models/Warning');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get warnings for user
router.get('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check permissions
    if (req.user.role === 'patient' && userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'doctor') {
      const patient = await User.findById(userId);
      if (!patient || !patient.assignedDoctorId?.equals(req.user._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const warnings = await Warning.find({ userId })
      .sort({ timestamp: -1 })
      .limit(50); // Limit to last 50 warnings

    res.json({ warnings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;