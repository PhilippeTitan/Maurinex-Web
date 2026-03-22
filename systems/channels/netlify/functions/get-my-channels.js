const { Client } = require('pg');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const token = event.headers.authorization?.split(' ')[1];
  if (!token) return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized' }) };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    await client.connect();

    // Fetch all channels for this owner
    const channelsRes = await client.query(`
      SELECT * FROM channels WHERE owner_id = $1 ORDER BY created_at DESC
    `, [decoded.id]);

    const channels = [];

    for (let chan of channelsRes.rows) {
      const tagsRes = await client.query('SELECT tag_name FROM channel_tags WHERE channel_id = $1', [chan.id]);
      const platformsRes = await client.query('SELECT * FROM channel_platforms WHERE channel_id = $1', [chan.id]);
      
      // Fetch slots with renter info
      const slotsRes = await client.query(`
        SELECT cs.*, u.username as renter_name, m.id as mission_id
        FROM channel_schedules cs
        LEFT JOIN mission_slots ms ON cs.id = ms.schedule_id
        LEFT JOIN missions m ON ms.mission_id = m.id AND m.status = 'APPROVED'
        LEFT JOIN users u ON m.streamer_id = u.id
        WHERE cs.channel_id = $1
      `, [chan.id]);

      channels.push({
        id: chan.id,
        name: chan.name,
        icon: chan.icon,
        price: chan.price,
        duration: chan.duration,
        unit: chan.unit,
        status: chan.status,
        owner: {
            username: chan.owner_name,
            avatarUrl: chan.owner_avatar
        },
        tags: tagsRes.rows.map(r => r.tag_name),
        platforms: platformsRes.rows.map(r => ({
            url: r.url,
            verified: r.verified,
            subCount: r.sub_count,
            title: r.title,
            ytId: r.external_id,
            platform: r.platform,
            thumbnail: r.thumbnail_url
        })),
        slots: slotsRes.rows.map(r => ({
          day: r.day_of_week,
          start: r.start_time.slice(0, 5),
          end: r.end_time.slice(0, 5),
          status: r.status,
          renter: r.renter_name,
          missionId: r.mission_id
        }))
      });
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, channels })
    };

  } catch (error) {
    console.error('Fetch Channels Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
