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
    const { missionId, status, supportProtocol } = JSON.parse(event.body);

    if (!missionId || !status) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing fields' }) };

    await client.connect();
    await client.query('BEGIN');

    // 1. Verify user is the Hoster of this mission
    const missionCheck = await client.query('SELECT hoster_id, title, final_price FROM missions WHERE id = $1', [missionId]);
    if (missionCheck.rows.length === 0) throw new Error('Mission not found');
    
    const mission = missionCheck.rows[0];
    if (mission.hoster_id !== userId) return { statusCode: 403, headers, body: JSON.stringify({ message: 'Only hosters can update status' }) };

    // 2. Update Mission Status and potentially Protocol
    let updateQuery = 'UPDATE missions SET status = $1, updated_at = CURRENT_TIMESTAMP';
    let params = [status, missionId];

    if (supportProtocol) {
        updateQuery += ', support_protocol = $3';
        params.push(supportProtocol);
    }

    await client.query(updateQuery + ' WHERE id = $2', params);

    // 3. If APPROVED, Lock the associated schedules
    if (status === 'APPROVED') {
        await client.query(`
            UPDATE channel_schedules 
            SET status = 'rented' 
            WHERE id IN (SELECT schedule_id FROM mission_slots WHERE mission_id = $1)
        `, [missionId]);

        const protocolName = supportProtocol === 'MANAGED' ? 'Neural Assist' : 'Manual';

        // Add System Message
        await client.query(`
            INSERT INTO messages (mission_id, sender_id, content, type)
            VALUES ($1, $2, $3, 'system')
        `, [missionId, userId, `Handshake Authorized. Protocol: ${protocolName}. Uplink established at $${mission.final_price}.`]);
    } else if (status === 'REJECTED') {
        // Add System Message
        await client.query(`
            INSERT INTO messages (mission_id, sender_id, content, type)
            VALUES ($1, $2, $3, 'system')
        `, [missionId, userId, `Uplink Terminated by Hoster.`]);
    }

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: `Mission ${status.toLowerCase()} successfully.` })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Update Mission Status Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
