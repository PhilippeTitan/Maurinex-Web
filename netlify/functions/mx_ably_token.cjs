const { requireAdmin, currentUser } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');
const { createTokenRequest } = require('./_mx_ably.cjs');

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;
  if (event.httpMethod !== 'GET' && event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });

  try {
    const admin = currentUser(event);
    return json(200, createTokenRequest(`maurinex:${admin?.email || 'admin'}`, {
      'admin:support': ['subscribe'],
      'ticket:*': ['subscribe'],
    }));
  } catch (error) {
    return serverError(error, {
      ablyConfigured: !!String(process.env.ABLY_API_KEY || process.env.ABLY_KEY || process.env.ABLY_TOKEN || '').trim(),
      ablyKeyNameConfigured: !!String(process.env.ABLY_KEY_NAME || process.env.ABLY_APP_KEY || process.env.ABLY_APP_ID || '').trim(),
      ablySecretConfigured: !!String(process.env.ABLY_KEY_SECRET || process.env.ABLY_SECRET || '').trim(),
    });
  }
};
