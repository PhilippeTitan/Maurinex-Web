exports.handler = async () => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      twitchClientId: process.env.TWITCH_Client_ID || process.env.TWITCH_CLIENT_ID || '',
      googleClientId: process.env.GOOGLE_CLIENT_ID || ''
    })
  };
};
