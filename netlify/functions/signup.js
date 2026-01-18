const { Client } = require('pg');
const bcrypt = require('bcryptjs');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    const { username, email, password } = JSON.parse(event.body);

    if (!username || !email || !password) {
      return { statusCode: 400, body: JSON.stringify({ message: 'Missing fields' }) };
    }

    await client.connect();

    // Check if user exists
    const checkUser = await client.query('SELECT id FROM users WHERE email = $1 OR username = $2', [email, username]);
    if (checkUser.rows.length > 0) {
      return { statusCode: 400, body: JSON.stringify({ message: 'User or Email already exists' }) };
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    // Insert user
    const newUser = await client.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, hash]
    );

    const userId = newUser.rows[0].id;

    // Create empty profile
    await client.query('INSERT INTO profiles (user_id) VALUES ($1)', [userId]);

    return {
      statusCode: 201,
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
    console.error('Signup error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal Server Error', error: error.message })
    };
  } finally {
    await client.end();
  }
};
