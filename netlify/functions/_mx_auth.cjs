const crypto = require('crypto');

const COOKIE_NAME = 'mx_control_session';
const STATE_COOKIE = 'mx_control_state';
const ADMIN_EMAIL = String(process.env.MX_CONTROL_ADMIN_EMAIL || process.env.MAURINEX_CONTROL_ADMIN_EMAIL || 'maurinexus.contact@gmail.com').trim().toLowerCase();

function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64url(input) {
  const padded = String(input || '').replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(String(input || '').length / 4) * 4, '=');
  return Buffer.from(padded, 'base64').toString('utf8');
}

function secret() {
  const s = String(process.env.MX_CONTROL_JWT_SECRET || process.env.MAURINEX_CONTROL_JWT_SECRET || process.env.MAURAIR_JWT_SECRET || '').trim();
  if (!s) throw new Error('missing_session_secret');
  return s;
}

function signPayload(payload) {
  const body = base64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(fromBase64url(body));
  if (!payload?.email || payload.exp < Math.floor(Date.now() / 1000)) return null;
  if (String(payload.email).toLowerCase() !== ADMIN_EMAIL) return null;
  return payload;
}

function parseCookies(event) {
  const header = event.headers.cookie || event.headers.Cookie || '';
  return Object.fromEntries(String(header).split(';').map((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return ['', ''];
    return [part.slice(0, idx).trim(), decodeURIComponent(part.slice(idx + 1).trim())];
  }).filter(([k]) => k));
}

function cookie(name, value, opts = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (opts.maxAge != null) parts.push(`Max-Age=${opts.maxAge}`);
  if (opts.secure !== false) parts.push('Secure');
  return parts.join('; ');
}

function clearCookie(name) {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`;
}

function sessionCookie(email, profile = {}) {
  const now = Math.floor(Date.now() / 1000);
  const token = signPayload({
    email: String(email || '').trim().toLowerCase(),
    name: profile.name || '',
    picture: profile.picture || '',
    iat: now,
    exp: now + 7 * 24 * 60 * 60,
  });
  return cookie(COOKIE_NAME, token, { maxAge: 7 * 24 * 60 * 60 });
}

function currentUser(event) {
  const token = parseCookies(event)[COOKIE_NAME];
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

function sessionDebug(event) {
  const cookies = parseCookies(event);
  const token = cookies[COOKIE_NAME];
  const [body = '', sig = ''] = String(token || '').split('.');
  const debug = {
    cookieHeaderPresent: !!(event.headers.cookie || event.headers.Cookie),
    cookieNames: Object.keys(cookies),
    sessionCookiePresent: !!token,
    sessionTokenParts: token ? String(token).split('.').length : 0,
    sessionSecretConfigured: !!String(process.env.MX_CONTROL_JWT_SECRET || process.env.MAURINEX_CONTROL_JWT_SECRET || process.env.MAURAIR_JWT_SECRET || '').trim(),
    adminEmail: ADMIN_EMAIL,
  };

  if (!body || !sig) return debug;

  try {
    const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
    const payload = JSON.parse(fromBase64url(body));
    debug.payloadEmail = String(payload.email || '').toLowerCase();
    debug.payloadExpired = Number(payload.exp || 0) < Math.floor(Date.now() / 1000);
    debug.adminEmailMatches = debug.payloadEmail === ADMIN_EMAIL;
    debug.signatureLengthMatches = Buffer.from(sig).length === Buffer.from(expected).length;
    debug.signatureMatches = debug.signatureLengthMatches && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch (error) {
    debug.verifyError = String(error?.message || error || 'verify_failed');
  }

  return debug;
}

function requireAdmin(event) {
  const user = currentUser(event);
  if (!user) {
    return {
      statusCode: 401,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ error: 'unauthorized' }),
    };
  }
  return null;
}

function originFromEvent(event) {
  const proto = event.headers['x-forwarded-proto'] || 'https';
  const host = event.headers.host;
  return `${proto}://${host}`;
}

module.exports = {
  ADMIN_EMAIL,
  COOKIE_NAME,
  STATE_COOKIE,
  clearCookie,
  cookie,
  currentUser,
  originFromEvent,
  parseCookies,
  requireAdmin,
  sessionDebug,
  sessionCookie,
};
