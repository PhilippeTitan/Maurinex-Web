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
    env: ['MAURAIR_SITE_DB_URL'],
    sourceEnv: ['MAURAIR_SITE_DB_URL'],
  },
  {
    id: 'mauricelle',
    name: 'MauricElle',
    kind: 'license system',
    env: ['DATABASE_URL', 'MAURICELLE_DATABASE_URL', 'VCM_DATABASE_URL'],
    sourceEnv: ['DATABASE_URL'],
  },
  {
    id: 'mmr',
    name: 'MMR',
    kind: 'users/auth/profile',
    env: ['DB_URL', 'MMR_DB_URL', 'MMR_DATABASE_URL'],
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

module.exports = { PROJECTS, firstEnv, maskConnection };
