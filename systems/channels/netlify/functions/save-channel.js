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
    const body = JSON.parse(event.body);
    const { id, name, icon, price, duration, unit, tags, platforms, slots } = body;

    await client.connect();
    await client.query('BEGIN'); // Start transaction

    // 0. Handle Deletion
    if (body.delete && id) {
      // Cascade delete is usually handled by DB constraints, but let's be explicit if needed
      // Actually, standard Maurinex DB setup uses ON DELETE CASCADE
      await client.query('DELETE FROM channels WHERE id = $1 AND owner_id = $2', [id, decoded.id]);
      await client.query('COMMIT');
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, message: 'Channel purged successfully.' })
      };
    }

    let channelId = id;

    // 1. Upsert Channel
    if (channelId) {
      // Update existing
      await client.query(`
        UPDATE channels 
        SET name = $1, icon = $2, price = $3, duration = $4, unit = $5
        WHERE id = $6 AND owner_id = $7
      `, [name, icon, price, duration, unit, channelId, decoded.id]);
    } else {
      // Create new - with dynamic naming 'Node Group X'
      const countRes = await client.query('SELECT COUNT(*) FROM channels WHERE owner_id = $1', [decoded.id]);
      const nextNum = parseInt(countRes.rows[0].count) + 1;
      const finalName = name || `Node Group ${nextNum}`;

      const newChan = await client.query(`
        INSERT INTO channels (owner_id, name, icon, price, duration, unit)
        VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
      `, [decoded.id, finalName, icon, price, duration, unit]);
      channelId = newChan.rows[0].id;
    }

    // 2. Sync Tags (Delete & Re-insert)
    await client.query('DELETE FROM channel_tags WHERE channel_id = $1', [channelId]);
    for (const tag of tags || []) {
      await client.query('INSERT INTO channel_tags (channel_id, tag_name) VALUES ($1, $2)', [channelId, tag]);
    }

    // 3. Sync Platforms
    await client.query('DELETE FROM channel_platforms WHERE channel_id = $1', [channelId]);
    for (const plat of platforms || []) {
      const url = typeof plat === 'string' ? plat : plat.url;
      const verified = typeof plat === 'object' ? !!plat.verified : false;
      const subCount = typeof plat === 'object' ? parseInt(plat.subCount || 0) : 0;
      const title = typeof plat === 'object' ? plat.title : null;
      const externalId = typeof plat === 'object' ? plat.ytId : null;
      const platformType = typeof plat === 'object' ? plat.platform : 'youtube';
      const thumbnail = typeof plat === 'object' ? (plat.thumbnail || plat.thumbnail_url) : null;

      await client.query(`
        INSERT INTO channel_platforms (channel_id, platform, external_id, title, thumbnail_url, sub_count, verified, url) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [channelId, platformType, externalId, title, thumbnail, subCount, verified, url]);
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
