const { Client } = require('pg');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const username = event.queryStringParameters.username;
  if (!username) return { statusCode: 400, body: 'Missing username' };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  try {
    await client.connect();

    // Fetch user and profile info
    const result = await client.query(`
      SELECT u.username, u.avatar_url, p.account_type, p.joined_date, p.bookings_count, p.stream_hours
      FROM users u
      JOIN profiles p ON u.id = p.user_id
      WHERE u.username = $1
    `, [username]);

    if (result.rows.length === 0) {
      return { statusCode: 404, headers, body: JSON.stringify({ message: 'User not found' }) };
    }

    const user = result.rows[0];

    // Fetch their channel reach (summary)
    const channelRes = await client.query(`
        SELECT SUM(cp.sub_count) as total_reach
        FROM channels c
        JOIN channel_platforms cp ON c.id = cp.channel_id
        WHERE c.owner_id = (SELECT id FROM users WHERE username = $1)
    `, [username]);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        intel: {
          username: user.username,
          avatarUrl: user.avatar_url,
          role: user.account_type,
          joined: user.joined_date,
          bookings: user.bookings_count,
          hours: user.stream_hours,
          reach: channelRes.rows[0].total_reach || 0
        }
      })
    };

  } catch (error) {
    console.error('Intel API Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Internal Server Error' }) };
  } finally {
    await client.end();
  }
};
