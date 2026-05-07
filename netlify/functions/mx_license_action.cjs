const { query } = require('./_mx_db.cjs');
const { requireAdmin } = require('./_mx_auth.cjs');
const { json, methodNotAllowed, serverError } = require('./_mx_http.cjs');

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
    const action = String(body.action || '').trim().toLowerCase();
    if (!projectId || !code) return json(400, { error: 'missing_project_or_code' });

    if (action === 'toggle') {
      const res = await query(
        `
        update license_keys
        set status = case when status = 'paused' then 'active' else 'paused' end,
            migrated_at = now()
        where project_id = $1 and code = $2
        returning project_id, code, email, status, expires_at, created_at, assigned_at, source_system
        `,
        [projectId, code]
      );
      if (!res.rowCount) return json(404, { error: 'not_found' });
      return json(200, { item: res.rows[0] });
    }

    if (action === 'extend') {
      const months = Number(body.months || 0);
      const years = Number(body.years || 0);
      const interval = years ? `${Math.max(1, Math.min(20, years))} years` : `${Math.max(1, Math.min(120, months || 1))} months`;
      const res = await query(
        `
        update license_keys
        set expires_at = greatest(expires_at, now()) + $3::interval,
            migrated_at = now()
        where project_id = $1 and code = $2
        returning project_id, code, email, status, expires_at, created_at, assigned_at, source_system
        `,
        [projectId, code, interval]
      );
      if (!res.rowCount) return json(404, { error: 'not_found' });
      return json(200, { item: res.rows[0] });
    }

    return json(400, { error: 'unknown_action' });
  } catch (error) {
    return serverError(error);
  }
};
