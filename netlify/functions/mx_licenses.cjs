const crypto = require('crypto');
const { query } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');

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

exports.handler = async (event) => {
  const denied = requireAdmin(event);
  if (denied) return denied;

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
      const days = Number.isFinite(Number(body.days)) ? Math.max(1, Math.min(3650, Number(body.days))) : 30;
      const expires = body.expires_at ? new Date(String(body.expires_at)) : new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      if (!Number.isFinite(expires.getTime())) return json(400, { error: 'invalid_expires_at' });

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
        values ($1,$2,$3,$4,$5,now(),$6,'maurinex-panel','mx-control', '{}'::jsonb, now())
        on conflict (project_id, code) do update set
          email = excluded.email,
          status = excluded.status,
          expires_at = excluded.expires_at,
          assigned_at = coalesce(license_keys.assigned_at, excluded.assigned_at),
          migrated_at = now()
        returning *
        `,
        [projectId, code, email, status, expires.toISOString(), email ? new Date().toISOString() : null]
      );

      return json(200, { item: item(res.rows[0]) });
    }
  } catch (error) {
    return serverError(error);
  }

  return methodNotAllowed();
};
