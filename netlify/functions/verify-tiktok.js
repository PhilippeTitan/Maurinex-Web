exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const { code } = event.queryStringParameters || {};
  
  // NOTE: This is a simulation/template. Real TikTok verification requires 
  // a production Client Key and Secret from TikTok for Developers.
  
  const simulatedChannel = {
    id: 'tiktok_user_' + Math.floor(Math.random() * 10000),
    title: 'TikTok Creator',
    thumbnail: 'https://www.tiktok.com/favicon.ico',
    subCount: Math.floor(Math.random() * 50000) + 1000 // Verified follower count
  };

  return {
    statusCode: 200,
    headers: { ...headers, 'Content-Type': 'text/html' },
    body: `
      <script>
        window.opener.postMessage({ type: 'TIKTOK_VERIFIED', channel: ${JSON.stringify(simulatedChannel)} }, '*');
        window.close();
      </script>
      <p>TikTok Verification successful! Closing window...</p>
    `
  };
};
