const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const twitchClientId = process.env.TWITCH_Client_ID || process.env.TWITCH_CLIENT_ID;
  const twitchClientSecret = process.env.TWITCH_Client_SECRET || process.env.TWITCH_CLIENT_SECRET;
  if (!twitchClientId || !twitchClientSecret) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Twitch credentials missing.' }) };
  }

  let payload = {};
  try { payload = JSON.parse(event.body || '{}'); } catch (_) {}
  const code = payload.code;
  const redirectUri = payload.redirectUri;
  if (!code || !redirectUri) {
    return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing code or redirectUri.' }) };
  }

  try {
    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: twitchClientId,
        client_secret: twitchClientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      }).toString()
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: tokenData.message || 'Token exchange failed.' }) };
    }

    const accessToken = tokenData.access_token;
    const userRes = await fetch('https://api.twitch.tv/helix/users', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Client-Id': twitchClientId
      }
    });
    const userData = await userRes.json();
    const user = userData?.data?.[0];
    if (!user) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Unable to fetch Twitch user.' }) };
    }

    let followerCount = 0;
    try {
      const followersRes = await fetch(`https://api.twitch.tv/helix/channels/followers?broadcaster_id=${user.id}&moderator_id=${user.id}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Client-Id': twitchClientId
        }
      });
      const followersData = await followersRes.json();
      if (followersRes.ok && typeof followersData.total === 'number') {
        followerCount = followersData.total;
      }
    } catch (_) {}

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        channel: {
          title: user.display_name || user.login,
          subCount: followerCount,
          thumbnail: user.profile_image_url,
          platform: 'twitch',
          url: `https://twitch.tv/${user.login}`,
          verified: true
        }
      })
    };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: err.message || 'OAuth failed.' }) };
  }
};
