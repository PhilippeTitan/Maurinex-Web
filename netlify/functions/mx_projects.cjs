const { Pool } = require('pg');
const { query } = require('./_mx_db.cjs');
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
      max: 1,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 6_000,
    }));
  }
  return pools.get(name);
}

async function accountCount(project, env) {
  if (!env) return null;
  try {
    const pool = poolFor(project.id, env.value);
    const tables = await pool.query(`
      select table_schema, table_name
      from information_schema.tables
      where table_schema = 'public'
        and table_type = 'BASE TABLE'
    `);
    const table = tables.rows.find((row) => ['users', 'user', 'accounts', 'account'].includes(row.table_name.toLowerCase()));
    if (!table) return null;
    const res = await pool.query(`select count(*)::int as count from ${quoteIdent(table.table_schema)}.${quoteIdent(table.table_name)}`);
    return { table: table.table_name, count: res.rows[0]?.count || 0 };
  } catch (error) {
    return { error: String(error?.message || error) };
  }
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  try {
    const summary = await query(`
      select
        project_id,
        count(*)::int as license_count,
        count(*) filter (where status = 'active' and expires_at > now())::int as active_count,
        count(*) filter (where expires_at <= now())::int as expired_count,
        count(distinct nullif(email, ''))::int as email_count,
        max(created_at) as latest_license_at
      from license_keys
      group by project_id
    `);

    const recent = await query(`
      select project_id, email, code, status, expires_at, created_at
      from license_keys
      order by created_at desc
      limit 200
    `);

    const summaryByProject = new Map(summary.rows.map((row) => [row.project_id, row]));
    const recentByProject = new Map();
    for (const row of recent.rows) {
      if (!recentByProject.has(row.project_id)) recentByProject.set(row.project_id, []);
      if (recentByProject.get(row.project_id).length < 8) recentByProject.get(row.project_id).push(row);
    }

    const projects = await Promise.all(PROJECTS.map(async (project) => {
      const env = firstEnv(project.env);
      const stats = summaryByProject.get(project.id) || {};
      const accounts = await accountCount(project, env);
      return {
        id: project.id,
        name: project.name,
        kind: project.kind,
        expected_env: project.env,
        source_env: project.sourceEnv,
        configured_env: env?.name || null,
        db: env ? { configured: true, env: env.name, ...maskConnection(env.value) } : { configured: false },
        license_count: stats.license_count || 0,
        active_count: stats.active_count || 0,
        expired_count: stats.expired_count || 0,
        email_count: stats.email_count || 0,
        account_count: accounts?.count ?? null,
        account_table: accounts?.table || null,
        account_error: accounts?.error || null,
        latest_license_at: stats.latest_license_at || null,
        recent: recentByProject.get(project.id) || [],
      };
    }));

    return json(200, { projects });
  } catch (error) {
    return serverError(error);
  }
};
