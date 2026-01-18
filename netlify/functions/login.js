const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  if (!process.env.DATABASE_URL) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'DATABASE_URL missing.' }) };
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const { email, password } = JSON.parse(event.body);

    if (!email || !password) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing fields' }) };
    }

    await client.connect();

    // Defensive query: select only what's absolutely verified to exist
    // and attempt to fetch the profile data. If joined_date is missing, 
    // it will be caught in the catch block or return undefined.
    const result = await client.query(`
      SELECT u.id, u.username, u.email, u.password_hash, 
             p.bookings_count, p.stream_hours, p.account_type, p.status
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.email = $1
    `, [email]);

    if (result.rows.length === 0) {
      return { statusCode: 401, headers, body: JSON.stringify({ message: 'Authentication failed' }) };
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      return { statusCode: 401, headers, body: JSON.stringify({ message: 'Authentication failed' }) };
    }

    // Try to get joined_date separately to pinpoint the fail
    let joinedDate = '2026';
    try {
        const dateCheck = await client.query('SELECT joined_date FROM profiles WHERE user_id = $1', [user.id]);
        if(dateCheck.rows[0]) joinedDate = dateCheck.rows[0].joined_date;
    } catch(e) {
        console.warn('joined_date column indeed missing, using default');
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          bookingsCount: user.bookings_count || 0,
          streamHours: user.stream_hours || 0,
          joinedDate: joinedDate,
          accountType: user.account_type || 'Standard',
          status: user.status || 'Active'
        }
      })
    };

  } catch (error) {
    console.error('Login Exception:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    try {
      await client.end();
    } catch (e) {}
  }
};
