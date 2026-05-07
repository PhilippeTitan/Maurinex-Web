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

module.exports = { json, methodNotAllowed };
