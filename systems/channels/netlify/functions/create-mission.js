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
    const streamerId = decoded.id;
    const body = JSON.parse(event.body);
    const { channelId, title, category, description, counterOffer, selectedSlots, duration, supportProtocol, status, proposedCustomSlots } = body;

    await client.connect();
    await client.query('BEGIN');

    // 1. Get Hoster ID from Channel
    const chanRes = await client.query('SELECT owner_id, name FROM channels WHERE id = $1', [channelId]);
    if (chanRes.rows.length === 0) {
        throw new Error('Target channel not found');
    }
    const hosterId = chanRes.rows[0].owner_id;
    const channelName = chanRes.rows[0].name;

    if (hosterId === streamerId) {
        throw new Error('You cannot book your own channel');
    }

    // 2. Insert Mission (Now with proposed_custom_slots)
    const missionRes = await client.query(`
        INSERT INTO missions (streamer_id, hoster_id, channel_id, title, category, description, final_price, status, contract_duration, support_protocol, proposed_custom_slots)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
    `, [
        streamerId, 
        hosterId, 
        channelId, 
        title, 
        category || 'Custom', 
        description, 
        counterOffer, 
        status || 'PENDING', 
        duration || '1 Week', 
        supportProtocol || 'MANUAL',
        JSON.stringify(proposedCustomSlots || [])
    ]);
    
    const missionId = missionRes.rows[0].id;

    await ensureCorePrefsTable(client);
    const streamerMode = (supportProtocol || 'MANUAL').toUpperCase();
    const streamerWantsCore = streamerMode === 'MANAGED';
    await client.query(`
      INSERT INTO mission_core_prefs (mission_id, streamer_mode, streamer_consented, streamer_wants_core, updated_at)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      ON CONFLICT (mission_id)
      DO UPDATE SET
        streamer_mode = EXCLUDED.streamer_mode,
        streamer_consented = EXCLUDED.streamer_consented,
        streamer_wants_core = EXCLUDED.streamer_wants_core,
        updated_at = CURRENT_TIMESTAMP
    `, [missionId, streamerMode, true, streamerWantsCore]);

    // 3. Link existing Slots (if any)
    if (selectedSlots && selectedSlots.length > 0) {
        for (const slot of selectedSlots) {
            const schedRes = await client.query(`
                SELECT id FROM channel_schedules 
                WHERE channel_id = $1 AND day_of_week = $2 AND start_time = $3 AND end_time = $4
            `, [channelId, slot.day, slot.start, slot.end]);

            if (schedRes.rows.length > 0) {
                await client.query(`
                    INSERT INTO mission_slots (mission_id, schedule_id)
                    VALUES ($1, $2) ON CONFLICT DO NOTHING
                `, [missionId, schedRes.rows[0].id]);
            }
        }
    }

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
          success: true, 
          missionId, 
          message: 'Mission request dispatched successfully.'
      })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Create Mission Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
