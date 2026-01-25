const { Client } = require('pg');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const token = event.headers.authorization?.split(' ')[1];
  if (!token) {
    return { statusCode: 401, body: JSON.stringify({ message: 'Unauthorized' }) };
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
      servername: new URL(process.env.DATABASE_URL).hostname
    }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    await client.connect();

    const result = await client.query(`
      SELECT u.username, u.email, u.avatar_url,
             p.bookings_count, p.stream_hours, p.joined_date, p.account_type, p.status, p.default_support_protocol
      FROM users u
      JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [decoded.id]);

    if (result.rows.length === 0) {
      return { statusCode: 404, body: JSON.stringify({ message: 'User not found' }) };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        user: {
          username: result.rows[0].username,
          email: result.rows[0].email,
          avatarUrl: result.rows[0].avatar_url,
          bookingsCount: result.rows[0].bookings_count,
          streamHours: result.rows[0].stream_hours,
          joinedDate: result.rows[0].joined_date,
          accountType: result.rows[0].account_type,
          status: result.rows[0].status,
          protocol: result.rows[0].default_support_protocol
        }
      })
    };

  } catch (error) {
    console.error('Get profile error:', error);
    return {
      statusCode: 401,
      body: JSON.stringify({ message: 'Invalid or expired session' })
    };
  } finally {
    await client.end();
  }
};
