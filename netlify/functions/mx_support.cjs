const { Pool } = require('pg');
const { requireAdmin, currentUser } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');
const { publishAbly } = require('./_mx_ably.cjs');

let pool;

function getPool() {
  const connectionString = String(process.env.MAURAIR_SITE_DB_URL || '').trim();
  if (!connectionString) throw new Error('missing_maurair_site_db_url');
  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 2,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 20_000,
    });
  }
  return pool;
}

async function ensureSchema(client) {
  await client.query(`create extension if not exists pgcrypto`);
  await client.query(`
    create table if not exists public.support_tickets (
      id uuid primary key default gen_random_uuid(),
      ticket_number text not null unique,
      user_email text null,
      contact_email text null,
      subject text not null,
      status text not null default 'open'
        check (status in ('open', 'pending_user', 'pending_admin', 'resolved', 'closed')),
      priority text not null default 'normal'
        check (priority in ('low', 'normal', 'high', 'urgent')),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      resolved_at timestamptz null,
      closed_at timestamptz null,
      delete_after_close boolean not null default true,
      access_token_hash text null
    )
  `);
  await client.query(`
    create table if not exists public.support_messages (
      id uuid primary key default gen_random_uuid(),
      ticket_id uuid not null references public.support_tickets(id) on delete cascade,
      sender_type text not null check (sender_type in ('user', 'admin', 'system')),
      sender_email text null,
      body text not null,
      created_at timestamptz not null default now(),
      read_by_user_at timestamptz null,
      read_by_admin_at timestamptz null
    )
  `);
  await client.query(`
    create table if not exists public.support_typing (
      ticket_id uuid not null references public.support_tickets(id) on delete cascade,
      side text not null check (side in ('user', 'admin')),
      actor_email text null,
      updated_at timestamptz not null default now(),
      primary key (ticket_id, side)
    )
  `);
}

function clean(value, max = 4000) {
  return String(value || '').trim().slice(0, max);
}

async function emitSupport(channel, name, data) {
  try {
    await publishAbly(channel, name, data);
  } catch (error) {
    console.warn('ably support publish failed', error?.message || error);
  }
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  const admin = currentUser(event);
  const client = await getPool().connect();
  try {
    await ensureSchema(client);

    if (event.httpMethod === 'GET') {
      const action = clean(event.queryStringParameters?.action || 'list', 40);
      if (action === 'thread') {
        const id = clean(event.queryStringParameters?.ticket_id, 80);
        if (!id) return json(400, { error: 'missing_ticket_id' });
        const ticket = await client.query(`
          select t.*, u.name as display_name, u.avatar_url
          from public.support_tickets t
          left join public.users u
            on lower(u.email) = lower(coalesce(t.user_email, t.contact_email))
          where t.id = $1
          limit 1
        `, [id]);
        if (!ticket.rows[0]) return json(404, { error: 'ticket_not_found' });
        await client.query(`delete from public.support_typing where ticket_id = $1 and updated_at < now() - interval '10 seconds'`, [id]);
        await client.query(`update public.support_messages set read_by_admin_at = now() where ticket_id = $1 and sender_type = 'user'`, [id]);
        const messages = await client.query(`select * from public.support_messages where ticket_id = $1 order by created_at asc`, [id]);
        const typing = await client.query(`select side, actor_email, updated_at from public.support_typing where ticket_id = $1`, [id]);
        return json(200, { ticket: ticket.rows[0], messages: messages.rows, typing: typing.rows });
      }

      const tickets = await client.query(`
        select t.*,
          u.name as display_name,
          u.avatar_url,
          count(m.id) filter (where m.sender_type = 'user' and m.read_by_admin_at is null)::int as unread,
          max(m.created_at) as last_message_at,
          (array_agg(m.body order by m.created_at desc) filter (where m.id is not null))[1] as last_message
        from public.support_tickets t
        left join public.support_messages m on m.ticket_id = t.id
        left join public.users u on lower(u.email) = lower(coalesce(t.user_email, t.contact_email))
        where t.status <> 'closed'
        group by t.id, u.name, u.avatar_url
        order by coalesce(max(m.created_at), t.updated_at) desc
        limit 100
      `);
      return json(200, { tickets: tickets.rows });
    }

    if (event.httpMethod !== 'POST') return json(405, { error: 'method_not_allowed' });
    const body = JSON.parse(event.body || '{}');
    const action = clean(body.action || 'reply', 40);
    const id = clean(body.ticket_id, 80);
    if (!id) return json(400, { error: 'missing_ticket_id' });

    if (action === 'reply') {
      const message = clean(body.message, 4000);
      if (!message) return json(400, { error: 'missing_message' });
      await client.query(`insert into public.support_messages (ticket_id, sender_type, sender_email, body) values ($1, 'admin', $2, $3)`, [id, admin?.email || 'admin', message]);
      await client.query(`update public.support_tickets set status = 'pending_user', updated_at = now() where id = $1`, [id]);
      await emitSupport('admin:support', 'message.created', { ticketId: id, sender: 'admin' });
      await emitSupport(`ticket:${id}`, 'message.created', { ticketId: id, sender: 'admin' });
      return json(200, { success: true });
    }

    if (action === 'typing') {
      await client.query(`
        insert into public.support_typing (ticket_id, side, actor_email, updated_at)
        values ($1, 'admin', $2, now())
        on conflict (ticket_id, side) do update set actor_email = excluded.actor_email, updated_at = now()
      `, [id, admin?.email || 'admin']);
      await emitSupport(`ticket:${id}`, 'typing', { ticketId: id, side: 'admin' });
      return json(200, { success: true });
    }

    if (action === 'close') {
      await client.query(`update public.support_tickets set status = 'closed', closed_at = now(), updated_at = now() where id = $1`, [id]);
      await client.query(`delete from public.support_typing where ticket_id = $1`, [id]);
      await client.query(`delete from public.support_messages where ticket_id = $1`, [id]);
      await emitSupport('admin:support', 'ticket.closed', { ticketId: id });
      await emitSupport(`ticket:${id}`, 'ticket.closed', { ticketId: id });
      return json(200, { success: true });
    }

    return json(400, { error: 'unknown_action' });
  } catch (error) {
    return serverError(error);
  } finally {
    client.release();
  }
};
