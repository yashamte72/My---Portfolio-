const cron = require('node-cron');
const User = require('../models/User');
const HeartRate = require('../models/HeartRate');
const googleFitService = require('./googleFitService');
const warningService = require('./warningService');
const auth = require('../middleware/auth');

class BackgroundJobs {
  constructor() {
    this.heartRateData = new Map(); // Store HR data for averaging
  }

  initializeBackgroundJobs(io) {
    // Fetch heart rate every 1 minute
    cron.schedule('* * * * *', async () => {
      await this.fetchHeartRateData(io);
    });

    // Save heart rate averages every 5 minutes
    cron.schedule('*/5 * * * *', async () => {
      await this.saveHeartRateAverages();
    });

    // Clean old data every midnight
    cron.schedule('0 0 * * *', async () => {
      await this.cleanOldData();
    });

    console.log('Background jobs initialized');
  }

  async fetchHeartRateData( io) {
    try {
      // Get all patients with Google Fit tokens
      const patients = await User.find({
        role: 'patient',
        'googleTokens.accessToken': { $exists: true }
      });

      for (const patient of patients) {
        try {
          const heartRate = await googleFitService.getHeartRateData(patient);
          
          if (heartRate) {
            // Store for averaging
            if (!this.heartRateData.has(patient._id.toString())) {
              this.heartRateData.set(patient._id.toString(), []);
            }
            this.heartRateData.get(patient._id.toString()).push(heartRate);

            // Check for warnings
            const warningData = warningService.checkHeartRateThresholds(heartRate);
            if (warningData) {
              await warningService.handleWarning(patient._id, heartRate, warningData, io);
            }

            // Emit real-time heart rate data
            io.emit('heartRate', {
              patientId: patient._id,
              heartRate,
              timestamp: new Date()
            });

            console.log(`Heart rate fetched for ${patient.name}: ${heartRate} bpm`);
          }
        } catch (error) {
          console.error(`Error fetching heart rate for ${patient.name}:`, error.message);
        }
      }
    } catch (error) {
      console.error('Error in fetchHeartRateData job:', error);
    }
  }

  async saveHeartRateAverages() {
    try {
      for (const [userId, heartRates] of this.heartRateData.entries()) {
        if (heartRates.length > 0) {
          const average = Math.round(
            heartRates.reduce((sum, hr) => sum + hr, 0) / heartRates.length
          );

          // Save average to database
          const heartRateRecord = new HeartRate({
            userId,
            heartRate: average
          });

          await heartRateRecord.save();
          console.log(`Saved average heart rate for user ${userId}: ${average} bpm`);
        }
      }

      // Clear the heart rate data after saving
      this.heartRateData.clear();
    } catch (error) {
      console.error('Error saving heart rate averages:', error);
    }
  }

  async cleanOldData() {
    try {
      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

      // Delete old heart rate data
      const deletedHeartRates = await HeartRate.deleteMany({
        timestamp: { $lt: fiveDaysAgo }
      });

      console.log(`Cleaned ${deletedHeartRates.deletedCount} old heart rate records`);

      // Delete old warnings (optional - you might want to keep these longer)
      const deletedWarnings = await Warning.deleteMany({
        timestamp: { $lt: fiveDaysAgo }
      });

      console.log(`Cleaned ${deletedWarnings.deletedCount} old warning records`);
    } catch (error) {
      console.error('Error cleaning old data:', error);
    }
  }
}

module.exports = { initializeBackgroundJobs: (io) => new BackgroundJobs().initializeBackgroundJobs(io) };