const crypto = require('crypto');

function getAblyKey() {
  const direct = String(process.env.ABLY_API_KEY || process.env.ABLY_KEY || process.env.ABLY_TOKEN || '').trim();
  if (direct.includes(':')) return direct;

  const keyName = String(process.env.ABLY_KEY_NAME || process.env.ABLY_APP_KEY || process.env.ABLY_APP_ID || '').trim();
  const keySecret = String(process.env.ABLY_KEY_SECRET || process.env.ABLY_SECRET || '').trim();
  if (keyName && keySecret) return `${keyName}:${keySecret}`;

  return direct;
}

function splitKey() {
  const key = getAblyKey();
  const [keyName, keySecret] = key.split(':');
  if (!keyName || !keySecret) return null;
  return { key, keyName, keySecret };
}

function canonicalCapability(capability) {
  const sorted = {};
  for (const channel of Object.keys(capability || {}).sort()) {
    sorted[channel] = [...capability[channel]].sort();
  }
  return JSON.stringify(sorted);
}

function createTokenRequest(clientId, capability, ttl = 60 * 60 * 1000) {
  const parts = splitKey();
  if (!parts) throw new Error('missing_ably_api_key');
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(16).toString('hex');
  const capabilityText = canonicalCapability(capability);
  const signText = `${parts.keyName}\n${ttl}\n${capabilityText}\n${clientId || ''}\n${timestamp}\n${nonce}\n`;
  const mac = crypto.createHmac('sha256', parts.keySecret).update(signText, 'utf8').digest('base64');
  return {
    keyName: parts.keyName,
    ttl,
    capability: capabilityText,
    clientId: clientId || undefined,
    timestamp,
    nonce,
    mac,
  };
}

async function publishAbly(channel, name, data) {
  const parts = splitKey();
  if (!parts) return false;
  const res = await fetch(`https://rest.ably.io/channels/${encodeURIComponent(channel)}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(parts.key).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([{ name, data }]),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`ably_publish_${res.status}${detail ? `:${detail.slice(0, 120)}` : ''}`);
  }
  return true;
}

async function handler() {
  return {
    statusCode: 200,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    },
    body: JSON.stringify({
      ok: true,
      module: '_mx_ably',
      message: 'helper_module_ok',
      callableTokenEndpoint: '/.netlify/functions/mx_ably_token',
    }),
  };
}

module.exports = { createTokenRequest, publishAbly, handler };
