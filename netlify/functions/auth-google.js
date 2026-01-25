const { Client } = require('pg');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  
  const googleClient = new OAuth2Client(clientId, clientSecret);

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const { credential, isSignup } = JSON.parse(event.body);
    
    // 1. Verify Google Token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    await client.connect();

    // 2. Check if user with this Google ID exists
    let userRes = await client.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
    let user;

    if (userRes.rows.length > 0) {
      user = userRes.rows[0];
      
      // If user is in Signup mode but account ALREADY exists -> Reject
      if (isSignup) {
          return {
              statusCode: 400,
              headers,
              body: JSON.stringify({ 
                  success: false, 
                  message: "This Google account is already linked to a Maurinex profile. Please switch to the Log In tab." 
              })
          };
      }
    } else {
      // 3. Check if user with this EMAIL exists (Linking Logic)
      let emailRes = await client.query('SELECT * FROM users WHERE email = $1', [email]);
      
      if (emailRes.rows.length > 0) {
        // If user is in Signup mode but email ALREADY exists -> Reject
        if (isSignup) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ 
                    success: false, 
                    message: "An account with this email already exists. Please log in to link your Google ID." 
                })
            };
        }

        // Link Google ID to existing email account (This is a Login Failsafe)
        const updated = await client.query(
          'UPDATE users SET google_id = $1, avatar_url = $2 WHERE email = $3 RETURNING *',
          [googleId, picture, email]
        );
        user = updated.rows[0];
      } else {
        // 4. Create New Account (Failsafe: Always allow finalization if no account found)
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                status: 'NEED_FINALIZATION',
                googleData: {
                    email,
                    googleId,
                    name,
                    picture
                }
            })
        };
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
    console.error('Google Auth Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Authentication failed', details: error.message })
    };
  } finally {
    try { await client.end(); } catch (e) {}
  }
};
