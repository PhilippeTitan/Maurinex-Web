const { ADMIN_EMAIL, STATE_COOKIE, clearCookie, originFromEvent, parseCookies, sessionCookie } = require('./_mx_auth.cjs');

function redirect(location, cookies = []) {
  return {
    statusCode: 302,
    headers: {
      Location: location,
    },
    ...(cookies.length ? { multiValueHeaders: { 'Set-Cookie': cookies } } : {}),
    body: '',
  };
}

exports.handler = async (event) => {
  const params = event.queryStringParameters || {};
  const code = String(params.code || '').trim();
  const state = String(params.state || '').trim();
  const savedState = parseCookies(event)[STATE_COOKIE];
  if (!code || !state || !savedState || state !== savedState) {
    return redirect('/mx-control/?error=bad_state', [clearCookie(STATE_COOKIE)]);
  }

  const clientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return redirect('/mx-control/?error=google_oauth_missing', [clearCookie(STATE_COOKIE)]);
  }

  const origin = originFromEvent(event);
  const redirectUri = `${origin}/.netlify/functions/mx_auth_callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) throw new Error('token_exchange_failed');

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await userRes.json();
    const email = String(profile.email || '').trim().toLowerCase();
    if (!userRes.ok || !email) throw new Error('profile_failed');
    if (email !== ADMIN_EMAIL) return redirect('/mx-control/?error=forbidden', [clearCookie(STATE_COOKIE)]);

    return redirect('/mx-control/', [clearCookie(STATE_COOKIE), sessionCookie(email, profile)]);
  } catch {
    return redirect('/mx-control/?error=auth_failed', [clearCookie(STATE_COOKIE)]);
  }
};
