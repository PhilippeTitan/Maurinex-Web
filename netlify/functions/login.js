const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  if (!process.env.DATABASE_URL) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'DATABASE_URL missing.' }) };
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
    const { email, password } = JSON.parse(event.body); // 'email' now contains either email or username

    if (!email || !password) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing fields' }) };
    }

    await client.connect();

    // 1. Find User by Email OR Username
    const userRes = await client.query('SELECT * FROM users WHERE email = $1 OR username = $1', [email]);
    if (userRes.rows.length === 0) {
      return { statusCode: 401, headers, body: JSON.stringify({ message: 'Invalid credentials' }) };
    }

    const user = userRes.rows[0];

    // --- SMART CHECK: Google-Linked Accounts ---
    if (!user.password_hash && user.google_id) {
      return { 
        statusCode: 403, 
        headers, 
        body: JSON.stringify({ message: 'This account is linked to Google. Please use the Google Sign-In button.' }) 
      };
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return { statusCode: 401, headers, body: JSON.stringify({ message: 'Invalid credentials' }) };
    }

    // 2. Attempt to get Profile (Don't crash if table or column is missing)
    let profile = { bookingsCount: 0, streamHours: 0, joinedDate: '2026', accountType: 'Standard', status: 'Active' };
    try {
        const profRes = await client.query('SELECT * FROM profiles WHERE user_id = $1', [user.id]);
        if (profRes.rows[0]) {
            const p = profRes.rows[0];
            profile = {
                bookingsCount: p.bookings_count || 0,
                streamHours: p.stream_hours || 0,
                joinedDate: p.joined_date || '2026',
                accountType: p.account_type || 'Standard',
                status: p.status || 'Active'
            };
        }
    } catch (e) {
        console.warn('Profile fetch failed, using defaults. Error:', e.message);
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
          ...profile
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
    try { await client.end(); } catch (e) {}
  }
};