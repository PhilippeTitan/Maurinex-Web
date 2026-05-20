const crypto = require('crypto');
const { Pool } = require('pg');
const { query } = require('./_mx_db.cjs');
const { requireAdmin, currentUser } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');
const { PROJECTS, firstEnv } = require('./_mx_projects_config.cjs');

const pools = new Map();

function item(row) {
  return {
    project_id: row.project_id,
    project_name: row.project_name || row.project_id,
    code: row.code,
    email: row.email,
    status: row.status,
    expires_at: row.expires_at,
    created_at: row.created_at,
    assigned_at: row.assigned_at,
    source_system: row.source_system,
  };
}

function normalizeEmail(email) {
  const out = String(email || '').trim().toLowerCase();
  return out || null;
}

function normalizeStatus(status) {
  return String(status || 'active').trim().toLowerCase() === 'paused' ? 'paused' : 'active';
}

function randomCode() {
  return `MAUR-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function poolFor(projectId, connectionString) {
  if (!pools.has(projectId)) {
    pools.set(projectId, new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 2,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 20_000,
    }));
  }
  return pools.get(projectId);
}

async function findLicenseTable(client) {
  const res = await client.query(`
    select table_schema, table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
      and lower(table_name) in ('license_keys', 'licenses', 'license')
    order by case lower(table_name)
      when 'license_keys' then 1
      when 'licenses' then 2
      else 3
    end
    limit 1
  `);
  return res.rows[0] || null;
}

async function getColumns(client, table) {
  const res = await client.query(
    `
    select column_name
    from information_schema.columns
    where table_schema = $1
      and table_name = $2
    `,
    [table.table_schema, table.table_name]
  );
  return new Set(res.rows.map((row) => row.column_name));
}

function pickColumn(columns, names) {
  return names.find((name) => columns.has(name)) || null;
}

function clean(value, max = 500) {
  return String(value || '').trim().slice(0, max);
}

async function upsertProjectLicense(client, payload) {
  const table = await findLicenseTable(client);
  if (!table) return null;
  const columns = await getColumns(client, table);
  const codeCol = pickColumn(columns, ['code', 'license_code', 'key']);
  if (!codeCol) throw new Error('license_code_column_not_found');

  const fields = [];
  const values = [];
  const updates = [];
  const add = (col, value, update = true) => {
    if (!col) return;
    values.push(value);
    fields.push(col);
    if (update) updates.push(`${quoteIdent(col)} = excluded.${quoteIdent(col)}`);
  };

  const emailCol = pickColumn(columns, ['email', 'owner_email', 'user_email']);
  const statusCol = pickColumn(columns, ['status', 'state']);
  const expiresCol = pickColumn(columns, ['expires_at', 'expiresAt', 'expires']);
  const assignedCol = pickColumn(columns, ['assigned_at', 'assignedAt']);
  const createdCol = pickColumn(columns, ['created_at', 'createdAt']);
  const updatedCol = pickColumn(columns, ['updated_at', 'updatedAt', 'migrated_at']);

  add(codeCol, payload.code, false);
  add(emailCol, payload.email);
  add(statusCol, payload.status);
  add(expiresCol, payload.expires);
  add(assignedCol, payload.email ? new Date().toISOString() : null);
  add(createdCol, new Date().toISOString(), false);
  add(pickColumn(columns, ['source']), payload.source);
  add(pickColumn(columns, ['plan_label']), payload.planLabel);
  add(pickColumn(columns, ['notes']), payload.notes);
  add(pickColumn(columns, ['issued_by']), payload.issuedBy);
  if (updatedCol) updates.push(`${quoteIdent(updatedCol)} = now()`);

  const q = `${quoteIdent(table.table_schema)}.${quoteIdent(table.table_name)}`;
  const params = fields.map((_, i) => `$${i + 1}`).join(', ');
  const conflict = updates.length ? `do update set ${updates.join(', ')}` : 'do nothing';
  const res = await client.query(
    `
    insert into ${q} (${fields.map(quoteIdent).join(', ')})
    values (${params})
    on conflict (${quoteIdent(codeCol)}) ${conflict}
    returning *
    `,
    values
  );
  return res.rows[0] || null;
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;
  const admin = currentUser(event);

  try {
    if (event.httpMethod === 'GET') {
      const res = await query(`
        select
          l.project_id,
          p.name as project_name,
          l.code,
          l.email,
          l.status,
          l.expires_at,
          l.created_at,
          l.assigned_at,
          l.source_system
        from license_keys l
        left join maurinex_projects p on p.id = l.project_id
        order by l.created_at desc
        limit 1000
      `);
      return json(200, { items: res.rows.map(item) });
    }

    if (event.httpMethod === 'POST') {
      let body;
      try {
        body = JSON.parse(event.body || '{}');
      } catch {
        return json(400, { error: 'invalid_json' });
      }

      const projectId = String(body.project_id || '').trim().toLowerCase();
      if (!projectId) return json(400, { error: 'missing_project_id' });

      const projectName = String(body.project_name || projectId).trim();
      const code = String(body.code || '').trim() || randomCode();
      const email = normalizeEmail(body.email);
      const status = normalizeStatus(body.status);
      const days = Number.isFinite(Number(body.days)) ? Math.max(1, Math.min(36500, Number(body.days))) : 30;
      const expires = body.expires_at ? new Date(String(body.expires_at)) : new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      if (!Number.isFinite(expires.getTime())) return json(400, { error: 'invalid_expires_at' });
      const source = clean(body.source || 'manual', 80) || 'manual';
      const planLabel = clean(body.plan_label || body.planLabel || 'Admin issued', 120) || 'Admin issued';
      const notes = clean(body.notes, 1000) || null;
      const issuedBy = clean(body.issued_by || body.issuedBy || admin?.email || '', 180) || null;

      await query(
        `
        insert into maurinex_projects (id, name, source_note, updated_at)
        values ($1, $2, 'Created from mx-control', now())
        on conflict (id) do update set name = excluded.name, updated_at = now()
        `,
        [projectId, projectName]
      );

      const res = await query(
        `
        insert into license_keys (
          project_id, code, email, status, expires_at, created_at, assigned_at,
          source_system, source_table, source_payload, migrated_at
        )
        values ($1,$2,$3,$4,$5,now(),$6,'maurinex-panel','mx-control', $7::jsonb, now())
        on conflict (project_id, code) do update set
          email = excluded.email,
          status = excluded.status,
          expires_at = excluded.expires_at,
          assigned_at = coalesce(license_keys.assigned_at, excluded.assigned_at),
          source_payload = excluded.source_payload,
          migrated_at = now()
        returning *
        `,
        [
          projectId,
          code,
          email,
          status,
          expires.toISOString(),
          email ? new Date().toISOString() : null,
          JSON.stringify({ source, plan_label: planLabel, notes, issued_by: issuedBy }),
        ]
      );

      const project = PROJECTS.find((candidate) => candidate.id === projectId);
      const env = project ? firstEnv(project.env) : null;
      if (env) {
        try {
          await upsertProjectLicense(poolFor(projectId, env.value), {
            code,
            email,
            status,
            expires: expires.toISOString(),
            source,
            planLabel,
            notes,
            issuedBy,
          });
        } catch (_) {}
      }

      return json(200, { item: item(res.rows[0]) });
    }
  } catch (error) {
    return serverError(error);
  }

  return methodNotAllowed();
};
