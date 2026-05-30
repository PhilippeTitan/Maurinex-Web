const { Pool } = require('pg');
const { query: centralQuery } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');
const { PROJECTS, firstEnv, maskConnection } = require('./_mx_projects_config.cjs');

const pools = new Map();

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function qTable(table) {
  return `${quoteIdent(table.table_schema)}.${quoteIdent(table.table_name)}`;
}

function poolFor(name, connectionString) {
  if (pools.has(name)) {
    try { pools.get(name).end(); } catch (_) {}
    pools.delete(name);
  }
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 2,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 25_000,
  });
  pools.set(name, pool);
  return pool;
}

function pickTable(tables, names) {
  for (const name of names) {
    const found = tables.find((t) => t.table_name.toLowerCase() === name.toLowerCase());
    if (found) return found;
  }
  return null;
}

function pickColumn(columns, names) {
  for (const name of names) {
    const found = columns.find((c) => c.column_name.toLowerCase() === name.toLowerCase());
    if (found) return found.column_name;
  }
  return null;
}

function selectExpr(columns, names, alias) {
  const col = pickColumn(columns, names);
  return col ? `${quoteIdent(col)}::text as ${quoteIdent(alias)}` : `null::text as ${quoteIdent(alias)}`;
}

async function getTables(pool) {
  const res = await pool.query(`
    select table_schema, table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
    order by table_name
  `);
  return res.rows;
}

async function getColumns(pool, table) {
  const res = await pool.query(
    `select column_name, data_type
     from information_schema.columns
     where table_schema = $1 and table_name = $2
     order by ordinal_position`,
    [table.table_schema, table.table_name]
  );
  return res.rows;
}

async function countRows(pool, tables) {
  const out = [];
  for (const table of tables.slice(0, 30)) {
    try {
      const res = await pool.query(`select count(*)::int as count from ${qTable(table)}`);
      out.push({ table: table.table_name, count: res.rows[0]?.count || 0 });
    } catch (error) {
      out.push({ table: table.table_name, error: String(error?.message || error) });
    }
  }
  return out;
}

async function readAccounts(pool, tables) {
  const table = pickTable(tables, ['users', 'user', 'User', 'accounts', 'account']);
  if (!table) return { table: null, columns: [], rows: [], count: 0 };

  const columns = await getColumns(pool, table);
  const email = selectExpr(columns, ['email', 'mail'], 'email');
  const name = selectExpr(columns, ['name', 'displayName', 'display_name', 'full_name', 'username'], 'name');
  const username = selectExpr(columns, ['username', 'handle'], 'username');
  const provider = selectExpr(columns, ['provider', 'auth_provider'], 'provider');
  const role = selectExpr(columns, ['role', 'status', 'plan'], 'role');
  const created = pickColumn(columns, ['created_at', 'createdAt', 'created']);
  const id = selectExpr(columns, ['id', 'user_id', 'uid'], 'id');
  const order = created ? `order by ${quoteIdent(created)} desc nulls last` : '';

  const res = await pool.query(`
    select ${id}, ${email}, ${name}, ${username}, ${provider}, ${role},
      ${created ? `${quoteIdent(created)}::text` : 'null::text'} as created_at
    from ${qTable(table)}
    ${order}
    limit 100
  `);
  const count = await pool.query(`select count(*)::int as count from ${qTable(table)}`);
  return { table: table.table_name, columns, rows: res.rows, count: count.rows[0]?.count || 0 };
}

async function readProjectLicenses(pool, tables) {
  const licenseTable = pickTable(tables, ['license_keys', 'licenses', 'License', 'license']);

  // Project has a license table — use it as before
  if (licenseTable) {
    const columns = await getColumns(pool, licenseTable);
    const code    = selectExpr(columns, ['code', 'license_code', 'key'], 'code');
    const email   = selectExpr(columns, ['email', 'owner_email', 'user_email'], 'email');
    const status  = selectExpr(columns, ['status', 'state'], 'status');
    const source  = selectExpr(columns, ['source'], 'source');
    const planLabel = selectExpr(columns, ['plan_label'], 'plan_label');
    const notes = selectExpr(columns, ['notes'], 'notes');
    const issuedBy = selectExpr(columns, ['issued_by'], 'issued_by');
    const created = pickColumn(columns, ['created_at', 'createdAt', 'created']);
    const expires = pickColumn(columns, ['expires_at', 'expiresAt', 'expires']);
    const assigned = pickColumn(columns, ['assigned_at', 'assignedAt']);
    const order   = created ? `order by ${quoteIdent(created)} desc nulls last` : '';

    const count = await pool.query(`select count(*)::int as count from ${qTable(licenseTable)}`);
    const licenseCount = count.rows[0]?.count || 0;

    // License table exists but is empty — fall through to accounts
    if (licenseCount === 0) {
      const accountTable = pickTable(tables, ['users', 'user', 'User', 'accounts', 'account']);
      if (accountTable) {
        const aCols    = await getColumns(pool, accountTable);
        const aEmail   = selectExpr(aCols, ['email', 'mail'], 'email');
        const aStatus  = selectExpr(aCols, ['role', 'status', 'plan'], 'status');
        const aCreated = pickColumn(aCols, ['created_at', 'createdAt', 'created']);
        const aOrder   = aCreated ? `order by ${quoteIdent(aCreated)} desc nulls last` : '';
        const aRes = await pool.query(`
          select ${aEmail}, ${aStatus},
            null::text as code,
            null::text as expires_at,
            null::text as assigned_at,
            ${aCreated ? `${quoteIdent(aCreated)}::text` : 'null::text'} as created_at
          from ${qTable(accountTable)}
          ${aOrder}
          limit 100
        `);
        const aCount = await pool.query(`select count(*)::int as count from ${qTable(accountTable)}`);
        return {
          table: accountTable.table_name,
          source: 'accounts',
          columns: aCols,
          rows: aRes.rows,
          count: aCount.rows[0]?.count || 0,
        };
      }
    }

    const res = await pool.query(`
      select ${code}, ${email}, ${status}, ${source}, ${planLabel}, ${notes}, ${issuedBy},
        ${expires  ? `${quoteIdent(expires)}::text`   : 'null::text'} as expires_at,
        ${assigned ? `${quoteIdent(assigned)}::text`  : 'null::text'} as assigned_at,
        ${created  ? `${quoteIdent(created)}::text`   : 'null::text'} as created_at
      from ${qTable(licenseTable)}
      ${order}
      limit 100
    `);
    return {
      table: licenseTable.table_name,
      source: 'licenses',
      columns,
      rows: res.rows,
      count: licenseCount,
    };
  }

  // No license table — fall back to accounts/users table
  const accountTable = pickTable(tables, ['users', 'user', 'User', 'accounts', 'account']);
  if (!accountTable) return { table: null, source: 'none', columns: [], rows: [], count: 0 };

  const columns = await getColumns(pool, accountTable);
  const email   = selectExpr(columns, ['email', 'mail'], 'email');
  const status  = selectExpr(columns, ['role', 'status', 'plan'], 'status');
  const created = pickColumn(columns, ['created_at', 'createdAt', 'created']);
  const order   = created ? `order by ${quoteIdent(created)} desc nulls last` : '';

  const res = await pool.query(`
    select ${email}, ${status},
      null::text as code,
      null::text as expires_at,
      null::text as assigned_at,
      ${created ? `${quoteIdent(created)}::text` : 'null::text'} as created_at
    from ${qTable(accountTable)}
    ${order}
    limit 100
  `);
  const count = await pool.query(`select count(*)::int as count from ${qTable(accountTable)}`);
  return {
    table: accountTable.table_name,
    source: 'accounts',
    columns,
    rows: res.rows,
    count: count.rows[0]?.count || 0,
  };
}

async function centralLicenses(projectId) {
  try {
    const res = await centralQuery(
      `select project_id, code, email, status, expires_at, assigned_at, created_at, source_system
       from license_keys
       where project_id = $1
       order by created_at desc
       limit 100`,
      [projectId]
    );
    return { rows: res.rows, error: null };
  } catch (error) {
    return { rows: [], error: String(error?.message || error || 'central_license_lookup_failed').slice(0, 240) };
  }
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  const projectId = String(event.queryStringParameters?.project || '').trim().toLowerCase();
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return json(404, { error: 'unknown_project' });

  const env = firstEnv(project.env);
  const base = {
    id: project.id,
    name: project.name,
    kind: project.kind,
    expected_env: project.env,
    source_env: project.sourceEnv,
    configured_env: env?.name || null,
    db: env ? { configured: true, env: env.name, ...maskConnection(env.value) } : { configured: false },
  };

  try {
    const central = await centralLicenses(project.id);
    if (!env) {
      return json(200, {
        project: base,
        tables: [],
        tableCounts: [],
        accounts: { table: null, count: 0, rows: [] },
        projectLicenses: { table: null, source: 'none', count: 0, rows: [] },
        centralLicenses: central.rows,
        centralLicenseError: central.error,
      });
    }

    const pool = poolFor(project.id, env.value);
    const tables = await getTables(pool);
    const [tableCounts, accounts, projectLicenses] = await Promise.all([
      countRows(pool, tables),
      readAccounts(pool, tables),
      readProjectLicenses(pool, tables),
    ]);

    return json(200, {
      project: base,
      tables: tables.map((t) => t.table_name),
      tableCounts,
      accounts,
      projectLicenses,
      centralLicenses: central.rows,
        centralLicenseError: central.error,
    });
  } catch (error) {
    return serverError(error, { project: base });
  }
};
