const express = require('express');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Assign patient to doctor
router.post('/assign', auth, requireRole('doctor'), async (req, res) => {
  try {
    const { patientEmail } = req.body;
    const doctorId = req.user._id;

    // Find patient by email
    const patient = await User.findOne({ 
      email: patientEmail, 
      role: 'patient' 
    });

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Check if patient is already assigned to this doctor
    if (patient.assignedDoctorId && patient.assignedDoctorId.equals(doctorId)) {
      return res.status(400).json({ message: 'Patient already assigned to you' });
    }

    // Assign patient to doctor
    patient.assignedDoctorId = doctorId;
    await patient.save();

    res.json({ 
      message: 'Patient assigned successfully',
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get doctor's patients
router.get('/patients/:doctorId', auth, requireRole('doctor'), async (req, res) => {
  try {
    const doctorId = req.params.doctorId;

    // Verify doctor is requesting their own patients
    if (doctorId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const patients = await User.find({ 
      assignedDoctorId: doctorId,
      role: 'patient'
    }).select('-passwordHash -googleTokens');

    res.json({ patients });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;