const { Client } = require('pg');
const jwt = require('jsonwebtoken');

async function ensureDirectMaurinexInbox(client, userId, username) {
  const mainUsername = (process.env.MAURINEX_WELCOME_USERNAME || 'Maurinex').trim();
  const mainEmail = (process.env.MAURINEX_WELCOME_EMAIL || 'maurinex.contact@gmail.com').trim().toLowerCase();
  const fallbackMessage = `Welcome ${username || 'to Maurinex'}! This is your direct line to Maurinex support.`;

  const mainUserRes = await client.query(
    `SELECT id, username
       FROM users
      WHERE LOWER(email) = $1 OR LOWER(username) = LOWER($2)
      ORDER BY CASE WHEN LOWER(email) = $1 THEN 0 ELSE 1 END, id ASC
      LIMIT 1`,
    [mainEmail, mainUsername]
  );
  if (!mainUserRes.rows.length) return;
  const mainUserId = mainUserRes.rows[0].id;
  if (Number(mainUserId) === Number(userId)) return;

  const existingRes = await client.query(
    `SELECT id
       FROM missions
      WHERE streamer_id = $1
        AND hoster_id = $2
        AND category = 'ONBOARDING'
      ORDER BY created_at DESC
      LIMIT 1`,
    [userId, mainUserId]
  );

  let missionId = existingRes.rows[0] && existingRes.rows[0].id;
  if (!missionId) {
    let channelRes = await client.query(
      'SELECT id FROM channels WHERE owner_id = $1 ORDER BY created_at ASC LIMIT 1',
      [mainUserId]
    );

    if (!channelRes.rows.length) {
      channelRes = await client.query(
        `INSERT INTO channels (owner_id, name, icon, price, duration, unit, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [mainUserId, 'Maurinex Welcome', 'chat', 0, 0, 'min', 'ONLINE']
      );
    }

    missionId = channelRes.rows[0] && channelRes.rows[0].id
      ? (await client.query(
          `INSERT INTO missions (streamer_id, hoster_id, channel_id, title, description, category, final_price, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id`,
          [
            userId,
            mainUserId,
            channelRes.rows[0].id,
            'Welcome Thread',
            'Auto-created support thread with Maurinex.',
            'ONBOARDING',
            0,
            'APPROVED'
          ]
        )).rows[0].id
      : null;
  }

  if (!missionId) return;

  const hasWelcomeRes = await client.query(
    'SELECT id FROM messages WHERE mission_id = $1 AND sender_id = $2 ORDER BY created_at ASC LIMIT 1',
    [missionId, mainUserId]
  );
  if (!hasWelcomeRes.rows.length) {
    await client.query(
      `INSERT INTO messages (mission_id, sender_id, content, type)
       VALUES ($1, $2, $3, $4)`,
      [missionId, mainUserId, fallbackMessage, 'system']
    );
    await client.query('UPDATE missions SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [missionId]);
  }
}

async function ensureCorePrefsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS mission_core_prefs (
      mission_id BIGINT PRIMARY KEY REFERENCES missions(id) ON DELETE CASCADE,
      streamer_mode TEXT,
      hoster_mode TEXT,
      streamer_consented BOOLEAN DEFAULT FALSE,
      hoster_consented BOOLEAN DEFAULT FALSE,
      streamer_wants_core BOOLEAN DEFAULT FALSE,
      hoster_wants_core BOOLEAN DEFAULT FALSE,
      rtmp_url TEXT,
      rtmp_key TEXT,
      rtmp_set_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      rtmp_updated_at TIMESTAMP,
      streamer_setup_done BOOLEAN DEFAULT FALSE,
      hoster_setup_done BOOLEAN DEFAULT FALSE,
      core_session_done BOOLEAN DEFAULT FALSE,
      scope_version TEXT DEFAULT 'v1',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS streamer_wants_core BOOLEAN DEFAULT FALSE`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS hoster_wants_core BOOLEAN DEFAULT FALSE`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_url TEXT`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_key TEXT`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_set_by INTEGER REFERENCES users(id) ON DELETE SET NULL`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_updated_at TIMESTAMP`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS streamer_setup_done BOOLEAN DEFAULT FALSE`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS hoster_setup_done BOOLEAN DEFAULT FALSE`);
  await client.query(`ALTER TABLE mission_core_prefs ADD COLUMN IF NOT EXISTS core_session_done BOOLEAN DEFAULT FALSE`);
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const token = event.headers.authorization?.split(' ')[1];
  if (!token) return { statusCode: 401, headers, body: JSON.stringify({ message: 'Unauthorized' }) };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;
    const username = decoded.username || (decoded.user && decoded.user.username) || '';

    await client.connect();
    await ensureCorePrefsTable(client);
    await ensureDirectMaurinexInbox(client, userId, username);

    // Fetch missions where user is either streamer or hoster
    const missionsRes = await client.query(`
      SELECT m.*, 
             u_streamer.username as streamer_name,
             u_streamer.avatar_url as streamer_avatar_url,
             u_hoster.username as hoster_name,
             u_hoster.avatar_url as hoster_avatar_url,
             c.name as channel_name,
             cp.streamer_mode as core_streamer_mode,
             cp.hoster_mode as core_hoster_mode,
             cp.streamer_consented as core_streamer_consented,
             cp.hoster_consented as core_hoster_consented,
             cp.streamer_wants_core as core_streamer_wants_core,
             cp.hoster_wants_core as core_hoster_wants_core,
             cp.rtmp_url as core_rtmp_url,
             cp.rtmp_key as core_rtmp_key,
             cp.rtmp_set_by as core_rtmp_set_by,
             cp.rtmp_updated_at as core_rtmp_updated_at,
             cp.streamer_setup_done as core_streamer_setup_done,
             cp.hoster_setup_done as core_hoster_setup_done,
             cp.core_session_done as core_session_done,
             cp.scope_version as core_scope_version
      FROM missions m
      JOIN users u_streamer ON m.streamer_id = u_streamer.id
      JOIN users u_hoster ON m.hoster_id = u_hoster.id
      JOIN channels c ON m.channel_id = c.id
      LEFT JOIN mission_core_prefs cp ON cp.mission_id = m.id
      WHERE m.streamer_id = $1 OR m.hoster_id = $1
      ORDER BY m.updated_at DESC
    `, [userId]);

    const missions = [];

    for (let mission of missionsRes.rows) {
        // Fetch last message for preview
        const msgRes = await client.query(`
            SELECT content, created_at, sender_id FROM messages 
            WHERE mission_id = $1 
            ORDER BY created_at DESC LIMIT 1
        `, [mission.id]);

        // Fetch selected slots
        const slotsRes = await client.query(`
            SELECT ms.schedule_id, cs.day_of_week, cs.start_time, cs.end_time
            FROM mission_slots ms
            JOIN channel_schedules cs ON ms.schedule_id = cs.id
            WHERE ms.mission_id = $1
        `, [mission.id]);

        // Calculate Days Remaining (Simplified logic)
        let daysRemaining = 'N/A';
        if (mission.start_date && mission.contract_duration && mission.status === 'APPROVED') {
            const start = new Date(mission.start_date);
            let durationDays = 7;
            if (mission.contract_duration === 'Standard Cycle') durationDays = 28;
            if (mission.contract_duration === 'Extended Uplink') durationDays = 90;
            if (mission.contract_duration === 'Indefinite') durationDays = 365; // Placeholder

            const end = new Date(start.getTime() + durationDays * 24 * 60 * 60 * 1000);
            const diff = end - new Date();
            daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
        }

        missions.push({
            id: mission.id,
            streamerId: mission.streamer_id,
            hosterId: mission.hoster_id,
            channelId: mission.channel_id,
            title: mission.title,
            description: mission.description,
            category: mission.category,
            price: mission.final_price,
            status: mission.status,
            streamer: mission.streamer_name,
            streamerAvatarUrl: mission.streamer_avatar_url || null,
            hoster: mission.hoster_name,
            hosterAvatarUrl: mission.hoster_avatar_url || null,
            coreStreamerMode: mission.core_streamer_mode || null,
            coreHosterMode: mission.core_hoster_mode || null,
            coreStreamerConsented: !!mission.core_streamer_consented,
            coreHosterConsented: !!mission.core_hoster_consented,
            coreStreamerWantsCore: !!mission.core_streamer_wants_core,
            coreHosterWantsCore: !!mission.core_hoster_wants_core,
            coreRtmpUrl: mission.core_rtmp_url || null,
            coreRtmpKey: mission.core_rtmp_key || null,
            coreRtmpSetBy: mission.core_rtmp_set_by || null,
            coreRtmpUpdatedAt: mission.core_rtmp_updated_at || null,
            coreStreamerSetupDone: !!mission.core_streamer_setup_done,
            coreHosterSetupDone: !!mission.core_hoster_setup_done,
            coreSessionDone: !!mission.core_session_done,
            coreScopeVersion: mission.core_scope_version || null,
            channelName: mission.channel_name,
            lastMessage: msgRes.rows[0] ? msgRes.rows[0].content : null,
            lastMessageAt: msgRes.rows[0] ? msgRes.rows[0].created_at : null,
            lastMessageSenderId: msgRes.rows[0] ? msgRes.rows[0].sender_id : null,
            updatedAt: mission.updated_at,
            duration: mission.contract_duration,
            supportProtocol: mission.support_protocol,
            managementStatus: mission.management_access_status,
            daysRemaining: daysRemaining,
            proposedCustomSlots: mission.proposed_custom_slots || [],
            slots: slotsRes.rows.map(r => ({
                day: r.day_of_week,
                start: r.start_time.slice(0, 5),
                end: r.end_time.slice(0, 5)
            }))
        });
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, missions })
    };

  } catch (error) {
    console.error('Get My Missions Error:', error);
    
    if (error.name === 'TokenExpiredError') {
        return {
            statusCode: 401,
            headers,
            body: JSON.stringify({ success: false, message: 'Neural link expired. Please re-authenticate.' })
        };
    }

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
