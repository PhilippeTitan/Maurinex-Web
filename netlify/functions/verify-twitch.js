const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const { code } = event.queryStringParameters || JSON.parse(event.body || '{}');
  if (!code) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing code' }) };

  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;
  const redirectUri = `${new URL(event.headers.referer || event.headers.origin).origin}/.netlify/functions/verify-twitch`;

  try {
    // 1. Exchange code for token
    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      })
    });
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
        throw new Error(tokenData.message || 'Failed to get access token');
    }

    // 2. Get User info
    const userRes = await fetch('https://api.twitch.tv/helix/users', {
      headers: {
        'Client-ID': clientId,
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });
    const userData = await userRes.json();
    const user = userData.data[0];

    // 3. Get Follower Count (Requires separate call in Helix)
    const followRes = await fetch(`https://api.twitch.tv/helix/channels/followers?broadcaster_id=${user.id}`, {
        headers: {
            'Client-ID': clientId,
            'Authorization': `Bearer ${tokenData.access_token}`
        }
    });
    const followData = await followRes.json();

    const channelInfo = {
      id: user.id,
      title: user.display_name,
      thumbnail: user.profile_image_url,
      subCount: followData.total || 0 // Twitch "followers" used as subCount equivalent
    };

    // Return HTML that closes popup and sends data to opener
    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'text/html' },
      body: `
        <script>
          window.opener.postMessage({ type: 'TWITCH_VERIFIED', channel: ${JSON.stringify(channelInfo)} }, '*');
          window.close();
        </script>
        <p>Verification successful! Closing window...</p>
      `
    };

  } catch (error) {
    console.error('Twitch Verification Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: 'Failed to verify Twitch channel', details: error.message })
    };
  }
};
