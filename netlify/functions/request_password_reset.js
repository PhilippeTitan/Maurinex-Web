exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const endpoint =
    process.env.request_password_reset ||
    process.env.REQUEST_PASSWORD_RESET ||
    process.env.password_reset ||
    process.env.PASSWORD_RESET;
  if (!endpoint) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Password reset endpoint missing.' }) };
  }

  let payload = {};
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (_) {}

  const email = (payload.email || '').trim();
  if (!email) {
    return { statusCode: 400, headers, body: JSON.stringify({ message: 'Email required.' }) };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch (_) { data = { message: text }; }
    if (!res.ok) {
      return { statusCode: res.status, headers, body: JSON.stringify({ success: false, message: data.message || 'Request failed.' }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, message: data.message || 'Reset email sent.' }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ success: false, message: err.message || 'Request failed.' }) };
  }
};
