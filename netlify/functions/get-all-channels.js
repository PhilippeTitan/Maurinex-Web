const { Client } = require('pg');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  try {
    await client.connect();

    // Fetch all channels that HAVE at least one schedule slot (meaning they are ready for booking)
    const channelsRes = await client.query(`
      SELECT DISTINCT c.*, u.username as owner_name, u.avatar_url as owner_avatar
      FROM channels c
      JOIN users u ON c.owner_id = u.id
      JOIN channel_schedules cs ON c.id = cs.channel_id
      ORDER BY c.created_at DESC
    `);

    const channels = [];

    for (let chan of channelsRes.rows) {
      const tagsRes = await client.query('SELECT tag_name FROM channel_tags WHERE channel_id = $1', [chan.id]);
      const platformsRes = await client.query('SELECT * FROM channel_platforms WHERE channel_id = $1', [chan.id]);
      const slotsRes = await client.query('SELECT day_of_week, start_time, end_time, status FROM channel_schedules WHERE channel_id = $1', [chan.id]);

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
          status: r.status
        }))
      });
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, channels })
    };

  } catch (error) {
    console.error('Fetch All Channels Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
