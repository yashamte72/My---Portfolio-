const express = require('express');
const { google } = require('googleapis');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Redirect to Google OAuth
router.get('/', auth, (req, res) => {
  const scopes = [
    'https://www.googleapis.com/auth/fitness.heart_rate.read'
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    state: req.user._id.toString() // Pass user ID in state
  });

  res.redirect(url);
});

// Google OAuth callback
router.get('/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    const userId = state;

    if (!userId) {
      return res.status(400).send('Invalid state parameter');
    }

    // Exchange code for tokens
    const { tokens } = await oauth2Client.getToken(code);

    // Save tokens to user
    const update = {
      'googleTokens.accessToken': tokens.access_token
    };

    if (tokens.refresh_token) {
      update['googleTokens.refreshToken'] = tokens.refresh_token;
    }

    await User.findByIdAndUpdate(userId, { $set: update });

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?google_fit=connected`);
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?google_fit=error`);
  }
});

module.exports = router;