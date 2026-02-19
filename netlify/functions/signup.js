const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function ensureWelcomeMission(client, newUserId, newUsername) {
  const mainUsername = (process.env.MAURINEX_WELCOME_USERNAME || 'Maurinex').trim();
  const fallbackMessage = `Welcome ${newUsername || 'to Maurinex'}! This is your direct line to Maurinex support. Ask anything and we will assist quickly.`;
  const welcomeMessage = (process.env.MAURINEX_WELCOME_MESSAGE || fallbackMessage).trim();

  // Resolve main Maurinex account
  const mainUserRes = await client.query(
    'SELECT id, username FROM users WHERE LOWER(username) = LOWER($1) ORDER BY id ASC LIMIT 1',
    [mainUsername]
  );
  if (!mainUserRes.rows.length) return;
  const mainUserId = mainUserRes.rows[0].id;
  if (Number(mainUserId) === Number(newUserId)) return;

  // Prevent duplicate onboarding mission
  const existingRes = await client.query(
    `SELECT id
       FROM missions
      WHERE streamer_id = $1
        AND hoster_id = $2
        AND category = 'ONBOARDING'
      ORDER BY created_at DESC
      LIMIT 1`,
    [newUserId, mainUserId]
  );
  let missionId = existingRes.rows[0] && existingRes.rows[0].id;

  if (!missionId) {
    // Use main account channel for visibility in inbox query joins.
    let channelRes = await client.query(
      'SELECT id, name FROM channels WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1',
      [mainUserId]
    );

    if (!channelRes.rows.length) {
      channelRes = await client.query(
        `INSERT INTO channels (owner_id, name, icon, price, duration, unit, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, name`,
        [mainUserId, 'Maurinex Welcome', '💬', 0, 0, 'min', 'ONLINE']
      );
    }

    const channelId = channelRes.rows[0].id;
    const missionRes = await client.query(
      `INSERT INTO missions (streamer_id, hoster_id, channel_id, title, description, category, final_price, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        newUserId,
        mainUserId,
        channelId,
        'Welcome Thread',
        'Auto-created onboarding thread for direct support access.',
        'ONBOARDING',
        0,
        'APPROVED'
      ]
    );
    missionId = missionRes.rows[0].id;
  }

  // Inject first welcome message if none exists from main user in this mission
  const hasWelcomeRes = await client.query(
    'SELECT id FROM messages WHERE mission_id = $1 AND sender_id = $2 ORDER BY created_at ASC LIMIT 1',
    [missionId, mainUserId]
  );
  if (!hasWelcomeRes.rows.length) {
    await client.query(
      `INSERT INTO messages (mission_id, sender_id, content, type)
       VALUES ($1, $2, $3, $4)`,
      [missionId, mainUserId, welcomeMessage, 'system']
    );
    await client.query('UPDATE missions SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [missionId]);
  }
}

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

    // Best-effort onboarding thread/message injection.
    try {
      await ensureWelcomeMission(client, userId, newUser.rows[0].username);
    } catch (welcomeErr) {
      console.warn('Signup welcome thread skipped:', welcomeErr.message);
    }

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
