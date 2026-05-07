const { clearCookie } = require('./_mx_auth.cjs');

exports.handler = async () => ({
  statusCode: 302,
  headers: {
    Location: '/mx-control/',
  },
  multiValueHeaders: {
    'Set-Cookie': [clearCookie('mx_control_session')],
  },
  body: '',
});
