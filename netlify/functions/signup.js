const { Client } = require('pg');
const bcrypt = require('bcryptjs');

exports.handler = async (event) => {
  // Add CORS headers for safety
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

  // Debug: Ensure variable is present
  if (!process.env.DATABASE_URL) {
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'DATABASE_URL is not defined in environment.' }) };
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
      servername: new URL(process.env.DATABASE_URL).hostname
    }
  });

  try {
    const { username, email, password, googleId, avatarUrl } = JSON.parse(event.body);

    if (!username || !email || !password) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing required fields' }) };
    }

    await client.connect();

    // Check if user exists
    const checkUser = await client.query('SELECT id FROM users WHERE email = $1 OR username = $2', [email, username]);
    if (checkUser.rows.length > 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Username or Email already registered' }) };
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    // Insert user with optional Google fields
    const newUser = await client.query(
      'INSERT INTO users (username, email, password_hash, google_id, avatar_url) VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email',
      [username, email, hash, googleId || null, avatarUrl || null]
    );

    const userId = newUser.rows[0].id;

    // Create profile
    await client.query('INSERT INTO profiles (user_id) VALUES ($1)', [userId]);

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        user: {
          id: userId,
          username: newUser.rows[0].username,
          email: newUser.rows[0].email
        }
      })
    };

  } catch (error) {
    console.error('Signup Exception:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        message: 'Internal Server Error', 
        details: error.message,
        hint: 'Verify that the users and profiles tables exist in Neon.'
      })
    };
  } finally {
    try {
      await client.end();
    } catch (e) {
      // Ignore cleanup errors
    }
  }
};