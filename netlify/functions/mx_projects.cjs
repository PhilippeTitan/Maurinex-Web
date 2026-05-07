const { query } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, serverError } = require('./_mx_http.cjs');

const PROJECTS = [
  {
    id: 'maurinex-panel',
    name: 'MAURINEX Panel',
    kind: 'central source of truth',
    env: ['MAURINEX_PANEL_DB'],
    sourceEnv: ['MAURINEX_PANEL_DB'],
  },
  {
    id: 'maurair',
    name: 'MaurAIR',
    kind: 'license + confirmation',
    env: ['MAURAIR_SITE_DB_URL', 'LICENSE_OVERLORD', 'LICENSE_CODE'],
    sourceEnv: ['MAURAIR_SITE_DB_URL', 'LICENSE_OVERLORD', 'LICENSE_CODE'],
  },
  {
    id: 'mauricelle',
    name: 'MauricElle',
    kind: 'license system',
    env: ['MAURICELLE_DATABASE_URL', 'VCM_DATABASE_URL'],
    sourceEnv: ['DATABASE_URL'],
  },
  {
    id: 'mmr',
    name: 'MMR',
    kind: 'users/auth/profile',
    env: ['MMR_DB_URL', 'MMR_DATABASE_URL'],
    sourceEnv: ['DB_URL'],
  },
  {
    id: 'mccee',
    name: 'MCCEE',
    kind: 'static site, no DB found locally',
    env: [],
    sourceEnv: [],
  },
];

function firstEnv(names) {
  for (const name of names) {
    const value = String(process.env[name] || '').trim();
    if (value) return { name, value };
  }
  return null;
}

function maskConnection(value) {
  try {
    const url = new URL(value);
    const database = decodeURIComponent(url.pathname || '').replace(/^\//, '') || '-';
    return {
      type: url.protocol.replace(':', '') || 'unknown',
      host: url.hostname || '-',
      database,
      user: url.username ? `${url.username.slice(0, 2)}...${url.username.slice(-2)}` : '-',
      sslmode: url.searchParams.get('sslmode') || '-',
    };
  } catch {
    return {
      type: 'unknown',
      host: 'unparseable',
      database: '-',
      user: '-',
      sslmode: '-',
    };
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

    const projects = PROJECTS.map((project) => {
      const env = firstEnv(project.env);
      const stats = summaryByProject.get(project.id) || {};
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
        latest_license_at: stats.latest_license_at || null,
        recent: recentByProject.get(project.id) || [],
      };
    });

    return json(200, { projects });
  } catch (error) {
    return serverError(error);
  }
};
