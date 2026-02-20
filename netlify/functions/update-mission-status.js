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
    const { missionId, status, supportProtocol } = JSON.parse(event.body);

    if (!missionId || !status) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing fields' }) };

    await client.connect();
    await client.query('BEGIN');

    // 1. Verify user is the Hoster of this mission
    const missionCheck = await client.query('SELECT hoster_id, title, final_price, status, proposed_custom_slots, channel_id FROM missions WHERE id = $1', [missionId]);
    if (missionCheck.rows.length === 0) throw new Error('Mission not found');
    
    const mission = missionCheck.rows[0];
    if (mission.hoster_id !== userId) return { statusCode: 403, headers, body: JSON.stringify({ message: 'Only hosters can update status' }) };

    // 2. ATOMIC MINTING: If this was a proposal and is being approved, create the actual slots first
    if (mission.status === 'PROPOSAL' && status === 'APPROVED') {
        const customSlots = mission.proposed_custom_slots || [];
        for (const slot of customSlots) {
            // Create in channel_schedules
            const schedRes = await client.query(`
                INSERT INTO channel_schedules (channel_id, day_of_week, start_time, end_time, status)
                VALUES ($1, $2, $3, $4, 'rented')
                RETURNING id
            `, [mission.channel_id, slot.day, slot.start, slot.end]);
            
            const newSchedId = schedRes.rows[0].id;

            // Link to mission
            await client.query(`
                INSERT INTO mission_slots (mission_id, schedule_id)
                VALUES ($1, $2)
            `, [missionId, newSchedId]);
        }
    }

    // 3. Update Mission Status and potentially Protocol
    let updateQuery = 'UPDATE missions SET status = $1, updated_at = CURRENT_TIMESTAMP';
    let params = [status, missionId];

    if (supportProtocol) {
        updateQuery += ', support_protocol = $3';
        params.push(supportProtocol);
    }

    await ensureCorePrefsTable(client);

    await client.query(updateQuery + ' WHERE id = $2', params);

    // 4. If APPROVED (and not already handled by proposal minting), Lock the associated schedules
    if (status === 'APPROVED') {
        await client.query(`
            UPDATE channel_schedules 
            SET status = 'rented' 
            WHERE id IN (SELECT schedule_id FROM mission_slots WHERE mission_id = $1)
        `, [missionId]);

        const protocolName = supportProtocol === 'MANAGED' ? 'Neural Assist' : (supportProtocol === 'MANUAL' ? 'Manual' : null);
        const handshakeMsg = protocolName
          ? `Handshake Authorized. Contract confirmed at $${mission.final_price}. Execution preference: ${protocolName}.`
          : `Handshake Authorized. Contract confirmed at $${mission.final_price}.`;

        // Add System Message
        await client.query(`
            INSERT INTO messages (mission_id, sender_id, content, type)
            VALUES ($1, $2, $3, 'system')
        `, [missionId, userId, handshakeMsg]);
    } else if (status === 'REJECTED') {
        // Add System Message
        await client.query(`
            INSERT INTO messages (mission_id, sender_id, content, type)
            VALUES ($1, $2, $3, 'system')
        `, [missionId, userId, `Uplink Terminated by Hoster.`]);
    }

    await client.query('COMMIT');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: `Mission ${status.toLowerCase()} successfully.` })
    };

  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Update Mission Status Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
