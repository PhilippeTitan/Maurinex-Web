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
    const {
      missionId,
      streamerSetupDone,
      hosterSetupDone,
      coreSessionDone
    } = JSON.parse(event.body || '{}');

    if (!missionId) {
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing missionId' }) };
    }

    await client.connect();
    await client.query('BEGIN');
    await ensureCorePrefsTable(client);

    const mRes = await client.query(
      'SELECT id, streamer_id, hoster_id FROM missions WHERE id = $1',
      [missionId]
    );
    if (!mRes.rows.length) throw new Error('Mission not found');
    const mission = mRes.rows[0];

    const isStreamer = Number(mission.streamer_id) === Number(userId);
    const isHoster = Number(mission.hoster_id) === Number(userId);
    if (!isStreamer && !isHoster) {
      return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    const updates = [];
    const params = [missionId];
    let p = 2;

    if (typeof streamerSetupDone === 'boolean' && isStreamer) {
      updates.push(`streamer_setup_done = $${p++}`);
      params.push(streamerSetupDone);
    }
    if (typeof hosterSetupDone === 'boolean' && isHoster) {
      updates.push(`hoster_setup_done = $${p++}`);
      params.push(hosterSetupDone);
    }
    if (typeof coreSessionDone === 'boolean') {
      updates.push(`core_session_done = $${p++}`);
      params.push(coreSessionDone);
    }

    if (!updates.length) {
      await client.query('ROLLBACK');
      return { statusCode: 400, headers, body: JSON.stringify({ message: 'No allowed checklist fields to update.' }) };
    }

    await client.query(`
      INSERT INTO mission_core_prefs (mission_id)
      VALUES ($1)
      ON CONFLICT (mission_id) DO NOTHING
    `, [missionId]);

    await client.query(`
      UPDATE mission_core_prefs
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE mission_id = $1
    `, params);

    await client.query(`
      INSERT INTO messages (mission_id, sender_id, content, type)
      VALUES ($1, $2, $3, 'system')
    `, [missionId, userId, 'Execution checklist updated.']);

    await client.query('COMMIT');
    return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Update Execution Checklist Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};

