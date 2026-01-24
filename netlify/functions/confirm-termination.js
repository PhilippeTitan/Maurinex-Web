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
    const { missionId } = JSON.parse(event.body);

    await client.connect();
    await client.query('BEGIN');

    // 1. Verify state
    const res = await client.query('SELECT * FROM missions WHERE id = $1', [missionId]);
    if (res.rows.length === 0) throw new Error('Mission not found');
    const m = res.rows[0];

    if (m.status !== 'TERMINATION_PENDING') throw new Error('No termination request found');
    if (m.termination_requested_by === userId) throw new Error('You cannot confirm your own request');
    if (m.streamer_id !== userId && m.hoster_id !== userId) throw new Error('Forbidden');

    // 2. Finalize Mission
    await client.query("UPDATE missions SET status = 'COMPLETED', updated_at = CURRENT_TIMESTAMP WHERE id = $1", [missionId]);

    // 3. Release Slots
    await client.query(`
        UPDATE channel_schedules 
        SET status = 'available' 
        WHERE id IN (SELECT schedule_id FROM mission_slots WHERE mission_id = $1)
    `, [missionId]);

    // 4. System Message
    await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, 'system')
    `, [missionId, userId, `Handshake confirmed. Mission archived. Infrastructure released.`]);

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Mission terminated and slots released.' })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Confirm Termination Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
