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
    const { missionId, newPrice } = JSON.parse(event.body);

    await client.connect();
    await client.query('BEGIN');

    // 1. Verify user is Hoster
    const missionRes = await client.query('SELECT hoster_id FROM missions WHERE id = $1', [missionId]);
    if (missionRes.rows.length === 0) throw new Error('Mission not found');
    if (missionRes.rows[0].hoster_id !== userId) throw new Error('Only Hosters can initiate counter-offers');

    // 2. Update Mission Price & Status
    await client.query(`
        UPDATE missions 
        SET final_price = $1, status = 'PENDING', updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
    `, [newPrice, missionId]);

    // 3. Log Negotiation
    await client.query(`
        INSERT INTO mission_negotiations (mission_id, offered_by, price)
        VALUES ($1, $2, $3)
    `, [missionId, userId, newPrice]);

    // 4. System Message
    await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, 'system')
    `, [missionId, userId, `Counter-offer dispatched: $${newPrice}. Awaiting Streamer approval.`]);

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Counter-offer sent.' })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Counter Offer Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
