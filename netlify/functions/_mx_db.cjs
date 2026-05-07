const { Pool } = require('pg');

let pool;

function getPool() {
  const connectionString = process.env.MAURINEX_PANEL_DB;
  if (!connectionString) throw new Error('missing_maurinex_panel_db');
  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
    });
  }
  return pool;
}

function query(sql, params = []) {
  return getPool().query(sql, params);
}

module.exports = { getPool, query };
