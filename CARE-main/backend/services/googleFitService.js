const { google } = require('googleapis');
// import auth from "../middleware/auth.js";

class GoogleFitService {
  constructor() {
    // Store OAuth2 configuration, but don't create client instance here
    // Each request will create its own client instance to avoid race conditions
    this.fitness = google.fitness('v1');
  }

  /**
   * Creates a new OAuth2 client instance for a specific user
   * This prevents race conditions when multiple users make concurrent requests
   */
  _createOAuth2Client(user) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: user.googleTokens.accessToken,
      refresh_token: user.googleTokens.refreshToken
    });

    return oauth2Client;
  }

  async getHeartRateData(user) {
    try {
      if (!user.googleTokens?.accessToken) {
        throw new Error('No Google Fit tokens available');
      }

      // Create a new OAuth2 client instance for this request to avoid race conditions
      const oauth2Client = this._createOAuth2Client(user);

      // Get heart rate data from last 2 minutes
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() - 2 * 60 * 1000);

      const response = await this.fitness.users.dataSources.dataPointChanges.list({
        auth: oauth2Client,
        userId: 'me',
        dataSourceId: 'derived:com.google.heart_rate.bpm:com.google.android.gms:merge_heart_rate_bpm',
        dataPointChanges: {
          startTimeNanos: startTime.getTime() * 1000000,
          endTimeNanos: endTime.getTime() * 1000000
        }
      });

      const dataPoints = response.data.insertedDataPoint || [];
      
      if (dataPoints.length === 0) {
        return null;
      }

      // Get the most recent heart rate value
      const latestDataPoint = dataPoints[dataPoints.length - 1];
      const heartRate = latestDataPoint.value?.[0]?.fpVal;

      return heartRate ? Math.round(heartRate) : null;

    } catch (error) {
      console.error('Error fetching heart rate data:', error);
      
      // If token is expired, try to refresh
      if (error.response?.status === 401) {
        if (!user.googleTokens?.refreshToken) {
          throw new Error('No Google Fit refresh token stored. Please reconnect Google Fit.');
        }

        try {
          // Create a new OAuth2 client for token refresh
          const oauth2Client = this._createOAuth2Client(user);
          const { credentials } = await oauth2Client.refreshAccessToken();
          
          // Update user's tokens
          const User = require('../models/User');
          await User.findByIdAndUpdate(user._id, {
            'googleTokens.accessToken': credentials.access_token
          });

          user.googleTokens.accessToken = credentials.access_token;

          // Retry the request
          return await this.getHeartRateData(user);
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          throw new Error('Failed to refresh Google Fit token');
        }
      }
      
      throw error;
    }
  }
}

module.exports = new GoogleFitService();