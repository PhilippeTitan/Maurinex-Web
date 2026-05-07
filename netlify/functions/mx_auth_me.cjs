const { currentUser, sessionDebug } = require('./_mx_auth.cjs');
const { json } = require('./_mx_http.cjs');

exports.handler = async (event) => {
  const user = currentUser(event);
  if (!user) return json(401, { authenticated: false, debug: sessionDebug(event) });
  return json(200, {
    authenticated: true,
    user: {
      email: user.email,
      name: user.name || '',
      picture: user.picture || '',
    },
    debug: sessionDebug(event),
  });
};
