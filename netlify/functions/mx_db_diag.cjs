const { query } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  try {
    const tables = await query(`
      select table_name
      from information_schema.tables
      where table_schema = 'public'
        and table_name in ('maurinex_projects', 'license_keys', 'migration_runs')
      order by table_name
    `);

    const counts = await query(`
      select
        project_id,
        count(*)::int as total,
        count(*) filter (where email is null)::int as unassigned,
        count(*) filter (where status = 'active' and expires_at > now())::int as active,
        count(*) filter (where expires_at <= now())::int as expired
      from license_keys
      group by project_id
      order by project_id
    `);

    const latest = await query(`
      select id, created_at
      from migration_runs
      order by created_at desc
      limit 1
    `);

    return json(200, {
      configured: !!process.env.MAURINEX_PANEL_DB,
      tables: tables.rows.map((r) => r.table_name),
      counts: counts.rows,
      latestMigration: latest.rows[0] || null,
    });
  } catch (error) {
    return serverError(error);
  }
};
