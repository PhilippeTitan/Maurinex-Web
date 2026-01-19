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
    const { code } = JSON.parse(event.body);
    
    const clientKey = process.env.TIKTOK_CLIENT_KEY;
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

    // 1. Exchange code for access token
    const tokenRes = await fetch('https://open-api.tiktok.com/oauth/access_token/', {
      method: 'POST',
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();

    if (tokenData.message === 'error') {
        throw new Error(tokenData.data?.description || 'TikTok Token Exchange Error');
    }

    const accessToken = tokenData.data?.access_token;
    const openId = tokenData.data?.open_id;

    // 2. Get User info
    const userRes = await fetch('https://open-api.tiktok.com/user/info/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        open_id: openId,
        access_token: accessToken,
        fields: ['display_name', 'avatar_url', 'union_id']
      })
    });
    const userData = await userRes.json();
    const ttUser = userData.data?.user;

    if (!openId) {
        throw new Error('Invalid TikTok response');
    }

    await client.connect();

    // 3. Check if user with this TikTok OpenID exists
    let userResDB = await client.query('SELECT * FROM users WHERE tiktok_id = $1', [openId]);
    let user;

    if (userResDB.rows.length > 0) {
      user = userResDB.rows[0];
      if (ttUser?.avatar_url && user.avatar_url !== ttUser.avatar_url) {
          await client.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [ttUser.avatar_url, user.id]);
      }
    } else {
      // 4. Create New Account (TikTok doesn't always provide email, so we use OpenID based username)
      const username = (ttUser?.display_name ? ttUser.display_name.replace(/\s+/g, '').toLowerCase() : 'tt_user') + Math.floor(Math.random() * 1000);
      const newUser = await client.query(
        'INSERT INTO users (username, tiktok_id, avatar_url) VALUES ($1, $2, $3) RETURNING *',
        [username, openId, ttUser?.avatar_url || null]
      );
      user = newUser.rows[0];
      
      // Initialize Profile
      await client.query('INSERT INTO profiles (user_id) VALUES ($1)', [user.id]);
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
    console.error('TikTok Auth Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Authentication failed', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
