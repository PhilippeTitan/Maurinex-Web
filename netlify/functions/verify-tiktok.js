const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const { code } = event.queryStringParameters || {};
  if (!code) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing code' }) };

  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET;
  
  try {
    // 1. Exchange code for access token
    const tokenRes = await fetch('https://open-api.tiktok.com/oauth/access_token/', {
      method: 'POST',
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();

    if (tokenData.message === 'error') {
        throw new Error(tokenData.data?.description || 'TikTok Token Exchange Error');
    }

    const accessToken = tokenData.data?.access_token;
    const openId = tokenData.data?.open_id;

    // 2. Get User info
    const userRes = await fetch('https://open-api.tiktok.com/user/info/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        open_id: openId,
        access_token: accessToken,
        fields: ['display_name', 'avatar_url', 'follower_count']
      })
    });
    const userData = await userRes.json();
    const user = userData.data?.user;

    const channelInfo = {
      id: openId,
      title: user?.display_name || 'TikTok Creator',
      thumbnail: user?.avatar_url || 'https://www.tiktok.com/favicon.ico',
      subCount: user?.follower_count || 0
    };

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'text/html' },
      body: `
        <script>
          window.opener.postMessage({ type: 'TIKTOK_VERIFIED', channel: ${JSON.stringify(channelInfo)} }, '*');
          window.close();
        </script>
        <p>TikTok Verification successful! Closing window...</p>
      `
    };

  } catch (error) {
    console.error('TikTok Verification Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: 'Failed to verify TikTok account', details: error.message })
    };
  }
};