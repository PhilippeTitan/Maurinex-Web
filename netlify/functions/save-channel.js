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
    const { id, name, icon, price, duration, unit, tags, platforms, slots } = JSON.parse(event.body);

    await client.connect();
    await client.query('BEGIN'); // Start transaction

    let channelId = id;

    // 1. Upsert Channel
    if (channelId) {
      // Update existing
      await client.query(`
        UPDATE channels 
        SET name = $1, icon = $2, rate_price = $3, rate_duration = $4, rate_unit = $5
        WHERE id = $6 AND owner_id = $7
      `, [name, icon, price, duration, unit, channelId, decoded.id]);
    } else {
      // Create new
      const newChan = await client.query(`
        INSERT INTO channels (owner_id, name, icon, rate_price, rate_duration, rate_unit)
        VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
      `, [decoded.id, name, icon, price, duration, unit]);
      channelId = newChan.rows[0].id;
    }

    // 2. Sync Tags (Delete & Re-insert)
    await client.query('DELETE FROM channel_tags WHERE channel_id = $1', [channelId]);
    for (const tag of tags) {
      await client.query('INSERT INTO channel_tags (channel_id, tag_name) VALUES ($1, $2)', [channelId, tag]);
    }

    // 3. Sync Platforms
    await client.query('DELETE FROM channel_platforms WHERE channel_id = $1', [channelId]);
    for (const plat of platforms) {
      // Support both old string format and new object format
      const url = typeof plat === 'string' ? plat : plat.url;
      const verified = typeof plat === 'object' ? !!plat.verified : false;
      const subCount = typeof plat === 'object' ? parseInt(plat.subCount || 0) : 0;
      const title = typeof plat === 'object' ? plat.title : null;
      const ytId = typeof plat === 'object' ? plat.ytId : null;

      await client.query(`
        INSERT INTO channel_platforms (channel_id, platform_url, is_verified, subscriber_count, platform_title, external_id) 
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [channelId, url, verified, subCount, title, ytId]);
    }

    // 4. Sync Slots
    await client.query('DELETE FROM channel_schedules WHERE channel_id = $1', [channelId]);
    for (const slot of slots) {
      await client.query(`
        INSERT INTO channel_schedules (channel_id, day_of_week, start_time, end_time, status)
        VALUES ($1, $2, $3, $4, $5)
      `, [channelId, slot.day, slot.start, slot.end, slot.status]);
    }

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, channelId, message: 'Channel configuration saved successfully.' })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Save Channel Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
