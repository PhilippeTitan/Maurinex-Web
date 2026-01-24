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
    const streamerId = decoded.id;
    const body = JSON.parse(event.body);
    const { channelId, title, category, description, counterOffer, selectedSlots, duration, supportProtocol } = body;

    await client.connect();
    await client.query('BEGIN');

    // 1. Get Hoster ID from Channel
    const chanRes = await client.query('SELECT owner_id FROM channels WHERE id = $1', [channelId]);
    if (chanRes.rows.length === 0) {
        throw new Error('Target channel not found');
    }
    const hosterId = chanRes.rows[0].owner_id;

    if (hosterId === streamerId) {
        throw new Error('You cannot book your own channel');
    }

    // 2. Insert Mission
    const missionRes = await client.query(`
        INSERT INTO missions (streamer_id, hoster_id, channel_id, title, category, description, final_price, status, contract_duration, support_protocol)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING', $8, $9)
        RETURNING id
    `, [streamerId, hosterId, channelId, title, category, description, counterOffer, duration || '1 Week', supportProtocol || 'MANUAL']);
    
    const missionId = missionRes.rows[0].id;

    // 3. Link Slots (We need to find the schedule IDs based on day/time for this channel)
    for (const slot of selectedSlots) {
        const schedRes = await client.query(`
            SELECT id FROM channel_schedules 
            WHERE channel_id = $1 AND day_of_week = $2 AND start_time = $3 AND end_time = $4
        `, [channelId, slot.day, slot.start, slot.end]);

        if (schedRes.rows.length > 0) {
            await client.query(`
                INSERT INTO mission_slots (mission_id, schedule_id)
                VALUES ($1, $2)
            `, [missionId, schedRes.rows[0].id]);
        }
    }

    // 4. Initial System Message
    await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, 'system')
    `, [missionId, streamerId, `Initial mission request dispatched: ${title}. Counter-offer: $${counterOffer}.`]);

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, missionId, message: 'Mission request dispatched successfully.' })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Create Mission Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
