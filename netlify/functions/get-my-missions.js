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

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false, servername: new URL(process.env.DATABASE_URL).hostname }
  });

  const JWT_SECRET = process.env.FIXED_JWT_SECRET_MAURINEX_PROD || 'dev_secret_key';

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;

    await client.connect();

    // Fetch missions where user is either streamer or hoster
    const missionsRes = await client.query(`
      SELECT m.*, 
             u_streamer.username as streamer_name,
             u_streamer.avatar_url as streamer_avatar_url,
             u_hoster.username as hoster_name,
             u_hoster.avatar_url as hoster_avatar_url,
             c.name as channel_name
      FROM missions m
      JOIN users u_streamer ON m.streamer_id = u_streamer.id
      JOIN users u_hoster ON m.hoster_id = u_hoster.id
      JOIN channels c ON m.channel_id = c.id
      WHERE m.streamer_id = $1 OR m.hoster_id = $1
      ORDER BY m.updated_at DESC
    `, [userId]);

    const missions = [];

    for (let mission of missionsRes.rows) {
        // Fetch last message for preview
        const msgRes = await client.query(`
            SELECT content, created_at FROM messages 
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
            channelName: mission.channel_name,
            lastMessage: msgRes.rows[0] ? msgRes.rows[0].content : null,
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
