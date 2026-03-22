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
    const body = JSON.parse(event.body);
    const { missionId, content, type } = body;

    if (!missionId || !content) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing fields' }) };

    await client.connect();

    // 1. Verify user is part of mission
    const missionCheck = await client.query('SELECT streamer_id, hoster_id FROM missions WHERE id = $1', [missionId]);
    if (missionCheck.rows.length === 0) return { statusCode: 404, headers, body: JSON.stringify({ message: 'Mission not found' }) };
    const mission = missionCheck.rows[0];
    const uid = Number(userId);
    const streamerId = Number(mission.streamer_id);
    const hosterId = Number(mission.hoster_id);
    if (uid !== streamerId && uid !== hosterId) {
      return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    // 2. Insert message
    await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, $4)
    `, [missionId, userId, content, type || 'text']);

    // 3. Update mission timestamp
    await client.query('UPDATE missions SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [missionId]);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Message dispatched.' })
    };

  } catch (error) {
    console.error('Send Message Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
