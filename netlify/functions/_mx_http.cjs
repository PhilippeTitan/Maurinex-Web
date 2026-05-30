function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

function methodNotAllowed() {
  return json(405, { error: 'method_not_allowed' });
}

function safeError(error) {
  const message = String(error?.message || error || 'unknown_error');
  if (message === 'missing_maurinex_panel_db') return 'missing_maurinex_panel_db';
  if (message === 'missing_maurair_site_db_url') return 'missing_maurair_site_db_url';
  if (message === 'missing_ably_api_key') return 'missing_ably_api_key';
  if (message.includes('relation') && message.includes('does not exist')) return 'central_schema_missing';
  if (message.includes('password authentication failed')) return 'database_auth_failed';
  if (message.includes('getaddrinfo') || message.includes('ENOTFOUND')) return 'database_host_unreachable';
  if (message.includes('timeout') || message.includes('ETIMEDOUT')) return 'database_timeout';
  if (message.includes('Connection terminated')) return 'database_connection_terminated';
  return 'database_request_failed';
}

function serverError(error, extra = {}) {
  return json(500, {
    error: safeError(error),
    configured: !!process.env.MAURINEX_PANEL_DB,
    ...extra,
  });
}

module.exports = { json, methodNotAllowed, serverError };
