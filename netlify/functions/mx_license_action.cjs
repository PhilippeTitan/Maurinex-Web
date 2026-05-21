const { Pool } = require('pg');
const { query: centralQuery } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');
const { PROJECTS, firstEnv } = require('./_mx_projects_config.cjs');

const pools = new Map();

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

function normalizeEmail(email) {
  const value = String(email || '').trim().toLowerCase();
  return value || null;
}

function normalizeStatus(status) {
  const value = String(status || 'active').trim().toLowerCase();
  return ['active', 'paused', 'revoked'].includes(value) ? value : 'active';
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

function qualifiedTable(table) {
  return `${quoteIdent(table.table_schema)}.${quoteIdent(table.table_name)}`;
}

function intervalFromBody(body) {
  const days = Number(body.days || 0);
  const months = Number(body.months || 0);
  const years = Number(body.years || 0);
  if (Number.isFinite(days) && days > 0) return `${Math.max(1, Math.min(36500, Math.floor(days)))} days`;
  if (Number.isFinite(years) && years > 0) return `${Math.max(1, Math.min(20, Math.floor(years)))} years`;
  return `${Math.max(1, Math.min(120, Math.floor(months || 1)))} months`;
}

async function updateProjectLicense(client, body) {
  const table = await findLicenseTable(client);
  if (!table) return null;

  const columns = await getColumns(client, table);
  const codeCol = pickColumn(columns, ['code', 'license_code', 'key']);
  if (!codeCol) throw new Error('license_code_column_not_found');

  const emailCol = pickColumn(columns, ['email', 'owner_email', 'user_email']);
  const statusCol = pickColumn(columns, ['status', 'state']);
  const expiresCol = pickColumn(columns, ['expires_at', 'expiresAt', 'expires']);
  const assignedCol = pickColumn(columns, ['assigned_at', 'assignedAt']);
  const updatedCol = pickColumn(columns, ['updated_at', 'updatedAt', 'migrated_at']);
  const action = String(body.action || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  const q = qualifiedTable(table);

  if (action === 'toggle') {
    if (!statusCol) throw new Error('license_status_column_not_found');
    const res = await client.query(
      `
      update ${q}
      set ${quoteIdent(statusCol)} = case when ${quoteIdent(statusCol)} = 'paused' then 'active' else 'paused' end
          ${updatedCol ? `, ${quoteIdent(updatedCol)} = now()` : ''}
      where ${quoteIdent(codeCol)} = $1
      returning *
      `,
      [code]
    );
    return res.rows[0] || null;
  }

  if (action === 'extend') {
    if (!expiresCol) throw new Error('license_expires_column_not_found');
    const res = await client.query(
      `
      update ${q}
      set ${quoteIdent(expiresCol)} = greatest(${quoteIdent(expiresCol)}, now()) + $2::interval
          ${updatedCol ? `, ${quoteIdent(updatedCol)} = now()` : ''}
      where ${quoteIdent(codeCol)} = $1
      returning *
      `,
      [code, intervalFromBody(body)]
    );
    return res.rows[0] || null;
  }

  if (action === 'revoke') {
    if (statusCol) {
      const res = await client.query(
        `
        update ${q}
        set ${quoteIdent(statusCol)} = 'revoked'
            ${updatedCol ? `, ${quoteIdent(updatedCol)} = now()` : ''}
        where ${quoteIdent(codeCol)} = $1
        returning *
        `,
        [code]
      );
      return res.rows[0] || null;
    }
    const res = await client.query(`delete from ${q} where ${quoteIdent(codeCol)} = $1 returning *`, [code]);
    return res.rows[0] || null;
  }

  if (action === 'edit') {
    const sets = [];
    const params = [code];
    if (emailCol && Object.prototype.hasOwnProperty.call(body, 'email')) {
      params.push(normalizeEmail(body.email));
      sets.push(`${quoteIdent(emailCol)} = $${params.length}`);
      if (assignedCol) sets.push(`${quoteIdent(assignedCol)} = case when $${params.length}::text is null then null else coalesce(${quoteIdent(assignedCol)}, now()) end`);
    }
    if (statusCol && body.status) {
      params.push(normalizeStatus(body.status));
      sets.push(`${quoteIdent(statusCol)} = $${params.length}`);
    }
    if (expiresCol && body.expires_at) {
      const expires = new Date(String(body.expires_at));
      if (!Number.isFinite(expires.getTime())) throw new Error('invalid_expires_at');
      params.push(expires.toISOString());
      sets.push(`${quoteIdent(expiresCol)} = $${params.length}`);
    }
    if (updatedCol) sets.push(`${quoteIdent(updatedCol)} = now()`);
    if (!sets.length) throw new Error('no_edit_fields');

    const res = await client.query(
      `
      update ${q}
      set ${sets.join(', ')}
      where ${quoteIdent(codeCol)} = $1
      returning *
      `,
      params
    );
    return res.rows[0] || null;
  }

  throw new Error('unknown_action');
}

async function mirrorCentral(body, projectId) {
  const code = String(body.code || '').trim();
  const action = String(body.action || '').trim().toLowerCase();
  if (action === 'toggle') {
    await centralQuery(
      `update license_keys set status = case when status = 'paused' then 'active' else 'paused' end, migrated_at = now() where project_id = $1 and code = $2`,
      [projectId, code]
    );
  } else if (action === 'extend') {
    await centralQuery(
      `update license_keys set expires_at = greatest(expires_at, now()) + $3::interval, migrated_at = now() where project_id = $1 and code = $2`,
      [projectId, code, intervalFromBody(body)]
    );
  } else if (action === 'revoke') {
    await centralQuery(
      `update license_keys set status = 'revoked', migrated_at = now() where project_id = $1 and code = $2`,
      [projectId, code]
    );
  } else if (action === 'edit') {
    const sets = ['migrated_at = now()'];
    const params = [projectId, code];
    if (Object.prototype.hasOwnProperty.call(body, 'email')) {
      params.push(normalizeEmail(body.email));
      sets.push(`email = $${params.length}`);
    }
    if (body.status) {
      params.push(normalizeStatus(body.status));
      sets.push(`status = $${params.length}`);
    }
    if (body.expires_at) {
      const expires = new Date(String(body.expires_at));
      if (Number.isFinite(expires.getTime())) {
        params.push(expires.toISOString());
        sets.push(`expires_at = $${params.length}`);
      }
    }
    await centralQuery(
      `update license_keys set ${sets.join(', ')} where project_id = $1 and code = $2`,
      params
    );
  }
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;
  if (event.httpMethod !== 'POST') return methodNotAllowed();

  try {
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch {
      return json(400, { error: 'invalid_json' });
    }

    const projectId = String(body.project_id || '').trim().toLowerCase();
    const code = String(body.code || '').trim();
    if (!projectId || !code) return json(400, { error: 'missing_project_or_code' });

    const project = PROJECTS.find((item) => item.id === projectId);
    const env = project ? firstEnv(project.env) : null;
    let item = null;
    let source = 'central';

    if (env) {
      const pool = poolFor(projectId, env.value);
      item = await updateProjectLicense(pool, body);
      source = env.name;
      if (!item) return json(404, { error: 'not_found' });
      try { await mirrorCentral(body, projectId); } catch (_) {}
    } else {
      await mirrorCentral(body, projectId);
    }

    return json(200, { item, source });
  } catch (error) {
    return serverError(error);
  }
};
