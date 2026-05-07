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
  projectDetail: $('projectDetail'),
  diagBtn: $('diagBtn'),
  diagGrid: $('diagGrid'),
};

let licenses = [];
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
    licenses: ['Licenses', 'Select a project to inspect accounts, local data, central keys, and create licenses.'],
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
      <td><button class="action-trigger" data-act-trigger data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">Actions ▾</button></td>
    </tr>
  `).join('');
}

async function loadLicenses() {
  const data = await api('/.netlify/functions/mx_licenses');
  licenses = Array.isArray(data.items) ? data.items : [];
  els.dbStatus.textContent = 'Connected';
  renderRows();
  await loadSelectedProjectDetail();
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
    els.projectDetail.hidden = false;
    els.projectDetail.innerHTML = '<div class="empty-state">Select a project to inspect its accounts, licenses, and tables.</div>';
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
}

async function loadSelectedProjectDetail() {
  const project = els.projectFilter.value;
  if (project === 'all') {
    projectDetail = null;
    renderProjectDetail();
    return;
  }
  els.createProject.value = project;
  await openProjectDetail(project);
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


// ── Bubble popover ─────────────────────────────────────────────────────────
let activeBubble = null;

function closeBubble() {
  if (activeBubble) { activeBubble.remove(); activeBubble = null; }
}

function openBubble(triggerBtn, item) {
  closeBubble();
  const bubble = document.createElement('div');
  bubble.className = 'action-bubble';
  bubble.innerHTML = `
    <div class="bubble-header">
      <code class="bubble-code">${escapeHtml(item.code)}</code>
      <button class="bubble-close" data-bubble-close>✕</button>
    </div>
    <div class="bubble-actions">
      <button class="bubble-btn" data-bact="copy" data-code="${escapeHtml(item.code)}"><span class="bubble-icon">⎘</span>Copy code</button>
      <button class="bubble-btn" data-bact="m1" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}"><span class="bubble-icon">＋</span>Extend 1 month</button>
      <button class="bubble-btn" data-bact="y1" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}"><span class="bubble-icon">＋</span>Extend 1 year</button>
      <button class="bubble-btn bubble-btn-warn" data-bact="toggle" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}"><span class="bubble-icon">⏸</span>${item.status === 'paused' ? 'Resume' : 'Pause'}</button>
    </div>
  `;
  document.body.appendChild(bubble);
  activeBubble = bubble;
  activeBubble.dataset.forCode = item.code;

  const rect = triggerBtn.getBoundingClientRect();
  const bw = 220;
  let left = rect.left + rect.width / 2 - bw / 2 + window.scrollX;
  let top = rect.bottom + window.scrollY + 8;
  if (left + bw > window.innerWidth - 12) left = window.innerWidth - bw - 12;
  if (left < 12) left = 12;
  if (rect.bottom + 185 > window.innerHeight) top = rect.top + window.scrollY - 185 - 4;
  bubble.style.cssText = `left:${left}px;top:${top}px;width:${bw}px`;

  bubble.addEventListener('click', async (e) => {
    if (e.target.closest('[data-bubble-close]')) { closeBubble(); return; }
    const btn = e.target.closest('[data-bact]');
    if (!btn) return;
    const { bact, project, code } = btn.dataset;
    if (bact === 'copy') {
      await copyText(code);
      btn.innerHTML = '<span class="bubble-icon">✓</span>Copied!';
      btn.classList.add('bubble-btn-success');
      setTimeout(closeBubble, 700);
      return;
    }
    btn.innerHTML = '<span class="bubble-icon">…</span>Working';
    btn.disabled = true;
    try { await doAction(bact, project, code); } catch(e) { console.error(e); }
    closeBubble();
  });
}

function wire() {
  els.nav.forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));
  [els.search, els.statusFilter].forEach((node) => node.addEventListener('input', renderRows));
  els.projectFilter.addEventListener('change', async () => {
    renderRows();
    await loadSelectedProjectDetail();
  });
  els.refreshBtn.addEventListener('click', loadLicenses);
  els.exportBtn.addEventListener('click', async () => {
    await copyText(JSON.stringify(licenses, null, 2));
    els.exportBtn.textContent = 'Copied';
    setTimeout(() => (els.exportBtn.textContent = 'Copy JSON'), 900);
  });
  els.regenBtn.addEventListener('click', () => { els.createCode.value = randomHex(16); });
  els.createProject.addEventListener('change', async () => {
    els.projectFilter.value = els.createProject.value;
    renderRows();
    await loadSelectedProjectDetail();
  });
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
    els.projectFilter.value = data.item.project_id;
    els.createProject.value = data.item.project_id;
    await loadLicenses();
    renderRows();
    await loadSelectedProjectDetail();
  });
  els.rows.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-act-trigger]');
    if (!trigger) return;
    const { project, code } = trigger.dataset;
    if (activeBubble && activeBubble.dataset.forCode === code) { closeBubble(); return; }
    const item = licenses.find((l) => l.code === code && l.project_id === project);
    if (item) openBubble(trigger, item);
  });

  document.addEventListener('click', (e) => {
    if (!activeBubble) return;
    if (!activeBubble.contains(e.target) && !e.target.closest('[data-act-trigger]')) closeBubble();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBubble();
  });
  els.diagBtn.addEventListener('click', loadDiagnostics);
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
renderProjectDetail();
checkAuth();