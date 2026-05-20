const { Pool } = require('pg');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');
const { PROJECTS, firstEnv, maskConnection } = require('./_mx_projects_config.cjs');

const pools = new Map();

function quoteIdent(name) {
  return `"${String(name).replace(/"/g, '""')}"`;
}

function poolFor(name, connectionString) {
  if (!pools.has(name)) {
    pools.set(name, new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 2,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 20_000,
    }));
  }
  return pools.get(name);
}

function resolveProject(projectId) {
  if (projectId === 'sms') {
    const value = String(process.env.SMS_DB_URL || '').trim();
    return {
      id: 'sms',
      name: 'SMS Payments',
      env: value ? { name: 'SMS_DB_URL', value } : null,
    };
  }
  if (projectId === 'support') {
    const value = String(process.env.MAURAIR_SITE_DB_URL || '').trim();
    return {
      id: 'support',
      name: 'Support',
      env: value ? { name: 'MAURAIR_SITE_DB_URL', value } : null,
    };
  }
  const project = PROJECTS.find((item) => item.id === projectId);
  const env = project ? firstEnv(project.env) : null;
  return project ? { id: project.id, name: project.name, env } : null;
}

async function listTables(client) {
  const res = await client.query(`
    select table_name
    from information_schema.tables
    where table_schema = 'public'
      and table_type = 'BASE TABLE'
    order by table_name
  `);
  return res.rows.map((row) => row.table_name);
}

async function tableColumns(client, tableName) {
  const res = await client.query(
    `
    select column_name, data_type
    from information_schema.columns
    where table_schema = 'public'
      and table_name = $1
    order by ordinal_position
    `,
    [tableName]
  );
  return res.rows;
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  try {
    const projectId = String(event.queryStringParameters?.project || 'maurinex-panel').trim().toLowerCase();
    const tableName = String(event.queryStringParameters?.table || '').trim();
    const project = resolveProject(projectId);
    if (!project) return json(404, { error: 'unknown_project' });
    if (!project.env) return json(200, { project: { id: project.id, name: project.name, db: { configured: false } }, tables: [], columns: [], rows: [] });

    const client = poolFor(project.id, project.env.value);
    const tables = await listTables(client);
    const selected = tableName && tables.includes(tableName) ? tableName : tables[0];
    const columns = selected ? await tableColumns(client, selected) : [];
    const count = selected ? await client.query(`select count(*)::int as count from public.${quoteIdent(selected)}`) : { rows: [{ count: 0 }] };
    const rows = selected
      ? await client.query(`select * from public.${quoteIdent(selected)} limit 100`)
      : { rows: [] };

    return json(200, {
      project: {
        id: project.id,
        name: project.name,
        configured_env: project.env.name,
        db: { configured: true, env: project.env.name, ...maskConnection(project.env.value) },
      },
      tables,
      selectedTable: selected || null,
      columns,
      rowCount: count.rows[0]?.count || 0,
      rows: rows.rows,
    });
  } catch (error) {
    return serverError(error);
  }
};
