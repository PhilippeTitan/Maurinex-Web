const { Client } = require('pg');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const token = event.headers.authorization?.split(' ')[1];
  if (!token) return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized' }) };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });
  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;
    const { missionId, reason } = JSON.parse(event.body || '{}');
    if (!missionId) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing missionId' }) };

    await client.connect();
    await client.query('BEGIN');

    const mRes = await client.query(
      'SELECT id, streamer_id, hoster_id, status FROM missions WHERE id = $1',
      [missionId]
    );
    if (!mRes.rows.length) throw new Error('Mission not found');
    const m = mRes.rows[0];
    if (Number(m.streamer_id) !== Number(userId) && Number(m.hoster_id) !== Number(userId)) {
      return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    if (String(m.status).toUpperCase() === 'APPROVED') {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Use termination flow for approved contracts.' }) };
    }

    await client.query(
      `UPDATE missions
       SET status = 'REJECTED', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [missionId]
    );

    const actorRole = Number(m.streamer_id) === Number(userId) ? 'Streamer' : 'Hoster';
    await client.query(
      `INSERT INTO messages (mission_id, sender_id, content, type)
       VALUES ($1, $2, $3, 'system')`,
      [missionId, userId, `Contract canceled by ${actorRole}.${reason ? ` Reason: ${reason}` : ''}`]
    );

    await client.query('COMMIT');
    return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Cancel Mission Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};

