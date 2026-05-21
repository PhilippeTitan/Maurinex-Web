const { Pool } = require('pg');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');

let pool;

function getPool() {
  const connectionString = String(process.env.ENV_SECRETS || '').trim();
  if (!connectionString) throw new Error('missing_env_secrets_db');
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

function clean(value, max = 4000) {
  return String(value ?? '').trim().slice(0, max);
}

function groupProjects(rows) {
  const projects = new Map();
  for (const row of rows) {
    if (!projects.has(row.project_id)) {
      projects.set(row.project_id, {
        id: row.project_id,
        name: row.project_name || row.project_id,
        secrets: [],
      });
    }
    if (row.secret_id) {
      projects.get(row.project_id).secrets.push({
        id: row.secret_id,
        key_name: row.key_name || '',
        source: row.source || '',
        secret_value: row.secret_value || '',
      });
    }
  }
  return [...projects.values()];
}

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

  let client;
  try {
    client = await getPool().connect();
    if (event.httpMethod === 'GET') {
      const result = await client.query(`
        select
          p.id as project_id,
          p.name as project_name,
          s.id as secret_id,
          s.key_name,
          s.secret_value,
          s.source
        from public.env_projects p
        left join public.env_secrets s on s.project_id = p.id
        order by lower(p.name), lower(coalesce(s.key_name, ''))
      `);
      return json(200, { projects: groupProjects(result.rows) });
    }

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const action = clean(body.action || 'update', 40);

      if (action === 'create') {
        const projectId = clean(body.project_id, 120);
        const keyName = clean(body.key_name, 180);
        const source = clean(body.source || 'manual', 120);
        const secretValue = clean(body.secret_value, 12_000);
        if (!projectId || !keyName) return json(400, { error: 'missing_project_or_key' });

        const result = await client.query(`
          insert into public.env_secrets (project_id, key_name, secret_value, source, scope)
          values ($1, $2, $3, $4, coalesce(nullif($5, ''), 'production'))
          on conflict (project_id, key_name, scope) do update
          set secret_value = excluded.secret_value,
              source = excluded.source,
              updated_at = now()
          returning id, project_id, key_name, source, updated_at
        `, [projectId, keyName, secretValue, source, clean(body.scope || 'production', 80)]);

        return json(200, { success: true, secret: result.rows[0] });
      }

      if (action === 'delete') {
        const id = clean(body.id, 80);
        if (!id) return json(400, { error: 'missing_secret_id' });
        const result = await client.query(`delete from public.env_secrets where id = $1 returning id`, [id]);
        if (!result.rows[0]) return json(404, { error: 'secret_not_found' });
        return json(200, { success: true, deleted: result.rows[0].id });
      }

      if (action !== 'update') return json(400, { error: 'unknown_action' });

      const id = clean(body.id, 80);
      if (!id) return json(400, { error: 'missing_secret_id' });

      const source = clean(body.source, 120);
      const secretValue = clean(body.secret_value, 12_000);
      const result = await client.query(`
        update public.env_secrets
        set source = $2,
            secret_value = $3,
            updated_at = now()
        where id = $1
        returning id, project_id, key_name, source, updated_at
      `, [id, source, secretValue]);

      if (!result.rows[0]) return json(404, { error: 'secret_not_found' });
      return json(200, { success: true, secret: result.rows[0] });
    }

    return methodNotAllowed();
  } catch (error) {
    if (String(error?.message || error) === 'missing_env_secrets_db') {
      return json(500, { error: 'missing_env_secrets_db', configured: false });
    }
    return serverError(error, { configured: !!process.env.ENV_SECRETS });
  } finally {
    if (client) client.release();
  }
};
