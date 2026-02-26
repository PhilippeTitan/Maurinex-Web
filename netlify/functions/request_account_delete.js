const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const endpoint =
    process.env.request_account_delete ||
    process.env.REQUEST_ACCOUNT_DELETE ||
    process.env.account_delete ||
    process.env.ACCOUNT_DELETE;
  if (!endpoint) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Account delete endpoint missing.' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized.' }) };
  }

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';
  let decoded = null;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return { statusCode: 401, headers, body: JSON.stringify({ message: 'Invalid token.' }) };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: decoded.id, email: decoded.email })
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch (_) { data = { message: text }; }
    if (!res.ok) {
      return { statusCode: res.status, headers, body: JSON.stringify({ success: false, message: data.message || 'Request failed.' }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, message: data.message || 'Delete confirmation sent.' }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, message: err.message || 'Request failed.' }) };
  }
};
