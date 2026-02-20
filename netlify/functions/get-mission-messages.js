const { Client } = require('pg');
const jwt = require('jsonwebtoken');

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

  const missionId = event.queryStringParameters.missionId;
  if (!missionId) return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing missionId' }) };

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;
    const userIdNum = Number(userId);

    await client.connect();

    // Verify user is part of the mission
    const missionCheck = await client.query('SELECT streamer_id, hoster_id FROM missions WHERE id = $1', [missionId]);
    if (missionCheck.rows.length === 0) {
        return { statusCode: 404, headers, body: JSON.stringify({ message: 'Mission not found' }) };
    }
    const mission = missionCheck.rows[0];
    const uid = Number(userId);
    const streamerId = Number(mission.streamer_id);
    const hosterId = Number(mission.hoster_id);
    if (uid !== streamerId && uid !== hosterId) {
        return { statusCode: 403, headers, body: JSON.stringify({ message: 'Forbidden' }) };
    }

    const messagesRes = await client.query(`
        SELECT m.*, u.username as sender_name 
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE m.mission_id = $1
        ORDER BY m.created_at ASC
    `, [missionId]);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
          success: true, 
          messages: messagesRes.rows.map(r => {
              const senderIdNum = Number(r.sender_id);
              return ({
                  id: r.id,
                  content: r.content,
                  type: r.type,
                  senderId: senderIdNum || r.sender_id,
                  senderName: r.sender_name,
                  createdAt: r.created_at,
                  isMe: Number.isFinite(senderIdNum) && Number.isFinite(userIdNum)
                    ? senderIdNum === userIdNum
                    : String(r.sender_id) === String(userId)
              });
          })
      })
    };

  } catch (error) {
    console.error('Get Mission Messages Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: 'Internal Server Error', details: error.message })
    };
  } finally {
    await client.end();
  }
};
