const crypto = require('crypto');
const { Pool } = require('pg');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');

let maurairPool;
let smsPool;

function getMaurairPool() {
  const connectionString = process.env.MAURAIR_SITE_DB_URL;
  if (!connectionString) throw new Error('missing_maurair_site_db_url');
  if (!maurairPool) {
    maurairPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 20_000,
    });
  }
  return maurairPool;
}

function getSmsPool() {
  const connectionString = process.env.SMS_DB_URL;
  if (!connectionString) throw new Error('missing_sms_db_url');
  if (!smsPool) {
    smsPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 20_000,
    });
  }
  return smsPool;
}

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.length === 8) return `509${digits}`;
  if (digits.length === 11 && digits.startsWith('509')) return digits;
  return digits;
}

function randomCode() {
  return `MAUR-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

async function ensureSchema(client) {
  await client.query(`create extension if not exists pgcrypto`);
  await client.query(`
    create table if not exists public.sms_payments (
      transcode text primary key,
      amount numeric(12, 2) not null,
      currency text not null default 'HTG',
      sender_name text,
      sender_phone text,
      sms_date date,
      sms_time time,
      sms_received_at timestamptz,
      raw_text text not null,
      source text not null default 'google_messages_web',
      status text not null default 'unmatched',
      matched_email text null,
      matched_license_code text null,
      matched_rule_label text null,
      matched_license_days integer null,
      matched_at timestamptz null,
      first_seen_at timestamptz not null default now(),
      last_seen_at timestamptz not null default now(),
      constraint sms_payments_status_check
        check (status in ('unmatched', 'matched', 'ignored', 'refunded', 'disputed'))
    )
  `);
  await client.query(`create index if not exists sms_payments_sender_phone_idx on public.sms_payments (sender_phone)`);
  await client.query(`create index if not exists sms_payments_status_idx on public.sms_payments (status)`);
  await client.query(`create index if not exists sms_payments_first_seen_at_idx on public.sms_payments (first_seen_at desc)`);

  await client.query(`
    create table if not exists public.sms_payment_rules (
      id uuid primary key default gen_random_uuid(),
      label text not null,
      amount_htg numeric(12, 2) not null unique,
      min_amount_htg numeric(12, 2),
      max_amount_htg numeric(12, 2),
      license_days integer not null check (license_days > 0 and license_days <= 36500),
      status text not null default 'active' check (status in ('active', 'paused')),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);
  await client.query(`alter table public.sms_payment_rules add column if not exists min_amount_htg numeric(12, 2)`);
  await client.query(`alter table public.sms_payment_rules add column if not exists max_amount_htg numeric(12, 2)`);

  await client.query(`
    insert into public.sms_payment_rules (label, amount_htg, min_amount_htg, max_amount_htg, license_days)
    values
      ('Monthly', 679, 650, 749, 30),
      ('Yearly', 6786, 6500, 7499, 365)
    on conflict (amount_htg) do nothing
  `);

  await client.query(`
    update public.sms_payment_rules
    set license_days = 365,
        updated_at = now()
    where lower(label) = 'yearly'
      and amount_htg = 6786
      and license_days = 379
  `);
  await client.query(`
    update public.sms_payment_rules
    set min_amount_htg = coalesce(min_amount_htg, amount_htg),
        max_amount_htg = coalesce(max_amount_htg, amount_htg),
        updated_at = now()
    where min_amount_htg is null
       or max_amount_htg is null
  `);
}

async function dashboard(smsClient, maurairClient) {
  await ensureSchema(smsClient);
  const [rules, payments, recent] = await Promise.all([
    smsClient.query(`
      select id, label, amount_htg, min_amount_htg, max_amount_htg, license_days, status, created_at, updated_at
      from public.sms_payment_rules
      order by amount_htg asc
    `),
    smsClient.query(`
      select
        p.transcode,
        p.amount,
        p.currency,
        p.sender_name,
        p.sender_phone,
        p.sms_date,
        p.sms_time,
        p.status,
        p.matched_email,
        p.matched_license_code,
        p.first_seen_at,
        r.id as rule_id,
        r.label as rule_label,
        r.license_days as rule_days,
        r.min_amount_htg as rule_min_amount,
        r.max_amount_htg as rule_max_amount
      from public.sms_payments p
      left join lateral (
        select id, label, license_days, min_amount_htg, max_amount_htg, amount_htg
        from public.sms_payment_rules
        where status = 'active'
          and p.amount between coalesce(min_amount_htg, amount_htg) and coalesce(max_amount_htg, amount_htg)
        order by abs(p.amount - amount_htg) asc
        limit 1
      ) r on true
      where p.status = 'unmatched'
      order by p.first_seen_at desc
      limit 100
    `),
    smsClient.query(`
      select transcode, amount, currency, sender_phone, status, matched_email, matched_license_code, first_seen_at, last_seen_at
      from public.sms_payments
      order by last_seen_at desc
      limit 25
    `),
  ]);

  const normalizedPhones = [...new Set(payments.rows.map((row) => normalizePhone(row.sender_phone)).filter(Boolean))];
  const usersByPhone = new Map();
  if (normalizedPhones.length > 0) {
    const users = await maurairClient.query(
      `
      select email, phone, phone_normalized
      from public.users
      where phone_normalized = any($1::text[])
      `,
      [normalizedPhones]
    );
    for (const user of users.rows) {
      usersByPhone.set(user.phone_normalized, user);
    }
  }

  const enrichedPayments = payments.rows.map((payment) => {
    const user = usersByPhone.get(normalizePhone(payment.sender_phone));
    return {
      ...payment,
      matched_user_email: user?.email || null,
      matched_user_phone: user?.phone || null,
      matched_user_phone_normalized: user?.phone_normalized || null,
    };
  });

  const actionable = enrichedPayments.filter((payment) => payment.rule_id && payment.matched_user_email);
  const review = enrichedPayments.filter((payment) => !payment.rule_id || !payment.matched_user_email);

  return {
    rules: rules.rows,
    payments: actionable,
    review,
    recent: recent.rows,
  };
}

async function upsertRule(smsClient, body) {
  const label = String(body.label || '').trim();
  const amount = Number(body.amount_htg);
  const minAmount = body.min_amount_htg === undefined || body.min_amount_htg === '' ? amount : Number(body.min_amount_htg);
  const maxAmount = body.max_amount_htg === undefined || body.max_amount_htg === '' ? amount : Number(body.max_amount_htg);
  const days = Number(body.license_days);
  const status = String(body.status || 'active').trim().toLowerCase() === 'paused' ? 'paused' : 'active';

  if (!label) return { statusCode: 400, body: { error: 'missing_label' } };
  if (!Number.isFinite(amount) || amount <= 0) return { statusCode: 400, body: { error: 'invalid_amount' } };
  if (!Number.isFinite(minAmount) || minAmount <= 0) return { statusCode: 400, body: { error: 'invalid_min_amount' } };
  if (!Number.isFinite(maxAmount) || maxAmount < minAmount) return { statusCode: 400, body: { error: 'invalid_max_amount' } };
  if (!Number.isFinite(days) || days <= 0 || days > 36500) return { statusCode: 400, body: { error: 'invalid_days' } };

  await ensureSchema(smsClient);
  const res = await smsClient.query(
    `
    insert into public.sms_payment_rules (label, amount_htg, min_amount_htg, max_amount_htg, license_days, status, updated_at)
    values ($1, $2, $3, $4, $5, $6, now())
    on conflict (amount_htg) do update set
      label = excluded.label,
      min_amount_htg = excluded.min_amount_htg,
      max_amount_htg = excluded.max_amount_htg,
      license_days = excluded.license_days,
      status = excluded.status,
      updated_at = now()
    returning *
    `,
    [label, amount, minAmount, maxAmount, Math.floor(days), status]
  );

  return { statusCode: 200, body: { rule: res.rows[0] } };
}

async function processPayments(smsClient, maurairClient) {
  await ensureSchema(smsClient);
  await smsClient.query('begin');
  await maurairClient.query('begin');

  try {
    const candidates = await smsClient.query(`
      select
        p.transcode,
        p.amount,
        p.sender_phone,
        r.label,
        r.license_days
      from public.sms_payments p
      join lateral (
        select label, license_days, amount_htg
        from public.sms_payment_rules
        where status = 'active'
          and p.amount between coalesce(min_amount_htg, amount_htg) and coalesce(max_amount_htg, amount_htg)
        order by abs(p.amount - amount_htg) asc
        limit 1
      ) r on true
      where p.status = 'unmatched'
      order by p.first_seen_at asc
      limit 25
      for update of p skip locked
    `);

    const processed = [];
    for (const row of candidates.rows) {
      const phone = normalizePhone(row.sender_phone);
      const user = await maurairClient.query(
        `select email from public.users where phone_normalized = $1 limit 1`,
        [phone]
      );
      const email = String(user.rows[0]?.email || '').trim().toLowerCase();
      if (!email) continue;

      const existing = await maurairClient.query(
        `select code from public.licenses where lower(email) = lower($1) limit 1 for update`,
        [email]
      );

      let license;
      if (existing.rowCount) {
        const upd = await maurairClient.query(
          `
          update public.licenses
          set expires_at = greatest(expires_at, now()) + ($2::int * interval '1 day'),
              status = 'active'
          where lower(email) = lower($1)
          returning code, expires_at, status
          `,
          [email, row.license_days]
        );
        license = upd.rows[0];
      } else {
        const ins = await maurairClient.query(
          `
          insert into public.licenses (email, code, expires_at, status, assigned_at)
          values ($1, $2, now() + ($3::int * interval '1 day'), 'active', now())
          returning code, expires_at, status
          `,
          [email, randomCode(), row.license_days]
        );
        license = ins.rows[0];
      }

      await smsClient.query(
        `
        update public.sms_payments
        set status = 'matched',
            matched_email = $1,
            matched_license_code = $2,
            matched_rule_label = $4,
            matched_license_days = $5,
            matched_at = now(),
            last_seen_at = now()
        where transcode = $3
        `,
        [email, license.code, row.transcode, row.label, row.license_days]
      );

      processed.push({
        transcode: row.transcode,
        amount: row.amount,
        email,
        plan: row.label,
        license_days: row.license_days,
        license_code: license.code,
        expires_at: license.expires_at,
      });
    }

    await maurairClient.query('commit');
    await smsClient.query('commit');
    return { processed };
  } catch (error) {
    try { await maurairClient.query('rollback'); } catch (_) {}
    try { await smsClient.query('rollback'); } catch (_) {}
    throw error;
  }
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  let maurairClient;
  let smsClient;
  try {
    maurairClient = await getMaurairPool().connect();
    smsClient = await getSmsPool().connect();

    if (event.httpMethod === 'GET') {
      return json(200, await dashboard(smsClient, maurairClient));
    }

    if (event.httpMethod === 'POST') {
      let body;
      try {
        body = JSON.parse(event.body || '{}');
      } catch {
        return json(400, { error: 'invalid_json' });
      }

      const action = String(body.action || '').trim().toLowerCase();
      if (action === 'upsert_rule') {
        const result = await upsertRule(smsClient, body);
        return json(result.statusCode, result.body);
      }
      if (action === 'process') {
        return json(200, await processPayments(smsClient, maurairClient));
      }
      if (action === 'delete_receipt') {
        const transcode = String(body.transcode || '').trim();
        if (!transcode) return json(400, { error: 'missing_transcode' });
        const res = await smsClient.query(
          `delete from public.sms_payments where transcode = $1 returning transcode`,
          [transcode]
        );
        if (!res.rowCount) return json(404, { error: 'not_found' });
        return json(200, { deleted: res.rows[0] });
      }
      return json(400, { error: 'unknown_action' });
    }
  } catch (error) {
    return serverError(error, {
      maurairConfigured: !!process.env.MAURAIR_SITE_DB_URL,
      smsConfigured: !!process.env.SMS_DB_URL,
    });
  } finally {
    if (maurairClient) maurairClient.release();
    if (smsClient) smsClient.release();
  }

  return methodNotAllowed();
};
