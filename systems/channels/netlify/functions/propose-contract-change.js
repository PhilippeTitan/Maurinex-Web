const { Client } = require('pg');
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
    const userId = decoded.id;
    const { missionId, newPrice, proposedSlots, note } = JSON.parse(event.body || '{}');
    if (!missionId) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing missionId' }) };

    await client.connect();
    await client.query('BEGIN');

    const mRes = await client.query(
      'SELECT streamer_id, hoster_id, final_price FROM missions WHERE id = $1',
      [missionId]
    );
    if (!mRes.rows.length) throw new Error('Mission not found');
    const m = mRes.rows[0];
    if (Number(m.streamer_id) !== Number(userId) && Number(m.hoster_id) !== Number(userId)) {
      return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    const nextPrice = Number.isFinite(Number(newPrice)) && Number(newPrice) > 0
      ? Math.round(Number(newPrice))
      : Math.round(Number(m.final_price || 0));
    const slots = Array.isArray(proposedSlots) ? proposedSlots : null;
    const nextStatus = slots && slots.length ? 'PROPOSAL' : 'PENDING';

    await client.query(
      `UPDATE missions
       SET final_price = $2,
           status = $3,
           proposed_custom_slots = COALESCE($4::jsonb, proposed_custom_slots),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [missionId, nextPrice, nextStatus, slots ? JSON.stringify(slots) : null]
    );

    const actorRole = Number(m.streamer_id) === Number(userId) ? 'Streamer' : 'Hoster';
    const modeText = slots && slots.length ? 'Renegotiation proposal' : 'Counter offer';
    const msg = `${modeText} from ${actorRole}: $${nextPrice}${note ? ` | ${note}` : ''}`;
    await client.query(
      `INSERT INTO messages (mission_id, sender_id, content, type)
       VALUES ($1, $2, $3, 'system')`,
      [missionId, userId, msg]
    );

    await client.query('COMMIT');
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, status: nextStatus, price: nextPrice }) };
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Propose Contract Change Error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ message: error.message }) };
  } finally {
    await client.end();
  }
};
