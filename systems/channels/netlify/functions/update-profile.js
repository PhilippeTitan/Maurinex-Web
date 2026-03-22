const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const token = event.headers.authorization?.split(' ')[1];
  if (!token) return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized' }) };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { username, email, newPassword, avatarUrl } = JSON.parse(event.body);

    await client.connect();
    await client.query('BEGIN');

    // 1. Update User Details
    let query = 'UPDATE users SET username = $1, email = $2';
    let params = [username, email, decoded.id];

    if (avatarUrl) {
        query += ', avatar_url = $4';
        params.push(avatarUrl);
    }

    // 2. If providing a new password
    if (newPassword && newPassword.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(newPassword, salt);
      const passIdx = params.length + 1;
      query += `, password_hash = $${passIdx} WHERE id = $3`;
      params.push(hash);
    } else {
      query += ' WHERE id = $3';
    }

    const result = await client.query(query + ' RETURNING *', params);

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: 'Profile updated and synchronized.',
        user: {
          username: result.rows[0].username,
          email: result.rows[0].email,
          avatarUrl: result.rows[0].avatar_url
        }
      })
    };

  } catch (error) {
    console.error('Update Profile Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Update failed', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
