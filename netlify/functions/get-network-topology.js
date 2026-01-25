const { Client } = require('pg');
const jwt = require('jsonwebtoken');

const MANAGER_WHITELIST = ['maurinexus.contact@gmail.com', 'dratomicslicer@gmail.com'];

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  
  const token = event.headers.authorization?.split(' ')[1];
  if (!token) return { statusCode: 401, body: 'Unauthorized' };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    await client.connect();

    // 1. Verify Manager Whitelist
    const userRes = await client.query('SELECT email FROM users WHERE id = $1', [decoded.id]);
    if (!userRes.rows[0] || !MANAGER_WHITELIST.includes(userRes.rows[0].email)) {
        return { statusCode: 403, body: 'Access Denied' };
    }

    // 2. Fetch all Hosters who have channels
    const hostersRes = await client.query(`
        SELECT DISTINCT u.id, u.username, u.avatar_url
        FROM users u
        JOIN channels c ON u.id = c.owner_id
    `);

    const topology = [];

    for (let hoster of hostersRes.rows) {
        // Fetch approved/pending missions for this hoster
        const missionsRes = await client.query(`
            SELECT m.*, u_s.username as streamer_name, u_s.avatar_url as streamer_avatar, c.name as channel_name
            FROM missions m
            JOIN users u_s ON m.streamer_id = u_s.id
            JOIN channels c ON m.channel_id = c.id
            WHERE m.hoster_id = $1 AND m.status IN ('PENDING', 'APPROVED', 'TERMINATION_PENDING')
        `, [hoster.id]);

        if (missionsRes.rows.length > 0) {
            topology.push({
                id: hoster.id,
                username: hoster.username,
                avatar: hoster.avatar_url,
                links: missionsRes.rows.map(m => ({
                    missionId: m.id,
                    streamerName: m.streamer_name,
                    streamerAvatar: m.streamer_avatar,
                    channelName: m.channel_name,
                    status: m.status,
                    protocol: m.support_protocol,
                    price: m.final_price
                }))
            });
        }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, topology })
    };

  } catch (error) {
    console.error('Topology API Error:', error);
    return { statusCode: 500, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
