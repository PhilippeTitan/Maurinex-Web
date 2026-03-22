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
    const { missionId, reason } = JSON.parse(event.body);

    await client.connect();

    // 1. Verify user is part of mission and mission is APPROVED (Active)
    const res = await client.query('SELECT streamer_id, hoster_id, status FROM missions WHERE id = $1', [missionId]);
    if (res.rows.length === 0) throw new Error('Mission not found');
    
    const m = res.rows[0];
    if (m.streamer_id !== userId && m.hoster_id !== userId) throw new Error('Forbidden');
    if (m.status !== 'APPROVED') throw new Error('Only active missions can be terminated');

    // 2. Mark as TERMINATION_PENDING
    await client.query(`
        UPDATE missions 
        SET status = 'TERMINATION_PENDING', 
            termination_requested_by = $1,
            termination_reason = $2,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
    `, [userId, reason || 'No reason provided', missionId]);

    // 3. System Message
    await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, 'system')
    `, [missionId, userId, `Termination protocol initiated. Awaiting mutual handshake to release slots.`]);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Termination requested. Awaiting other party.' })
    };

  } catch (error) {
    console.error('Request Termination Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
