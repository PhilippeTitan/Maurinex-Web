const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const { code } = JSON.parse(event.body);
  if (!code) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing code' }) };

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  const oauth2Client = new OAuth2Client(
    clientId,
    clientSecret,
    'postmessage' // Special value for GSI popup flow
  );

  try {
    // 1. Exchange code for tokens
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // 2. Initialize YouTube API
    const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

    // 3. Get User's Channel info
    const response = await youtube.channels.list({
      part: 'snippet,statistics',
      mine: true
    });

    if (!response.data.items || response.data.items.length === 0) {
      return { statusCode: 404, headers, body: JSON.stringify({ success: false, message: 'No YouTube channel found for this account.' }) };
    }

    const channel = response.data.items[0];
    const channelInfo = {
      id: channel.id,
      title: channel.snippet.title,
      thumbnail: channel.snippet.thumbnails.default.url,
      subCount: channel.statistics.subscriberCount,
      viewCount: channel.statistics.viewCount,
      videoCount: channel.statistics.videoCount
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, channel: channelInfo })
    };

  } catch (error) {
    console.error('YouTube Verification Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: 'Failed to verify YouTube channel', details: error.message })
    };
  }
};
