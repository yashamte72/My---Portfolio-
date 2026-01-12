const Warning = require('../models/Warning');
const User = require('../models/User');
const emailService = require('./emailService');

class WarningService {
  checkHeartRateThresholds(heartRate) {
    if (heartRate < 40 || heartRate > 150) {
      return {
        type: 'critical',
        message: `Critical heart rate detected: ${heartRate} bpm`
      };
    } else if (heartRate < 50 || heartRate > 120) {
      return {
        type: 'warning',
        message: `Abnormal heart rate detected: ${heartRate} bpm`
      };
    }
    return null;
  }

  async handleWarning(userId, heartRate, warningData, io) {
    try {
      // Create warning record
      const warning = new Warning({
        userId,
        heartRate,
        type: warningData.type,
        message: warningData.message
      });

      await warning.save();

      // Get patient and doctor info
      const patient = await User.findById(userId);
      if (!patient?.assignedDoctorId) {
        console.log('Patient has no assigned doctor');
        return;
      }

      const doctor = await User.findById(patient.assignedDoctorId);
      if (!doctor) {
        console.log('Assigned doctor not found');
        return;
      }

      // Send email to doctor
      await emailService.sendWarningEmail(doctor, patient, warning);

      // Send real-time notification via WebSocket
      io.emit('warning', {
        patientId: userId,
        doctorId: doctor._id,
        warning: {
          ...warning.toObject(),
          patientName: patient.name
        }
      });

      console.log(`Warning processed for patient ${patient.name}: ${warningData.message}`);

    } catch (error) {
      console.error('Error handling warning:', error);
    }
  }
}

module.exports = new WarningService();