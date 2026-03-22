const { Client } = require('pg');
const jwt = require('jsonwebtoken');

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
    const userId = decoded.id;
    const { missionId, mode } = JSON.parse(event.body || '{}');

    if (!missionId || !mode) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing missionId/mode' }) };
    }
    const normalizedMode = String(mode).toUpperCase();
    if (!['MANUAL', 'MANAGED'].includes(normalizedMode)) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Mode must be MANUAL or MANAGED' }) };
    }

    await client.connect();
    await client.query('BEGIN');
    await ensureCorePrefsTable(client);

    const mRes = await client.query(
      'SELECT id, streamer_id, hoster_id, status FROM missions WHERE id = $1',
      [missionId]
    );
    if (!mRes.rows.length) throw new Error('Mission not found');
    const mission = mRes.rows[0];

    const isStreamer = Number(mission.streamer_id) === Number(userId);
    const isHoster = Number(mission.hoster_id) === Number(userId);
    if (!isStreamer && !isHoster) {
      return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    if (isStreamer) {
      await client.query(`
        INSERT INTO mission_core_prefs (mission_id, streamer_mode, streamer_consented, streamer_wants_core, updated_at)
        VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        ON CONFLICT (mission_id)
        DO UPDATE SET
          streamer_mode = EXCLUDED.streamer_mode,
          streamer_consented = EXCLUDED.streamer_consented,
          streamer_wants_core = EXCLUDED.streamer_wants_core,
          updated_at = CURRENT_TIMESTAMP
      `, [missionId, normalizedMode, true, normalizedMode === 'MANAGED']);
    } else {
      await client.query(`
        INSERT INTO mission_core_prefs (mission_id, hoster_mode, hoster_consented, hoster_wants_core, updated_at)
        VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        ON CONFLICT (mission_id)
        DO UPDATE SET
          hoster_mode = EXCLUDED.hoster_mode,
          hoster_consented = EXCLUDED.hoster_consented,
          hoster_wants_core = EXCLUDED.hoster_wants_core,
          updated_at = CURRENT_TIMESTAMP
      `, [missionId, normalizedMode, true, normalizedMode === 'MANAGED']);
    }

    const pRes = await client.query(
      'SELECT streamer_mode, hoster_mode, streamer_wants_core, hoster_wants_core FROM mission_core_prefs WHERE mission_id = $1',
      [missionId]
    );
    const pref = pRes.rows[0] || {};
    const streamerMode = (pref.streamer_mode || '').toUpperCase();
    const hosterMode = (pref.hoster_mode || '').toUpperCase();

    await client.query(`
      INSERT INTO messages (mission_id, sender_id, content, type)
      VALUES ($1, $2, $3, 'system')
    `, [
      missionId,
      userId,
      `Core setup preference saved by ${isStreamer ? 'Streamer' : 'Hoster'}: ${normalizedMode}. This does not block contract approval.`
    ]);

    if (String(mission.status || '').toUpperCase() === 'CORE_POLICY_CONFLICT') {
      await client.query(
        `UPDATE missions
         SET status = 'PENDING',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [missionId]
      );
      await client.query(`
        INSERT INTO messages (mission_id, sender_id, content, type)
        VALUES ($1, $2, $3, 'system')
      `, [missionId, userId, 'Legacy core conflict cleared. Mission returned to pending negotiation state.']);
    }

    await client.query('COMMIT');
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        streamerMode: streamerMode || null,
        hosterMode: hosterMode || null,
        streamerWantsCore: !!pref.streamer_wants_core,
        hosterWantsCore: !!pref.hoster_wants_core,
        aligned: !!(streamerMode && hosterMode && streamerMode === hosterMode)
      })
    };
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Set Core Mode Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
