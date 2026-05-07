const crypto = require('crypto');
const { STATE_COOKIE, cookie, originFromEvent } = require('./_mx_auth.cjs');

exports.handler = async (event) => {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    return {
      statusCode: 302,
      headers: { Location: '/mx-control/?error=google_client_missing' },
      body: '',
    };
  }

  const origin = originFromEvent(event);
  const redirectUri = `${origin}/.netlify/functions/mx_auth_callback`;
  const state = crypto.randomBytes(18).toString('hex');
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    state,
  });

  return {
    statusCode: 302,
    headers: {
      Location: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    },
    multiValueHeaders: {
      'Set-Cookie': [cookie(STATE_COOKIE, state, { maxAge: 10 * 60 })],
    },
    body: '',
  };
};
