const $ = (id) => document.getElementById(id);

const els = {
  gate: $('gate'),
  app: $('app'),
  gateError: $('gateError'),
  sessionStatus: $('sessionStatus'),
  dbStatus: $('dbStatus'),
  nav: Array.from(document.querySelectorAll('.nav-btn')),
  views: {
    licenses: $('view-licenses'),
    projects: $('view-projects'),
    create: $('view-create'),
    database: $('view-database'),
  },
  viewTitle: $('viewTitle'),
  viewSub: $('viewSub'),
  rows: $('rows'),
  projectFilter: $('projectFilter'),
  statusFilter: $('statusFilter'),
  search: $('search'),
  refreshBtn: $('refreshBtn'),
  exportBtn: $('exportBtn'),
  totalMetric: $('totalMetric'),
  activeMetric: $('activeMetric'),
  unassignedMetric: $('unassignedMetric'),
  expiredMetric: $('expiredMetric'),
  createProject: $('createProject'),
  createEmail: $('createEmail'),
  createDays: $('createDays'),
  createCode: $('createCode'),
  regenBtn: $('regenBtn'),
  createBtn: $('createBtn'),
  projectsBtn: $('projectsBtn'),
  projectGrid: $('projectGrid'),
  projectDetail: $('projectDetail'),
  diagBtn: $('diagBtn'),
  diagGrid: $('diagGrid'),
};

let licenses = [];
let projects = [];
let projectDetail = null;
let detailTab = 'accounts';

function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function isExpired(item) {
  const d = new Date(item.expires_at);
  return Number.isFinite(d.getTime()) && d.getTime() <= Date.now();
}

function fmtDate(value) {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleString() : '-';
}

function badge(item) {
  if (isExpired(item)) return '<span class="badge expired">Expired</span>';
  if (item.status === 'paused') return '<span class="badge paused">Paused</span>';
  return '<span class="badge active">Active</span>';
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `http_${res.status}`);
    err.data = data;
    throw err;
  }
  return data;
}

function setView(view) {
  for (const [key, node] of Object.entries(els.views)) node.hidden = key !== view;
  for (const btn of els.nav) btn.classList.toggle('is-active', btn.dataset.view === view);
  const titles = {
    licenses: ['Licenses', 'Central license source of truth for MAURINEX projects.'],
    projects: ['Projects', 'Project database inventory, license counts, and recent keys.'],
    create: ['Create', 'Generate a new central license key.'],
    database: ['Database', 'Central schema, counts, and latest migration.'],
  };
  els.viewTitle.textContent = titles[view][0];
  els.viewSub.textContent = titles[view][1];
}

function filtered() {
  const q = String(els.search.value || '').trim().toLowerCase();
  const project = els.projectFilter.value;
  const status = els.statusFilter.value;
  return licenses.filter((item) => {
    const expired = isExpired(item);
    if (project !== 'all' && item.project_id !== project) return false;
    if (status === 'expired' && !expired) return false;
    if (status !== 'all' && status !== 'expired' && (expired || item.status !== status)) return false;
    if (!q) return true;
    return [item.project_id, item.project_name, item.email, item.code].some((v) => String(v || '').toLowerCase().includes(q));
  });
}

function renderMetrics() {
  els.totalMetric.textContent = licenses.length;
  els.activeMetric.textContent = licenses.filter((x) => !isExpired(x) && x.status !== 'paused').length;
  els.unassignedMetric.textContent = licenses.filter((x) => !String(x.email || '').trim()).length;
  els.expiredMetric.textContent = licenses.filter(isExpired).length;
}

function renderRows() {
  const rows = filtered();
  renderMetrics();
  els.rows.innerHTML = rows.map((item) => `
    <tr>
      <td>${escapeHtml(item.project_name || item.project_id)}</td>
      <td>${item.email ? escapeHtml(item.email) : '<span class="muted">Unassigned</span>'}</td>
      <td><code>${escapeHtml(item.code)}</code></td>
      <td>${escapeHtml(fmtDate(item.expires_at))}</td>
      <td>${badge(item)}</td>
      <td>
        <div class="row-actions">
          <button data-act="copy" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">Copy</button>
          <button data-act="m1" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">+1 Month</button>
          <button data-act="y1" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">+1 Year</button>
          <button data-act="toggle" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">Toggle</button>
        </div>
      </td>
    </tr>
  `).join('');
}

async function loadLicenses() {
  const data = await api('/.netlify/functions/mx_licenses');
  licenses = Array.isArray(data.items) ? data.items : [];
  els.dbStatus.textContent = 'Connected';
  renderRows();
}

function renderProjects() {
  els.projectGrid.innerHTML = projects.map((project) => {
    const recent = (project.recent || []).map((item) => `
      <div class="recent-item">
        <span>${item.email ? escapeHtml(item.email) : '<span class="muted">Unassigned</span>'}</span>
        <code>${escapeHtml(item.code)}</code>
        <span>${escapeHtml(item.status || 'active')}</span>
      </div>
    `).join('');
    const expected = (project.expected_env || []).join(', ');
    const source = (project.source_env || []).join(', ');
    return `
      <article class="project-card">
        <div class="project-head">
          <div>
            <h3>${escapeHtml(project.name)}</h3>
            <p>${escapeHtml(project.kind)}</p>
          </div>
          ${project.db?.configured ? '<span class="badge active">DB linked</span>' : '<span class="badge paused">Not linked</span>'}
        </div>
        <div class="project-meta">
          <div><span>Licenses</span><strong>${project.license_count || 0}</strong></div>
          <div><span>Active</span><strong>${project.active_count || 0}</strong></div>
          <div><span>Accounts</span><strong>${project.account_count ?? '-'}</strong></div>
          <div><span>Expired</span><strong>${project.expired_count || 0}</strong></div>
        </div>
        <div class="mini-grid">
          <div class="mini-row"><span>Panel env</span><strong>${escapeHtml(project.configured_env || expected || '-')}</strong></div>
          <div class="mini-row"><span>Host</span><strong>${escapeHtml(project.db?.host || '-')}</strong></div>
          <div class="mini-row"><span>Database</span><strong>${escapeHtml(project.db?.database || '-')}</strong></div>
        </div>
        <div class="mini-grid">
          <div class="mini-row"><span>Local project env</span><strong>${escapeHtml(source || 'No DB env found')}</strong></div>
          <div class="mini-row"><span>User</span><strong>${escapeHtml(project.db?.user || '-')}</strong></div>
          <div class="mini-row"><span>SSL</span><strong>${escapeHtml(project.db?.sslmode || '-')}</strong></div>
        </div>
        <div class="recent-list">
          <h4>Recent licenses</h4>
          ${recent || '<div class="muted">No central licenses for this project yet.</div>'}
        </div>
        <button class="ghost" data-project-open="${escapeHtml(project.id)}">Open details</button>
      </article>
    `;
  }).join('');
}

function renderSimpleRows(rows, columns) {
  if (!rows?.length) return '<div class="empty-state">No rows found.</div>';
  return `
    <div class="table-wrap">
      <table class="compact-table">
        <thead><tr>${columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>${columns.map((c) => `<td>${c.code ? `<code>${escapeHtml(row[c.key] || '-')}</code>` : escapeHtml(row[c.key] || '-')}</td>`).join('')}</tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderDetailPane(detail) {
  if (detailTab === 'accounts') {
    return `
      <div class="detail-pane">
        <div class="project-meta">
          <div><span>Table</span><strong>${escapeHtml(detail.accounts?.table || 'Not found')}</strong></div>
          <div><span>Accounts</span><strong>${detail.accounts?.count || 0}</strong></div>
          <div><span>Shown</span><strong>${detail.accounts?.rows?.length || 0}</strong></div>
          <div><span>Source</span><strong>${escapeHtml(detail.project?.configured_env || '-')}</strong></div>
        </div>
        ${renderSimpleRows(detail.accounts?.rows || [], [
          { key: 'email', label: 'Email' },
          { key: 'name', label: 'Name' },
          { key: 'username', label: 'Username' },
          { key: 'provider', label: 'Provider' },
          { key: 'role', label: 'Role/Status' },
          { key: 'created_at', label: 'Created' },
        ])}
      </div>
    `;
  }

  if (detailTab === 'projectLicenses') {
    return `
      <div class="detail-pane">
        <div class="project-meta">
          <div><span>Table</span><strong>${escapeHtml(detail.projectLicenses?.table || 'Not found')}</strong></div>
          <div><span>Licenses</span><strong>${detail.projectLicenses?.count || 0}</strong></div>
          <div><span>Shown</span><strong>${detail.projectLicenses?.rows?.length || 0}</strong></div>
          <div><span>Source</span><strong>${escapeHtml(detail.project?.configured_env || '-')}</strong></div>
        </div>
        ${renderSimpleRows(detail.projectLicenses?.rows || [], [
          { key: 'code', label: 'Code', code: true },
          { key: 'email', label: 'Email' },
          { key: 'status', label: 'Status' },
          { key: 'expires_at', label: 'Expires' },
          { key: 'assigned_at', label: 'Assigned' },
          { key: 'created_at', label: 'Created' },
        ])}
      </div>
    `;
  }

  if (detailTab === 'centralLicenses') {
    return `
      <div class="detail-pane">
        <div class="project-meta">
          <div><span>Central rows</span><strong>${detail.centralLicenses?.length || 0}</strong></div>
          <div><span>Source</span><strong>MAURINEX_PANEL_DB</strong></div>
          <div><span>Project</span><strong>${escapeHtml(detail.project?.id || '-')}</strong></div>
          <div><span>Mode</span><strong>Source of truth</strong></div>
        </div>
        ${renderSimpleRows(detail.centralLicenses || [], [
          { key: 'code', label: 'Code', code: true },
          { key: 'email', label: 'Email' },
          { key: 'status', label: 'Status' },
          { key: 'expires_at', label: 'Expires' },
          { key: 'assigned_at', label: 'Assigned' },
          { key: 'source_system', label: 'Source' },
        ])}
      </div>
    `;
  }

  return `
    <div class="detail-pane">
      <div class="project-meta">
        <div><span>Tables</span><strong>${detail.tables?.length || 0}</strong></div>
        <div><span>Host</span><strong>${escapeHtml(detail.project?.db?.host || '-')}</strong></div>
        <div><span>Database</span><strong>${escapeHtml(detail.project?.db?.database || '-')}</strong></div>
        <div><span>User</span><strong>${escapeHtml(detail.project?.db?.user || '-')}</strong></div>
      </div>
      ${renderSimpleRows(detail.tableCounts || [], [
        { key: 'table', label: 'Table' },
        { key: 'count', label: 'Rows' },
        { key: 'error', label: 'Error' },
      ])}
    </div>
  `;
}

function renderProjectDetail() {
  if (!projectDetail) {
    els.projectDetail.hidden = true;
    els.projectDetail.innerHTML = '';
    return;
  }

  const tabs = [
    ['accounts', 'Accounts'],
    ['projectLicenses', 'Local licenses'],
    ['centralLicenses', 'Central licenses'],
    ['tables', 'Tables'],
  ];

  els.projectDetail.hidden = false;
  els.projectDetail.innerHTML = `
    <div class="detail-head">
      <div>
        <h3>${escapeHtml(projectDetail.project?.name || 'Project')}</h3>
        <p>${escapeHtml(projectDetail.project?.kind || '')}</p>
      </div>
      <button class="ghost" data-detail-close>Close</button>
    </div>
    <div class="detail-tabs">
      ${tabs.map(([id, label]) => `<button class="detail-tab ${detailTab === id ? 'is-active' : ''}" data-detail-tab="${id}">${label}</button>`).join('')}
    </div>
    ${renderDetailPane(projectDetail)}
  `;
}

async function openProjectDetail(projectId) {
  els.projectDetail.hidden = false;
  els.projectDetail.innerHTML = '<div class="kv"><span>Status</span><span>Loading project details</span></div>';
  detailTab = 'accounts';
  projectDetail = await api(`/.netlify/functions/mx_project_detail?project=${encodeURIComponent(projectId)}`);
  renderProjectDetail();
  els.projectDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function loadProjects() {
  els.projectGrid.innerHTML = '<div class="kv"><span>Status</span><span>Loading</span></div>';
  const data = await api('/.netlify/functions/mx_projects');
  projects = Array.isArray(data.projects) ? data.projects : [];
  renderProjects();
}

async function checkAuth() {
  const params = new URLSearchParams(location.search);
  const error = params.get('error');
  if (error) els.gateError.textContent = `Access error: ${error}`;
  
  let authenticated = false;
  try {
    const data = await api('/.netlify/functions/mx_auth_me');
    els.sessionStatus.textContent = data.user?.email || 'Admin';
    els.gate.hidden = true;
    els.app.hidden = false;
    authenticated = true;
  } catch (err) {
    console.error('Auth check failed:', err);
    if (err.data && err.data.debug) {
      console.log('Auth Debug:', err.data.debug);
      if (err.data.debug.verifyError) {
        els.gateError.textContent = `Auth verification error: ${err.data.debug.verifyError}`;
      } else if (!err.data.debug.sessionCookiePresent) {
        els.gateError.textContent = 'No session cookie found. Please sign in.';
      }
    }
    els.sessionStatus.textContent = 'Signed out';
    els.dbStatus.textContent = 'Locked';
    els.gate.hidden = false;
    els.app.hidden = true;
    return;
  }

  if (authenticated) {
    try {
      await loadLicenses();
      await loadProjects();
    } catch (err) {
      console.error('Database load failed:', err);
      els.dbStatus.textContent = err.message || 'Error';
      // We stay in the app so user can click 'Database' tab for diagnostics
    }
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

async function doAction(action, projectId, code) {
  await api('/.netlify/functions/mx_license_action', {
    method: 'POST',
    body: JSON.stringify({
      action: action === 'toggle' ? 'toggle' : 'extend',
      project_id: projectId,
      code,
      months: action === 'm1' ? 1 : undefined,
      years: action === 'y1' ? 1 : undefined,
    }),
  });
  await loadLicenses();
}

async function loadDiagnostics() {
  els.diagGrid.innerHTML = '<div class="kv"><span>Status</span><span>Loading</span></div>';
  const data = await api('/.netlify/functions/mx_db_diag');
  const rows = [
    ['Configured', data.configured ? 'yes' : 'no'],
    ['Tables', (data.tables || []).join(', ') || '-'],
    ['Counts', JSON.stringify(data.counts || [], null, 2)],
    ['Latest migration', data.latestMigration ? `${data.latestMigration.id} at ${fmtDate(data.latestMigration.created_at)}` : '-'],
  ];
  els.diagGrid.innerHTML = rows.map(([k, v]) => `<div class="kv"><span>${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></div>`).join('');
}

function wire() {
  els.nav.forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));
  [els.search, els.projectFilter, els.statusFilter].forEach((node) => node.addEventListener('input', renderRows));
  els.refreshBtn.addEventListener('click', loadLicenses);
  els.exportBtn.addEventListener('click', async () => {
    await copyText(JSON.stringify(licenses, null, 2));
    els.exportBtn.textContent = 'Copied';
    setTimeout(() => (els.exportBtn.textContent = 'Copy JSON'), 900);
  });
  els.regenBtn.addEventListener('click', () => { els.createCode.value = randomHex(16); });
  els.createBtn.addEventListener('click', async () => {
    const email = String(els.createEmail.value || '').trim();
    if (email && !email.includes('@')) return alert('Enter a valid email or leave it blank.');
    const data = await api('/.netlify/functions/mx_licenses', {
      method: 'POST',
      body: JSON.stringify({
        project_id: els.createProject.value,
        code: els.createCode.value,
        email: email || undefined,
        days: Number(els.createDays.value || 30),
      }),
    });
    await copyText(data.item.code);
    els.createCode.value = randomHex(16);
    els.createEmail.value = '';
    setView('licenses');
    await loadLicenses();
  });
  els.rows.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const { act, project, code } = btn.dataset;
    if (act === 'copy') {
      await copyText(code);
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = 'Copy'), 900);
      return;
    }
    await doAction(act, project, code);
  });
  els.diagBtn.addEventListener('click', loadDiagnostics);
  els.projectsBtn.addEventListener('click', loadProjects);
  els.projectGrid.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-project-open]');
    if (!btn) return;
    await openProjectDetail(btn.dataset.projectOpen);
  });
  els.projectDetail.addEventListener('click', (e) => {
    const close = e.target.closest('button[data-detail-close]');
    if (close) {
      projectDetail = null;
      renderProjectDetail();
      return;
    }
    const tab = e.target.closest('button[data-detail-tab]');
    if (!tab) return;
    detailTab = tab.dataset.detailTab;
    renderProjectDetail();
  });
}

els.createCode.value = randomHex(16);
wire();
checkAuth();
