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

  const clientId = process.env.FACEBOOK_APP_ID;
  const clientSecret = process.env.FACEBOOK_CLIENT_SECRET;
  const redirectUri = `${new URL(event.headers.referer || event.headers.origin).origin}/.netlify/functions/verify-facebook`;

  try {
    // 1. Exchange code for access token
    const tokenRes = await fetch(`https://graph.facebook.com/v12.0/oauth/access_token?client_id=${clientId}&redirect_uri=${redirectUri}&client_secret=${clientSecret}&code=${code}`);
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
        throw new Error(tokenData.error?.message || 'Failed to get Facebook access token');
    }

    // 2. Get User's Pages (Facebook verification usually targets Pages for Hosters)
    const pagesRes = await fetch(`https://graph.facebook.com/me/accounts?access_token=${tokenData.access_token}`);
    const pagesData = await pagesRes.json();

    if (!pagesData.data || pagesData.data.length === 0) {
        // Fallback to personal profile if no pages found
        const userRes = await fetch(`https://graph.facebook.com/me?fields=id,name,picture&access_token=${tokenData.access_token}`);
        const userData = await userRes.json();
        
        const channelInfo = {
            id: userData.id,
            title: userData.name,
            thumbnail: userData.picture?.data?.url,
            subCount: 0 // Personal profiles don't expose "followers" easily via this API scope
        };

        return {
            statusCode: 200,
            headers: { ...headers, 'Content-Type': 'text/html' },
            body: generateSuccessScript(channelInfo)
        };
    }

    // Use the first page found
    const page = pagesData.data[0];
    const pageDetailRes = await fetch(`https://graph.facebook.com/${page.id}?fields=id,name,fan_count,picture&access_token=${page.access_token}`);
    const pageDetail = await pageDetailRes.json();

    const channelInfo = {
      id: pageDetail.id,
      title: pageDetail.name,
      thumbnail: pageDetail.picture?.data?.url,
      subCount: pageDetail.fan_count || 0
    };

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'text/html' },
      body: generateSuccessScript(channelInfo)
    };

  } catch (error) {
    console.error('Facebook Verification Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: 'Failed to verify Facebook channel', details: error.message })
    };
  }
};

function generateSuccessScript(channelInfo) {
    return `
        <script>
          window.opener.postMessage({ type: 'FACEBOOK_VERIFIED', channel: ${JSON.stringify(channelInfo)} }, '*');
          window.close();
        </script>
        <p>Facebook Verification successful! Closing window...</p>
    `;
}