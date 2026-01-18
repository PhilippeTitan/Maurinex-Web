const { Client } = require('pg');
const fetch = require('node-fetch');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const { accessToken } = JSON.parse(event.body);
    
    const clientId = process.env.FACEBOOK_APP_ID;
    const clientSecret = process.env.FACEBOOK_CLIENT_SECRET;
    
    // 1. Verify token and get user data from Facebook
    const fbRes = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`);
    const fbUser = await fbRes.json();

    if (!fbUser.id) {
        throw new Error('Invalid Facebook token');
    }

    const { id: fbId, email, name, picture } = fbUser;
    const avatarUrl = picture?.data?.url;

    await client.connect();

    // 2. Check if user with this Facebook ID exists
    let userRes = await client.query('SELECT * FROM users WHERE facebook_id = $1', [fbId]);
    let user;

    if (userRes.rows.length > 0) {
      user = userRes.rows[0];
      // Update avatar if changed
      if (avatarUrl && user.avatar_url !== avatarUrl) {
          await client.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [avatarUrl, user.id]);
      }
    } else {
      // 3. Check by email for linking
      let emailRes = await client.query('SELECT * FROM users WHERE email = $1', [email]);
      
      if (emailRes.rows.length > 0) {
        const updated = await client.query(
          'UPDATE users SET facebook_id = $1, avatar_url = $2 WHERE email = $3 RETURNING *',
          [fbId, avatarUrl, email]
        );
        user = updated.rows[0];
      } else {
        // 4. Create New Account
        const username = (email ? email.split('@')[0] : name.replace(/\s+/g, '').toLowerCase()) + Math.floor(Math.random() * 1000);
        const newUser = await client.query(
          'INSERT INTO users (username, email, facebook_id, avatar_url) VALUES ($1, $2, $3, $4) RETURNING *',
          [username, email || null, fbId, avatarUrl]
        );
        user = newUser.rows[0];
        
        // Initialize Profile
        await client.query('INSERT INTO profiles (user_id) VALUES ($1)', [user.id]);
      }
    }

    // 5. Fetch Profile Stats
    const profRes = await client.query('SELECT * FROM profiles WHERE user_id = $1', [user.id]);
    const p = profRes.rows[0] || {};

    // 6. Generate Session Token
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
          avatarUrl: user.avatar_url,
          bookingsCount: p.bookings_count || 0,
          streamHours: p.stream_hours || 0,
          joinedDate: p.joined_date || '2026'
        }
      })
    };

  } catch (error) {
    console.error('Facebook Auth Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Authentication failed', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
