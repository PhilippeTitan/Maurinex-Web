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

async function ensureSmsSchema(client) {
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
}

async function ensurePaymentRulesSchema(client) {
  await client.query(`create extension if not exists pgcrypto`);
  await client.query(`
    create table if not exists public.payment_rules (
      id uuid primary key default gen_random_uuid(),
      label text not null,
      provider text not null default 'mobile_money' check (provider in ('mobile_money', 'binance')),
      amount_htg numeric(12, 2) null,
      min_amount_htg numeric(12, 2) null,
      max_amount_htg numeric(12, 2) null,
      amount_crypto numeric(18, 8) null,
      asset text null,
      license_days integer not null check (license_days > 0 and license_days <= 36500),
      status text not null default 'active' check (status in ('active', 'paused')),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `);
  await client.query(`alter table public.payment_rules add column if not exists provider text not null default 'mobile_money'`);
  await client.query(`alter table public.payment_rules add column if not exists amount_crypto numeric(18, 8) null`);
  await client.query(`alter table public.payment_rules add column if not exists asset text null`);
  await client.query(`alter table public.payment_rules add column if not exists min_amount_htg numeric(12, 2) null`);
  await client.query(`alter table public.payment_rules add column if not exists max_amount_htg numeric(12, 2) null`);
  await client.query(`create unique index if not exists payment_rules_htg_unique on public.payment_rules (provider, amount_htg) where amount_htg is not null`);
  await client.query(`create unique index if not exists payment_rules_crypto_unique on public.payment_rules (provider, asset, amount_crypto) where asset is not null and amount_crypto is not null`);
  await client.query(`create index if not exists payment_rules_status_idx on public.payment_rules (status)`);
  await client.query(`
    insert into public.payment_rules (label, provider, amount_htg, min_amount_htg, max_amount_htg, license_days)
    values
      ('Monthly', 'mobile_money', 679, 650, 749, 30),
      ('Yearly', 'mobile_money', 6786, 6500, 7499, 365)
    on conflict do nothing
  `);
  await client.query(`
    insert into public.payment_rules (label, provider, amount_crypto, asset, license_days)
    values
      ('Monthly (USDT)', 'binance', 5, 'USDT', 30),
      ('Yearly (USDT)', 'binance', 50, 'USDT', 365)
    on conflict do nothing
  `);
  await client.query(`
    update public.payment_rules
    set license_days = 365,
        updated_at = now()
    where lower(label) = 'yearly'
      and amount_htg = 6786
      and license_days = 379
  `);
  await client.query(`
    update public.payment_rules
    set min_amount_htg = coalesce(min_amount_htg, amount_htg),
        max_amount_htg = coalesce(max_amount_htg, amount_htg),
        updated_at = now()
    where provider = 'mobile_money'
      and (min_amount_htg is null or max_amount_htg is null)
  `);
}

function matchMobileMoneyRule(payment, rules) {
  const amount = Number(payment.amount);
  if (!Number.isFinite(amount)) return null;
  return rules
    .filter((rule) => {
      const target = Number(rule.amount_htg);
      const min = Number(rule.min_amount_htg ?? rule.amount_htg);
      const max = Number(rule.max_amount_htg ?? rule.amount_htg);
      return Number.isFinite(target) && Number.isFinite(min) && Number.isFinite(max) && amount >= min && amount <= max;
    })
    .sort((a, b) => Math.abs(amount - Number(a.amount_htg)) - Math.abs(amount - Number(b.amount_htg)))[0] || null;
}

async function dashboard(smsClient, maurairClient) {
  await Promise.all([ensureSmsSchema(smsClient), ensurePaymentRulesSchema(maurairClient)]);
  const [rules, payments, recent] = await Promise.all([
    maurairClient.query(`
      select id, label, provider, amount_htg, min_amount_htg, max_amount_htg, amount_crypto, asset, license_days, status, created_at, updated_at
      from public.payment_rules
      order by
        case provider when 'mobile_money' then 1 when 'binance' then 2 else 3 end,
        coalesce(amount_htg, 0) asc,
        coalesce(asset, '') asc,
        coalesce(amount_crypto, 0) asc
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
        p.first_seen_at
      from public.sms_payments p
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

  const activeMobileMoneyRules = rules.rows.filter((rule) => rule.provider === 'mobile_money' && rule.status === 'active');
  const paymentsWithRules = payments.rows.map((payment) => {
    const rule = matchMobileMoneyRule(payment, activeMobileMoneyRules);
    return {
      ...payment,
      rule_id: rule?.id || null,
      rule_label: rule?.label || null,
      rule_days: rule?.license_days || null,
      rule_min_amount: rule?.min_amount_htg || rule?.amount_htg || null,
      rule_max_amount: rule?.max_amount_htg || rule?.amount_htg || null,
    };
  });
  const normalizedPhones = [...new Set(paymentsWithRules.map((row) => normalizePhone(row.sender_phone)).filter(Boolean))];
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

  const enrichedPayments = paymentsWithRules.map((payment) => {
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

async function upsertRule(maurairClient, body) {
  const label = String(body.label || '').trim();
  const provider = String(body.provider || 'mobile_money').trim().toLowerCase() === 'binance' ? 'binance' : 'mobile_money';
  const amount = body.amount_htg === undefined || body.amount_htg === '' ? null : Number(body.amount_htg);
  const minAmount = body.min_amount_htg === undefined || body.min_amount_htg === '' ? amount : Number(body.min_amount_htg);
  const maxAmount = body.max_amount_htg === undefined || body.max_amount_htg === '' ? amount : Number(body.max_amount_htg);
  const cryptoAmount = body.amount_crypto === undefined || body.amount_crypto === '' ? null : Number(body.amount_crypto);
  const asset = String(body.asset || '').trim().toUpperCase();
  const days = Number(body.license_days);
  const status = String(body.status || 'active').trim().toLowerCase() === 'paused' ? 'paused' : 'active';

  if (!label) return { statusCode: 400, body: { error: 'missing_label' } };
  if (provider === 'mobile_money') {
    if (!Number.isFinite(amount) || amount <= 0) return { statusCode: 400, body: { error: 'invalid_amount' } };
    if (!Number.isFinite(minAmount) || minAmount <= 0) return { statusCode: 400, body: { error: 'invalid_min_amount' } };
    if (!Number.isFinite(maxAmount) || maxAmount < minAmount) return { statusCode: 400, body: { error: 'invalid_max_amount' } };
  } else {
    if (!Number.isFinite(cryptoAmount) || cryptoAmount <= 0) return { statusCode: 400, body: { error: 'invalid_crypto_amount' } };
    if (!asset) return { statusCode: 400, body: { error: 'missing_asset' } };
  }
  if (!Number.isFinite(days) || days <= 0 || days > 36500) return { statusCode: 400, body: { error: 'invalid_days' } };

  await ensurePaymentRulesSchema(maurairClient);
  const existing = await maurairClient.query(
    provider === 'mobile_money'
      ? `select id from public.payment_rules where provider = 'mobile_money' and amount_htg = $1 limit 1`
      : `select id from public.payment_rules where provider = 'binance' and asset = $1 and amount_crypto = $2 limit 1`,
    provider === 'mobile_money' ? [amount] : [asset, cryptoAmount]
  );
  const id = String(body.id || existing.rows[0]?.id || '').trim();
  let res;
  if (id) {
    res = await maurairClient.query(
      `
      update public.payment_rules
      set label = $2,
          provider = $3,
          amount_htg = $4,
          min_amount_htg = $5,
          max_amount_htg = $6,
          amount_crypto = $7,
          asset = $8,
          license_days = $9,
          status = $10,
          updated_at = now()
      where id = $1
      returning *
      `,
      [
        id,
        label,
        provider,
        provider === 'mobile_money' ? amount : null,
        provider === 'mobile_money' ? minAmount : null,
        provider === 'mobile_money' ? maxAmount : null,
        provider === 'binance' ? cryptoAmount : null,
        provider === 'binance' ? asset : null,
        Math.floor(days),
        status,
      ]
    );
  } else {
    res = await maurairClient.query(
      `
      insert into public.payment_rules (label, provider, amount_htg, min_amount_htg, max_amount_htg, amount_crypto, asset, license_days, status, updated_at)
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
      returning *
      `,
      [
        label,
        provider,
        provider === 'mobile_money' ? amount : null,
        provider === 'mobile_money' ? minAmount : null,
        provider === 'mobile_money' ? maxAmount : null,
        provider === 'binance' ? cryptoAmount : null,
        provider === 'binance' ? asset : null,
        Math.floor(days),
        status,
      ]
    );
  }

  return { statusCode: 200, body: { rule: res.rows[0] } };
}

async function processPayments(smsClient, maurairClient) {
  await Promise.all([ensureSmsSchema(smsClient), ensurePaymentRulesSchema(maurairClient)]);
  await smsClient.query('begin');
  await maurairClient.query('begin');

  try {
    const candidates = await smsClient.query(`
      select
        p.transcode,
        p.amount,
        p.sender_phone
      from public.sms_payments p
      where p.status = 'unmatched'
      order by p.first_seen_at asc
      limit 25
      for update of p skip locked
    `);
    const rules = await maurairClient.query(`
      select id, label, amount_htg, min_amount_htg, max_amount_htg, license_days
      from public.payment_rules
      where provider = 'mobile_money' and status = 'active'
    `);

    const processed = [];
    for (const row of candidates.rows) {
      const rule = matchMobileMoneyRule(row, rules.rows);
      if (!rule) continue;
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
          [email, rule.license_days]
        );
        license = upd.rows[0];
      } else {
        const ins = await maurairClient.query(
          `
          insert into public.licenses (email, code, expires_at, status, assigned_at)
          values ($1, $2, now() + ($3::int * interval '1 day'), 'active', now())
          returning code, expires_at, status
          `,
          [email, randomCode(), rule.license_days]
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
        [email, license.code, row.transcode, rule.label, rule.license_days]
      );

      processed.push({
        transcode: row.transcode,
        amount: row.amount,
        email,
        plan: rule.label,
        license_days: rule.license_days,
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
        const result = await upsertRule(maurairClient, body);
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
