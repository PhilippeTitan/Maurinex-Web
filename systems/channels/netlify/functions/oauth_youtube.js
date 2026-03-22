const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!googleClientId || !googleClientSecret) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Google credentials missing.' }) };
  }

  let payload = {};
  try { payload = JSON.parse(event.body || '{}'); } catch (_) {}
  const code = payload.code;
  const redirectUri = payload.redirectUri;
  if (!code || !redirectUri) {
    return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing code or redirectUri.' }) };
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: googleClientId,
        client_secret: googleClientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      }).toString()
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: tokenData.error_description || 'Token exchange failed.' }) };
    }

    const accessToken = tokenData.access_token;
    const channelRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const channelData = await channelRes.json();
    const channel = channelData?.items?.[0];
    if (!channel) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Unable to fetch YouTube channel.' }) };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        channel: {
          title: channel.snippet?.title || 'YouTube Channel',
          subCount: Number(channel.statistics?.subscriberCount || 0),
          thumbnail: channel.snippet?.thumbnails?.default?.url || '',
          platform: 'youtube',
          url: `https://www.youtube.com/channel/${channel.id}`,
          verified: true
        }
      })
    };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: err.message || 'OAuth failed.' }) };
  }
};
