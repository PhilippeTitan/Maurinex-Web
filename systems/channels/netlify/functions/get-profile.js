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
             p.bookings_count, p.stream_hours, p.joined_date, p.account_type, p.status
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1
    `, [decoded.id]);

    if (result.rows.length === 0) {
      return { statusCode: 404, body: JSON.stringify({ message: 'User not found' }) };
    }

    const row = result.rows[0];
    if (row.bookings_count === null) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: 'Profile not found' })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        user: {
          username: row.username,
          email: row.email,
          avatarUrl: row.avatar_url,
          bookingsCount: row.bookings_count,
          streamHours: row.stream_hours,
          joinedDate: row.joined_date,
          accountType: row.account_type,
          status: row.status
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
