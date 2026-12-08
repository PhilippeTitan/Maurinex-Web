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
    payments: $('view-payments'),
    database: $('view-database'),
    support: $('view-support'),
    settings: $('view-settings'),
  },
  viewTitle: $('viewTitle'),
  viewSub: $('viewSub'),
  rows: $('rows'),
  projectFilter: $('projectFilter'),
  statusFilter: $('statusFilter'),
  sortFilter: $('sortFilter'),
  search: $('search'),
  refreshBtn: $('refreshBtn'),
  exportBtn: $('exportBtn'),
  licenseMetrics: $('licenseMetrics'),
  totalMetric: $('totalMetric'),
  activeMetric: $('activeMetric'),
  unassignedMetric: $('unassignedMetric'),
  expiredMetric: $('expiredMetric'),
  createEmail: $('createEmail'),
  createDays: $('createDays'),
  createPlanLabel: $('createPlanLabel'),
  createNotes: $('createNotes'),
  createCode: $('createCode'),
  regenBtn: $('regenBtn'),
  createBtn: $('createBtn'),
  diagBtn: $('diagBtn'),
  diagGrid: $('diagGrid'),
  dbProjectFilter: $('dbProjectFilter'),
  dbTableFilter: $('dbTableFilter'),
  dbTableHead: $('dbTableHead'),
  dbTableRows: $('dbTableRows'),
  loadPaymentsBtn: $('loadPaymentsBtn'),
  processPaymentsBtn: $('processPaymentsBtn'),
  smsRuleProvider: $('smsRuleProvider'),
  smsRuleLabel: $('smsRuleLabel'),
  smsRuleAmount: $('smsRuleAmount'),
  smsRuleMin: $('smsRuleMin'),
  smsRuleMax: $('smsRuleMax'),
  smsRuleCrypto: $('smsRuleCrypto'),
  smsRuleAsset: $('smsRuleAsset'),
  smsRuleDays: $('smsRuleDays'),
  smsRuleStatus: $('smsRuleStatus'),
  saveSmsRuleBtn: $('saveSmsRuleBtn'),
  smsRulesRows: $('smsRulesRows'),
  smsPaymentRows: $('smsPaymentRows'),
  smsReviewRows: $('smsReviewRows'),
  smsProcessLog: $('smsProcessLog'),
  supportRefreshBtn: $('supportRefreshBtn'),
  supportTicketRows: $('supportTicketRows'),
  supportThreadTitle: $('supportThreadTitle'),
  supportThreadRows: $('supportThreadRows'),
  supportReply: $('supportReply'),
  supportSendBtn: $('supportSendBtn'),
  supportCloseBtn: $('supportCloseBtn'),
  envRefreshBtn: $('envRefreshBtn'),
  envProjectFilter: $('envProjectFilter'),
  envProjectList: $('envProjectList'),
  envNewKey: $('envNewKey'),
  envNewSource: $('envNewSource'),
  envNewValue: $('envNewValue'),
  envAddBtn: $('envAddBtn'),
};

let licenses = [];
let smsDashboard = { rules: [], payments: [], recent: [] };
let supportTickets = [];
let activeSupportTicket = null;
let envProjects = [];
let ablyClient = null;
let ablyAdminChannel = null;
let ablyTicketChannel = null;
let supportPoller = null;
let lastAdminTypingAt = 0;

function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomMaurairCode() {
  return `MAUR-${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}`;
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
  if (!value) return '-';
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return '-';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function profileName(item = {}) {
  return item.display_name || item.name || item.contact_email || item.user_email || 'Guest';
}

function profileEmail(item = {}) {
  return item.contact_email || item.user_email || 'anonymous';
}

function avatarHtml(item = {}, size = 'md') {
  const name = profileName(item);
  const initial = String(name || '?').trim().slice(0, 1).toUpperCase() || '?';
  if (item.avatar_url) {
    return `<span class="support-avatar ${size}"><img src="${escapeHtml(item.avatar_url)}" alt="${escapeHtml(name)}"></span>`;
  }
  return `<span class="support-avatar ${size}" aria-hidden="true">${escapeHtml(initial)}</span>`;
}

function loadAblySdk() {
  if (window.Ably?.Realtime) return Promise.resolve(window.Ably);
  if (window.__mxAblyLoader) return window.__mxAblyLoader;
  window.__mxAblyLoader = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.ably.com/lib/ably.min-1.js';
    script.async = true;
    script.onload = () => resolve(window.Ably);
    script.onerror = () => reject(new Error('ably_sdk_load_failed'));
    document.head.appendChild(script);
  });
  return window.__mxAblyLoader;
}

async function getAblyClient() {
  if (ablyClient) return ablyClient;
  const Ably = await loadAblySdk();
  ablyClient = new Ably.Realtime({ authUrl: '/.netlify/functions/mx_ably_token' });
  return ablyClient;
}

async function startSupportRealtime() {
  try {
    const client = await getAblyClient();
    if (!ablyAdminChannel) {
      ablyAdminChannel = client.channels.get('admin:support');
      ablyAdminChannel.subscribe(() => {
        loadSupportTickets().catch(() => {});
        if (activeSupportTicket?.id) loadSupportThread(activeSupportTicket.id).catch(() => {});
      });
    }
  } catch (err) {
    console.warn('Support realtime unavailable:', err.message || err);
  }

  if (!supportPoller) {
    supportPoller = setInterval(() => {
      if (els.views.support.hidden) return;
      loadSupportTickets().catch(() => {});
      if (activeSupportTicket?.id) loadSupportThread(activeSupportTicket.id).catch(() => {});
    }, 10000);
  }
}

async function subscribeSupportTicket(ticketId) {
  if (!ticketId) return;
  try {
    const client = await getAblyClient();
    const channelName = `ticket:${ticketId}`;
    if (ablyTicketChannel?.name === channelName) return;
    if (ablyTicketChannel) ablyTicketChannel.unsubscribe();
    ablyTicketChannel = client.channels.get(channelName);
    ablyTicketChannel.subscribe((msg) => {
      if (msg?.name === 'ticket.closed') {
        activeSupportTicket = null;
        els.supportThreadRows.innerHTML = '<div class="empty-state">Select a ticket.</div>';
      }
      loadSupportTickets().catch(() => {});
      if (activeSupportTicket?.id) loadSupportThread(activeSupportTicket.id).catch(() => {});
    });
  } catch (err) {
    console.warn('Ticket realtime unavailable:', err.message || err);
  }
}

function toDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return '';
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function badge(item) {
  if (item.status === 'revoked') return '<span class="badge revoked">Revoked</span>';
  if (isExpired(item)) return '<span class="badge expired">Expired</span>';
  if (item.status === 'paused') return '<span class="badge paused">Paused</span>';
  return '<span class="badge active">Active</span>';
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `http_${res.status}`);
    err.data = data;
    throw err;
  }
  return data;
}

function resetLicenseFilters() {
  if (els.search) els.search.value = '';
  if (els.statusFilter) els.statusFilter.value = 'all';
  if (els.sortFilter) els.sortFilter.value = 'created_desc';
}

function setView(view) {
  for (const [key, node] of Object.entries(els.views)) node.hidden = key !== view;
  for (const btn of els.nav) btn.classList.toggle('is-active', btn.dataset.view === view);
  const titles = {
    licenses: ['Licenses', 'Central license source of truth for MaurAIR, MauricElle, MMR, MCCEE, and future projects.'],
    payments: ['Payments', 'MaurAIR SMS receipts, payment rules, and automatic license activation.'],
    database: ['Database', 'Project tables and rows, grouped like Neon tables.'],
    support: ['Support', 'Incoming MaurAIR website chat tickets and replies.'],
    settings: ['Settings', 'Project environment vault values, grouped and editable by source.'],
  };
  els.viewTitle.textContent = titles[view][0];
  els.viewSub.textContent = titles[view][1];
  if (els.licenseMetrics) els.licenseMetrics.hidden = view !== 'licenses';
  if (view === 'payments') loadSmsDashboard();
  if (view === 'support') loadSupportTickets();
  if (view === 'settings') loadEnvSecrets();
}

function sorted(rows) {
  const key = els.sortFilter.value;
  return [...rows].sort((a, b) => {
    switch (key) {
      case 'created_desc': return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      case 'created_asc':  return new Date(a.created_at || 0) - new Date(b.created_at || 0);
      case 'expires_asc':  return new Date(a.expires_at || 0) - new Date(b.expires_at || 0);
      case 'expires_desc': return new Date(b.expires_at || 0) - new Date(a.expires_at || 0);
      case 'email_asc':    return String(a.email || '').localeCompare(String(b.email || ''));
      case 'email_desc':   return String(b.email || '').localeCompare(String(a.email || ''));
      case 'status': {
        const rank = (x) => isExpired(x) ? 2 : x.status === 'paused' ? 1 : 0;
        return rank(a) - rank(b);
      }
      default: return 0;
    }
  });
}

function filtered() {
  const q = String(els.search.value || '').trim().toLowerCase();
  const status = els.statusFilter.value;
  const base = licenses.filter((item) => {
    const expired = isExpired(item);
    if (status === 'expired' && !expired) return false;
    if (status !== 'all' && status !== 'expired' && (expired || item.status !== status)) return false;
    if (!q) return true;
    return [item.project_id, item.project_name, item.email, item.code, item.plan_label, item.source].some(
      (v) => String(v || '').toLowerCase().includes(q)
    );
  });
  return sorted(base);
}

function renderMetrics() {
  els.totalMetric.textContent = licenses.length;
  els.activeMetric.textContent = licenses.filter((x) => !isExpired(x) && x.status !== 'paused' && x.status !== 'revoked').length;
  els.unassignedMetric.textContent = licenses.filter((x) => !String(x.email || '').trim()).length;
  els.expiredMetric.textContent = licenses.filter(isExpired).length;
}

function renderRows() {
  renderMetrics();
  const rows = filtered();
  if (!rows.length) {
    const project = els.projectFilter.value;
    const msg = project === 'all'
      ? 'Select a project above to load its licenses.'
      : 'No licenses found for this project.';
    els.rows.innerHTML = `<tr><td colspan="7" class="empty-td">${msg}</td></tr>`;
    return;
  }
  els.rows.innerHTML = rows.map((item) => `
    <tr>
      <td><span class="project-tag">${escapeHtml(item.project_name || item.project_id)}</span></td>
      <td class="td-email">${item.email ? escapeHtml(item.email) : '<span class="muted">—</span>'}</td>
      <td><code>${escapeHtml(item.code)}</code></td>
      <td><span class="project-tag">${escapeHtml(item.plan_label || item.source || 'Standard')}</span></td>
      <td class="td-date">${escapeHtml(fmtDate(item.expires_at))}</td>
      <td>${badge(item)}</td>
      <td>
        <button class="action-trigger" data-act-trigger
          data-project="${escapeHtml(item.project_id)}"
          data-code="${escapeHtml(item.code)}">Actions ▾</button>
      </td>
    </tr>
  `).join('');
}

async function loadProjectLicenses(projectId) {
  els.rows.innerHTML = `<tr><td colspan="6" class="empty-td">Loading ${escapeHtml(projectId)}…</td></tr>`;
  try {
    const detail = await api(`/.netlify/functions/mx_project_detail?project=${encodeURIComponent(projectId)}`);
    els.dbStatus.textContent = 'Connected';
    const projectName = detail.project?.name || projectId;
    const rows = detail.projectLicenses?.rows || [];
    licenses = rows.map((row) => ({
      project_id: projectId,
      project_name: projectName,
      email: row.email || '',
      code: row.code || '',
      expires_at: row.expires_at || null,
      created_at: row.created_at || null,
      status: row.status || 'active',
      source: row.source || row.source_system || '',
      plan_label: row.plan_label || '',
      notes: row.notes || '',
      issued_by: row.issued_by || '',
    }));
    renderRows();
  } catch (err) {
    console.error('Failed to load project licenses:', err);
    els.dbStatus.textContent = err.message || 'Error';
    els.rows.innerHTML = `<tr><td colspan="7" class="empty-td" style="color:var(--red)">Failed to load: ${escapeHtml(err.message)}</td></tr>`;
  }
}

async function loadLicenses() {
  if (document.activeElement !== els.search) {
    els.search.value = '';
    delete els.search.dataset.userTyped;
  }
  const project = els.projectFilter.value;
  if (project === 'all') {
    licenses = [];
    renderRows();
    return;
  }
  await loadProjectLicenses(project);
}

async function loadDiagnostics() {
  els.diagGrid.innerHTML = '<div class="kv"><span>Status</span><span>Loading table...</span></div>';
  try {
    const project = els.dbProjectFilter.value;
    const table = els.dbTableFilter.value;
    const data = await api(`/.netlify/functions/mx_table?project=${encodeURIComponent(project)}&table=${encodeURIComponent(table)}`);
    const current = data.selectedTable || data.tables?.[0] || '';
    els.dbTableFilter.innerHTML = (data.tables || [])
      .map((name) => `<option value="${escapeHtml(name)}" ${name === current ? 'selected' : ''}>${escapeHtml(name)}</option>`)
      .join('');
    const rows = [
      ['Project', data.project?.name || project],
      ['DB', data.project?.db?.configured ? `${data.project.db.database} @ ${data.project.db.host}` : 'Not configured'],
      ['Table', current || '-'],
      ['Rows', data.rowCount ?? 0],
    ];
    els.diagGrid.innerHTML = rows
      .map(([k, v]) => `<div class="kv"><span>${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></div>`)
      .join('');
    const columns = (data.columns || []).map((col) => col.column_name);
    els.dbTableHead.innerHTML = columns.length
      ? `<tr>${columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('')}</tr>`
      : '';
    els.dbTableRows.innerHTML = (data.rows || []).length
      ? data.rows.map((row) => `<tr>${columns.map((col) => `<td>${escapeHtml(row[col] ?? '')}</td>`).join('')}</tr>`).join('')
      : `<tr><td class="empty-td" colspan="${Math.max(columns.length, 1)}">No rows.</td></tr>`;
  } catch (err) {
    els.diagGrid.innerHTML = `<div class="kv"><span>Error</span><span style="color:var(--red)">${escapeHtml(err.message)}</span></div>`;
  }
}

function renderSmsDashboard() {
  const rules = smsDashboard.rules || [];
  const payments = smsDashboard.payments || [];
  const review = smsDashboard.review || [];

  if (!rules.length) {
    els.smsRulesRows.innerHTML = '<tr><td colspan="7" class="empty-td">No payment rules configured.</td></tr>';
  } else {
    els.smsRulesRows.innerHTML = rules.map((rule) => `
      <tr>
        <td>${escapeHtml(rule.label)}</td>
        <td>${escapeHtml(rule.provider === 'binance' ? 'Binance' : 'NatCash / MonCash')}</td>
        <td><code>${rule.amount_htg ? `${escapeHtml(rule.amount_htg)} HTG` : '-'}</code></td>
        <td><code>${rule.amount_htg ? `${escapeHtml(rule.min_amount_htg || rule.amount_htg)}-${escapeHtml(rule.max_amount_htg || rule.amount_htg)}` : '-'}</code></td>
        <td><code>${rule.amount_crypto ? `${escapeHtml(rule.amount_crypto)} ${escapeHtml(rule.asset || '')}` : '-'}</code></td>
        <td>${escapeHtml(rule.license_days)}</td>
        <td>${rule.status === 'paused' ? '<span class="badge paused">Paused</span>' : '<span class="badge active">Active</span>'}</td>
      </tr>
    `).join('');
  }

  if (!payments.length) {
    els.smsPaymentRows.innerHTML = '<tr><td colspan="5" class="empty-td">No payments are ready to process.</td></tr>';
  } else {
    els.smsPaymentRows.innerHTML = payments.map((payment) => {
      return `
        <tr>
          <td><code>${escapeHtml(payment.sender_phone || '-')}</code></td>
          <td>${escapeHtml(payment.amount)} ${escapeHtml(payment.currency || 'HTG')}</td>
          <td>${escapeHtml(payment.matched_user_email)}</td>
          <td>${escapeHtml(payment.rule_label)} / ${escapeHtml(payment.rule_days)}d</td>
          <td><code>${escapeHtml(payment.transcode)}</code></td>
        </tr>
      `;
    }).join('');
  }

  if (!review.length) {
    els.smsReviewRows.innerHTML = '<tr><td colspan="6" class="empty-td">No receipts need manual review.</td></tr>';
  } else {
    els.smsReviewRows.innerHTML = review.map((payment) => {
      const issues = [];
      if (!payment.matched_user_email) issues.push('No user');
      if (!payment.rule_id) issues.push('No rule');
      return `
        <tr>
          <td><code>${escapeHtml(payment.sender_phone || '-')}</code></td>
          <td>${escapeHtml(payment.amount)} ${escapeHtml(payment.currency || 'HTG')}</td>
          <td>${payment.matched_user_email ? escapeHtml(payment.matched_user_email) : '<span class="badge paused">No user</span>'}</td>
          <td>${issues.map((issue) => `<span class="badge expired">${escapeHtml(issue)}</span>`).join(' ')}</td>
          <td><code>${escapeHtml(payment.transcode)}</code></td>
          <td><button class="ghost danger-mini" data-delete-sms="${escapeHtml(payment.transcode)}">Delete</button></td>
        </tr>
      `;
    }).join('');
  }
}

async function loadSmsDashboard() {
  els.smsProcessLog.innerHTML = '<div class="kv"><span>Status</span><span>Loading MaurAIR SMS data...</span></div>';
  try {
    smsDashboard = await api('/.netlify/functions/mx_maurair_sms');
    renderSmsDashboard();
    els.smsProcessLog.innerHTML = `<div class="kv"><span>Status</span><span>${escapeHtml((smsDashboard.payments || []).length)} ready, ${escapeHtml((smsDashboard.review || []).length)} need review.</span></div>`;
  } catch (err) {
    els.smsProcessLog.innerHTML = `<div class="kv"><span>Error</span><span style="color:var(--red)">${escapeHtml(err.message)}</span></div>`;
  }
}

async function saveSmsRule() {
  const body = {
    action: 'upsert_rule',
    provider: els.smsRuleProvider.value,
    label: els.smsRuleLabel.value,
    amount_htg: els.smsRuleAmount.value,
    min_amount_htg: els.smsRuleMin.value,
    max_amount_htg: els.smsRuleMax.value,
    amount_crypto: els.smsRuleCrypto.value,
    asset: els.smsRuleAsset.value,
    license_days: Number(els.smsRuleDays.value),
    status: els.smsRuleStatus.value,
  };
  try {
    await api('/.netlify/functions/mx_maurair_sms', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    els.smsRuleProvider.value = 'mobile_money';
    els.smsRuleLabel.value = '';
    els.smsRuleAmount.value = '';
    els.smsRuleMin.value = '';
    els.smsRuleMax.value = '';
    els.smsRuleCrypto.value = '';
    els.smsRuleAsset.value = '';
    els.smsRuleDays.value = '30';
    els.smsRuleStatus.value = 'active';
    await loadSmsDashboard();
  } catch (err) {
    els.smsProcessLog.innerHTML = `<div class="kv"><span>Rule error</span><span style="color:var(--red)">${escapeHtml(err.message)}</span></div>`;
  }
}

async function processSmsPayments() {
  els.processPaymentsBtn.disabled = true;
  els.smsProcessLog.innerHTML = '<div class="kv"><span>Status</span><span>Processing eligible SMS payments...</span></div>';
  try {
    const data = await api('/.netlify/functions/mx_maurair_sms', {
      method: 'POST',
      body: JSON.stringify({ action: 'process' }),
    });
    const rows = data.processed || [];
    els.smsProcessLog.innerHTML = rows.length
      ? rows.map((item) => `<div class="kv"><span>${escapeHtml(item.amount)} HTG</span><span>${escapeHtml(item.email)} -> ${escapeHtml(item.license_code)} (${escapeHtml(item.license_days)} days)</span></div>`).join('')
      : '<div class="kv"><span>Status</span><span>No eligible payments found. Payments need both a matching user phone and an active amount rule.</span></div>';
    await loadSmsDashboard();
  } catch (err) {
    els.smsProcessLog.innerHTML = `<div class="kv"><span>Error</span><span style="color:var(--red)">${escapeHtml(err.message)}</span></div>`;
  } finally {
    els.processPaymentsBtn.disabled = false;
  }
}

async function deleteSmsReceipt(transcode) {
  const confirmed = confirm(`Delete SMS receipt ${transcode} from the SMS database?`);
  if (!confirmed) return;
  els.smsProcessLog.innerHTML = '<div class="kv"><span>Status</span><span>Deleting SMS receipt...</span></div>';
  try {
    await api('/.netlify/functions/mx_maurair_sms', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete_receipt', transcode }),
    });
    await loadSmsDashboard();
  } catch (err) {
    els.smsProcessLog.innerHTML = `<div class="kv"><span>Error</span><span style="color:var(--red)">${escapeHtml(err.message)}</span></div>`;
  }
}

function renderSupportTickets() {
  if (!supportTickets.length) {
    els.supportTicketRows.innerHTML = '<div class="empty-state">No open support tickets.</div>';
    return;
  }
  els.supportTicketRows.innerHTML = supportTickets.map((ticket) => `
    <button class="support-ticket-admin ${activeSupportTicket?.id === ticket.id ? 'is-active' : ''}" data-support-ticket="${escapeHtml(ticket.id)}">
      <span>
        <strong>${escapeHtml(ticket.subject || ticket.ticket_number)}</strong>
        <small>${escapeHtml(ticket.contact_email || ticket.user_email || 'anonymous')} · ${escapeHtml(ticket.ticket_number)}</small>
      </span>
      ${ticket.unread ? `<em>${escapeHtml(ticket.unread)} new</em>` : `<em>${escapeHtml(ticket.status)}</em>`}
    </button>
  `).join('');
}

function renderSupportTicketsV2() {
  if (!supportTickets.length) {
    els.supportTicketRows.innerHTML = '<div class="empty-state">No open support tickets.</div>';
    return;
  }
  els.supportTicketRows.innerHTML = supportTickets.map((ticket) => {
    const status = ticket.unread ? `${ticket.unread} new` : ticket.status;
    return `
      <button class="support-ticket-admin ${activeSupportTicket?.id === ticket.id ? 'is-active' : ''}" data-support-ticket="${escapeHtml(ticket.id)}">
        ${avatarHtml(ticket)}
        <span class="support-ticket-copy">
          <strong>${escapeHtml(profileName(ticket))}</strong>
          <small>${escapeHtml(ticket.last_message || ticket.subject || ticket.ticket_number)}</small>
        </span>
        <em>${escapeHtml(status)}</em>
      </button>
    `;
  }).join('');
}

function renderSupportThread(data) {
  els.supportThreadTitle.innerHTML = `
    ${avatarHtml(data.ticket, 'sm')}
    <span><strong>${escapeHtml(profileName(data.ticket))}</strong><small>${escapeHtml(profileEmail(data.ticket))}</small></span>
  `;
  els.supportThreadRows.innerHTML = (data.messages || []).length
    ? data.messages.map((msg) => {
      const isUser = msg.sender_type === 'user';
      return `
        <div class="support-admin-msg-line ${isUser ? 'user' : 'admin'}">
          ${isUser ? avatarHtml(data.ticket, 'sm') : ''}
          <div class="support-admin-msg ${isUser ? 'user' : 'admin'}">
            <div>${escapeHtml(msg.body)}</div>
            <small>${escapeHtml(new Date(msg.created_at).toLocaleString())}</small>
          </div>
        </div>
      `;
    }).join('')
    : '<div class="empty-state">No messages.</div>';
}

async function loadSupportTickets() {
  els.supportTicketRows.innerHTML = '<div class="empty-state">Loading support tickets...</div>';
  try {
    const data = await api('/.netlify/functions/mx_support');
    supportTickets = data.tickets || [];
    renderSupportTicketsV2();
    if (!activeSupportTicket && supportTickets[0]) await loadSupportThread(supportTickets[0].id);
  } catch (err) {
    els.supportTicketRows.innerHTML = `<div class="empty-state" style="color:var(--red)">Failed to load: ${escapeHtml(err.message)}</div>`;
  }
}

async function loadSupportThread(ticketId) {
  const data = await api(`/.netlify/functions/mx_support?action=thread&ticket_id=${encodeURIComponent(ticketId)}`);
  activeSupportTicket = data.ticket;
  subscribeSupportTicket(ticketId).catch(() => {});
  renderSupportThread(data);
  const freshUserTyping = (data.typing || []).some((item) => item.side === 'user' && Date.now() - new Date(item.updated_at).getTime() < 9000);
  if (freshUserTyping) els.supportThreadRows.innerHTML += '<div class="support-admin-typing">User is typing...</div>';
  renderSupportTicketsV2();
  return;
  els.supportThreadTitle.textContent = `${data.ticket.ticket_number} · ${data.ticket.contact_email || data.ticket.user_email || 'anonymous'}`;
  els.supportThreadRows.innerHTML = (data.messages || []).length
    ? data.messages.map((msg) => `
      <div class="support-admin-msg ${msg.sender_type === 'admin' ? 'admin' : 'user'}">
        <div>${escapeHtml(msg.body)}</div>
        <small>${escapeHtml(msg.sender_email || msg.sender_type)} · ${escapeHtml(new Date(msg.created_at).toLocaleString())}</small>
      </div>
    `).join('')
    : '<div class="empty-state">No messages.</div>';
  const userTyping = (data.typing || []).some((item) => item.side === 'user' && Date.now() - new Date(item.updated_at).getTime() < 9000);
  if (userTyping) els.supportThreadRows.innerHTML += '<div class="support-admin-typing">User is typing...</div>';
  renderSupportTicketsV2();
}

async function sendSupportReply() {
  if (!activeSupportTicket || !els.supportReply.value.trim()) return;
  await api('/.netlify/functions/mx_support', {
    method: 'POST',
    body: JSON.stringify({ action: 'reply', ticket_id: activeSupportTicket.id, message: els.supportReply.value }),
  });
  els.supportReply.value = '';
  await loadSupportThread(activeSupportTicket.id);
  await loadSupportTickets();
}

async function closeSupportTicket() {
  if (!activeSupportTicket || !confirm(`Close ${activeSupportTicket.ticket_number}? Conversation messages will be deleted.`)) return;
  await api('/.netlify/functions/mx_support', {
    method: 'POST',
    body: JSON.stringify({ action: 'close', ticket_id: activeSupportTicket.id }),
  });
  activeSupportTicket = null;
  els.supportThreadRows.innerHTML = '<div class="empty-state">Select a ticket.</div>';
  await loadSupportTickets();
}

function pingAdminTyping() {
  if (!activeSupportTicket) return;
  const now = Date.now();
  if (now - lastAdminTypingAt < 1800) return;
  lastAdminTypingAt = now;
  api('/.netlify/functions/mx_support', {
    method: 'POST',
    body: JSON.stringify({ action: 'typing', ticket_id: activeSupportTicket.id }),
  }).catch(() => {});
}

function renderEnvSecrets() {
  const projects = [...(envProjects || [])].sort((a, b) =>
    String(a.name || a.id || '').localeCompare(String(b.name || b.id || ''))
  );
  const keyUsage = new Map();
  for (const project of projects) {
    for (const secret of project.secrets || []) {
      const key = String(secret.key_name || '').trim().toLowerCase();
      if (!key) continue;
      if (!keyUsage.has(key)) keyUsage.set(key, new Set());
      keyUsage.get(key).add(project.id);
    }
  }

  if (!projects.length) {
    els.envProjectFilter.innerHTML = '';
    els.envProjectList.innerHTML = '<div class="empty-state">No env projects found.</div>';
    return;
  }

  const previous = els.envProjectFilter.value;
  els.envProjectFilter.innerHTML = projects.map((project) =>
    `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name || project.id)}</option>`
  ).join('');
  els.envProjectFilter.value = projects.some((project) => project.id === previous) ? previous : projects[0].id;

  const selected = projects.find((project) => project.id === els.envProjectFilter.value) || projects[0];
  const secrets = [...(selected.secrets || [])].sort((a, b) =>
    String(a.key_name || '').localeCompare(String(b.key_name || ''))
  );
  const rows = secrets.length ? secrets.map((secret) => `
    <div class="env-row" data-secret-id="${escapeHtml(secret.id)}">
      <div class="env-key" title="${escapeHtml(secret.key_name)}">
        ${escapeHtml(secret.key_name)}
        ${(keyUsage.get(String(secret.key_name || '').trim().toLowerCase())?.size || 0) > 1
          ? `<span class="env-repeat">${escapeHtml(keyUsage.get(String(secret.key_name || '').trim().toLowerCase()).size)} projects</span>`
          : ''}
      </div>
      <input class="env-origin" data-env-source value="${escapeHtml(secret.source || '')}" aria-label="Origin for ${escapeHtml(secret.key_name)}" />
      <div class="env-value-wrap">
        <input class="env-value" data-env-value type="password" value="${escapeHtml(secret.secret_value || '')}" aria-label="Value for ${escapeHtml(secret.key_name)}" />
        <button class="ghost env-mini" data-env-reveal>Reveal</button>
        <button class="ghost env-mini" data-env-copy>Copy</button>
        <button class="ghost env-mini danger" data-env-delete>Delete</button>
        <button class="primary env-mini" data-env-save>Save</button>
      </div>
    </div>
  `).join('') : '<div class="empty-state">No env values seeded for this project.</div>';

  els.envProjectList.innerHTML = `
    <section class="env-project-group">
      <div class="env-project-head">
        <strong>${escapeHtml(selected.name || selected.id)}</strong>
        <span>${escapeHtml(secrets.length)} values</span>
      </div>
      <div class="env-column-head">
        <span>Value name</span>
        <span>Origin</span>
        <span>Value</span>
      </div>
      <div class="env-rows">${rows}</div>
    </section>
  `;
}

async function loadEnvSecrets() {
  els.envProjectList.innerHTML = '<div class="empty-state">Loading environment vault...</div>';
  try {
    const data = await api('/.netlify/functions/mx_env_secrets');
    envProjects = data.projects || [];
    renderEnvSecrets();
  } catch (err) {
    els.envProjectList.innerHTML = `<div class="empty-state" style="color:var(--red)">Failed to load: ${escapeHtml(err.message)}</div>`;
  }
}

async function saveEnvSecret(row) {
  const id = row.dataset.secretId;
  const source = row.querySelector('[data-env-source]')?.value || '';
  const secretValue = row.querySelector('[data-env-value]')?.value || '';
  const btn = row.querySelector('[data-env-save]');
  if (!id || !btn) return;

  const oldText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Saving';
  try {
    await api('/.netlify/functions/mx_env_secrets', {
      method: 'POST',
      body: JSON.stringify({
        action: 'update',
        id,
        source,
        secret_value: secretValue,
      }),
    });
    btn.textContent = 'Saved';
    setTimeout(() => (btn.textContent = oldText), 900);
  } catch (err) {
    alert(`Could not save env value: ${err.message}`);
    btn.textContent = oldText;
  } finally {
    btn.disabled = false;
  }
}

async function addEnvSecret() {
  const projectId = els.envProjectFilter.value;
  const keyName = els.envNewKey.value.trim();
  const source = els.envNewSource.value.trim() || 'manual';
  const secretValue = els.envNewValue.value;
  if (!projectId || !keyName) {
    alert('Pick a project and enter an env name.');
    return;
  }
  els.envAddBtn.disabled = true;
  els.envAddBtn.textContent = 'Adding';
  try {
    await api('/.netlify/functions/mx_env_secrets', {
      method: 'POST',
      body: JSON.stringify({
        action: 'create',
        project_id: projectId,
        key_name: keyName,
        source,
        secret_value: secretValue,
      }),
    });
    els.envNewKey.value = '';
    els.envNewSource.value = '';
    els.envNewValue.value = '';
    await loadEnvSecrets();
  } catch (err) {
    alert(`Could not add env value: ${err.message}`);
  } finally {
    els.envAddBtn.disabled = false;
    els.envAddBtn.textContent = 'Add env';
  }
}

async function deleteEnvSecret(row) {
  const id = row.dataset.secretId;
  const key = row.querySelector('.env-key')?.childNodes?.[0]?.textContent?.trim() || 'this env';
  if (!id || !confirm(`Delete ${key} from this project?`)) return;
  try {
    await api('/.netlify/functions/mx_env_secrets', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', id }),
    });
    await loadEnvSecrets();
  } catch (err) {
    alert(`Could not delete env value: ${err.message}`);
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

async function doAction(action, projectId, code, extendAmt, extendUnit, extra = {}) {
  const body = { action, project_id: projectId, code, ...extra };
  if (action === 'extend') {
    const amt = Number(extendAmt) || 1;
    if (extendUnit === 'days')   body.days   = amt;
    if (extendUnit === 'months') body.months = amt;
    if (extendUnit === 'years')  body.years  = amt;
  }
  await api('/.netlify/functions/mx_license_action', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  await loadLicenses();
}

// ── Bubble popover ──────────────────────────────────────────────────────────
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

      <button class="bubble-btn" data-bact="copy" data-code="${escapeHtml(item.code)}">
        <span class="bubble-icon"><i class="ti ti-copy" aria-hidden="true"></i></span>Copy code
      </button>

      <div class="bubble-extend-row">
        <input id="bubbleExtendAmt" type="number" min="1" max="999" value="1"
          style="width:56px;padding:6px 8px;font-size:13px;border-radius:7px;" />
        <select id="bubbleExtendUnit"
          style="flex:1;padding:6px 8px;font-size:13px;border-radius:7px;">
          <option value="days">days</option>
          <option value="months" selected>months</option>
          <option value="years">years</option>
        </select>
        <button class="bubble-btn bubble-extend-btn"
          data-bact="extend"
          data-project="${escapeHtml(item.project_id)}"
          data-code="${escapeHtml(item.code)}">
          <span class="bubble-icon"><i class="ti ti-plus" aria-hidden="true"></i></span>Extend
        </button>
      </div>

      <button class="bubble-btn bubble-btn-warn" data-bact="toggle"
        data-project="${escapeHtml(item.project_id)}"
        data-code="${escapeHtml(item.code)}">
        <span class="bubble-icon"><i class="ti ti-player-${item.status === 'paused' ? 'play' : 'pause'}" aria-hidden="true"></i></span>
        ${item.status === 'paused' ? 'Resume' : 'Pause'}
      </button>

      <label class="bubble-field">
        Email
        <input id="bubbleEditEmail" value="${escapeHtml(item.email || '')}" />
      </label>

      <label class="bubble-field">
        Expires
        <input id="bubbleEditExpires" type="datetime-local" value="${escapeHtml(toDateTimeLocal(item.expires_at))}" />
      </label>

      <label class="bubble-field">
        Status
        <select id="bubbleEditStatus">
          <option value="active" ${item.status !== 'paused' ? 'selected' : ''}>Active</option>
          <option value="paused" ${item.status === 'paused' ? 'selected' : ''}>Paused</option>
        </select>
      </label>

      <button class="bubble-btn" data-bact="edit"
        data-project="${escapeHtml(item.project_id)}"
        data-code="${escapeHtml(item.code)}">
        <span class="bubble-icon"><i class="ti ti-device-floppy" aria-hidden="true"></i></span>Save changes
      </button>

      <button class="bubble-btn bubble-btn-danger" data-bact="revoke"
        data-project="${escapeHtml(item.project_id)}"
        data-code="${escapeHtml(item.code)}">
        <span class="bubble-icon"><i class="ti ti-trash" aria-hidden="true"></i></span>Revoke license
      </button>

    </div>
  `;
  document.body.appendChild(bubble);
  activeBubble = bubble;
  activeBubble.dataset.forCode = item.code;

  const rect = triggerBtn.getBoundingClientRect();
  const bw = 240;
  let left = rect.left + rect.width / 2 - bw / 2 + window.scrollX;
  let top = rect.bottom + window.scrollY + 8;
  if (left + bw > window.innerWidth - 12) left = window.innerWidth - bw - 12;
  if (left < 12) left = 12;
  if (rect.bottom + 240 > window.innerHeight) top = rect.top + window.scrollY - 240 - 4;
  bubble.style.cssText = `left:${left}px;top:${top}px;width:${bw}px`;

  bubble.addEventListener('click', async (e) => {
    if (e.target.closest('[data-bubble-close]')) { closeBubble(); return; }
    const btn = e.target.closest('[data-bact]');
    if (!btn) return;
    const { bact, project, code } = btn.dataset;

    if (bact === 'copy') {
      await copyText(code);
      btn.innerHTML = '<span class="bubble-icon"><i class="ti ti-check" aria-hidden="true"></i></span>Copied!';
      btn.classList.add('bubble-btn-success');
      setTimeout(closeBubble, 700);
      return;
    }

    if (bact === 'revoke') {
      const confirmed = confirm(`Revoke license ${code}? This cannot be undone.`);
      if (!confirmed) return;
    }

    const amt  = bubble.querySelector('#bubbleExtendAmt')?.value;
    const unit = bubble.querySelector('#bubbleExtendUnit')?.value;
    const editEmail = bubble.querySelector('#bubbleEditEmail')?.value;
    const editExpires = bubble.querySelector('#bubbleEditExpires')?.value;
    const editStatus = bubble.querySelector('#bubbleEditStatus')?.value;

    btn.innerHTML = '<span class="bubble-icon">…</span>Working';
    btn.disabled = true;
    try {
      if (bact === 'edit') {
        await doAction(bact, project, code, amt, unit, {
          email: editEmail,
          expires_at: editExpires,
          status: editStatus,
        });
      } else {
        await doAction(bact, project, code, amt, unit);
      }
    } catch (err) { console.error(err); }
    closeBubble();
  });
}

function openLicenseModal(item) {
  closeBubble();
  const modal = document.createElement('div');
  modal.className = 'license-modal-backdrop';
  modal.dataset.forCode = item.code;
  modal.innerHTML = `
    <div class="license-modal" role="dialog" aria-modal="true" aria-labelledby="licenseModalTitle">
      <div class="license-modal-head">
        <div>
          <div class="eyebrow">License editor</div>
          <h2 id="licenseModalTitle">${escapeHtml(item.project_name || item.project_id)}</h2>
        </div>
        <button class="modal-close-btn" data-bubble-close aria-label="Close"><i class="ti ti-x" aria-hidden="true"></i></button>
      </div>
      <div class="license-code-panel">
        <div>
          <span>Code</span>
          <code>${escapeHtml(item.code)}</code>
        </div>
        <button class="ghost" data-bact="copy" data-code="${escapeHtml(item.code)}"><i class="ti ti-copy" aria-hidden="true"></i>Copy</button>
      </div>
      <div class="license-edit-grid">
        <label>
          Owner email
          <input id="bubbleEditEmail" value="${escapeHtml(item.email || '')}" placeholder="customer@email.com" autocomplete="off" />
        </label>
        <label>
          Status
          <select id="bubbleEditStatus">
            <option value="active" ${item.status === 'active' ? 'selected' : ''}>Active</option>
            <option value="paused" ${item.status === 'paused' ? 'selected' : ''}>Paused</option>
            <option value="revoked" ${item.status === 'revoked' ? 'selected' : ''}>Revoked</option>
          </select>
        </label>
        <label>
          Expires
          <input id="bubbleEditExpires" type="datetime-local" value="${escapeHtml(toDateTimeLocal(item.expires_at))}" />
        </label>
        <label>
          Quick extend
          <div class="modal-combo-row">
            <input id="bubbleExtendAmt" type="number" min="1" max="999" value="1" />
            <select id="bubbleExtendUnit">
              <option value="days">Days</option>
              <option value="months" selected>Months</option>
              <option value="years">Years</option>
            </select>
          </div>
        </label>
      </div>
      <div class="license-modal-actions">
        <button class="primary" data-bact="edit" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">
          <i class="ti ti-device-floppy" aria-hidden="true"></i>Save edits
        </button>
        <button class="ghost" data-bact="extend" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">
          <i class="ti ti-calendar-plus" aria-hidden="true"></i>Apply extension
        </button>
        <button class="ghost" data-bact="toggle" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">
          <i class="ti ti-player-${item.status === 'paused' ? 'play' : 'pause'}" aria-hidden="true"></i>${item.status === 'paused' ? 'Resume' : 'Pause'}
        </button>
        <button class="ghost danger-mini" data-bact="revoke" data-project="${escapeHtml(item.project_id)}" data-code="${escapeHtml(item.code)}">
          <i class="ti ti-trash" aria-hidden="true"></i>Revoke
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  activeBubble = modal;

  modal.addEventListener('click', async (e) => {
    if (e.target === modal || e.target.closest('[data-bubble-close]')) { closeBubble(); return; }
    const btn = e.target.closest('[data-bact]');
    if (!btn) return;
    const { bact, project, code } = btn.dataset;

    if (bact === 'copy') {
      await copyText(code);
      btn.innerHTML = '<i class="ti ti-check" aria-hidden="true"></i>Copied';
      setTimeout(() => { btn.innerHTML = '<i class="ti ti-copy" aria-hidden="true"></i>Copy'; }, 900);
      return;
    }

    if (bact === 'revoke' && !confirm(`Revoke license ${code}? This cannot be undone.`)) return;

    const amt = modal.querySelector('#bubbleExtendAmt')?.value;
    const unit = modal.querySelector('#bubbleExtendUnit')?.value;
    const oldHtml = btn.innerHTML;
    btn.innerHTML = '<i class="ti ti-loader-2" aria-hidden="true"></i>Working';
    btn.disabled = true;
    try {
      if (bact === 'edit') {
        await doAction(bact, project, code, amt, unit, {
          email: modal.querySelector('#bubbleEditEmail')?.value,
          expires_at: modal.querySelector('#bubbleEditExpires')?.value,
          status: modal.querySelector('#bubbleEditStatus')?.value,
        });
      } else {
        await doAction(bact, project, code, amt, unit);
      }
      closeBubble();
    } catch (err) {
      console.error(err);
      alert(`License action failed: ${err.message || err}`);
      btn.innerHTML = oldHtml;
      btn.disabled = false;
    }
  });
}

function wire() {
  els.nav.forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));

  [els.search, els.statusFilter, els.sortFilter].forEach((node) =>
    node.addEventListener('input', renderRows)
  );

  els.projectFilter.addEventListener('change', () => {
    resetLicenseFilters();
    loadLicenses();
  });

  els.refreshBtn.addEventListener('click', loadLicenses);

  els.exportBtn.addEventListener('click', async () => {
    await copyText(JSON.stringify(licenses, null, 2));
    els.exportBtn.textContent = 'Copied';
    setTimeout(() => (els.exportBtn.textContent = 'Copy JSON'), 900);
  });

  els.regenBtn.addEventListener('click', () => { els.createCode.value = randomMaurairCode(); });

  els.createBtn.addEventListener('click', async () => {
    const projectId = els.projectFilter.value;
    if (projectId === 'all') return alert('Select a project first.');
    const email = String(els.createEmail.value || '').trim();
    if (email && !email.includes('@')) return alert('Enter a valid email or leave it blank.');
    const data = await api('/.netlify/functions/mx_licenses', {
      method: 'POST',
      body: JSON.stringify({
        project_id: projectId,
        code: els.createCode.value,
        email: email || undefined,
        days: Number(els.createDays.value || 30),
        source: 'manual',
        plan_label: els.createPlanLabel.value || 'Admin issued',
        notes: els.createNotes.value || undefined,
      }),
    });
    await copyText(data.item.code);
    els.createCode.value = randomMaurairCode();
    els.createEmail.value = '';
    els.createPlanLabel.value = 'Admin issued';
    els.createNotes.value = '';
    await loadLicenses();
  });

  els.rows.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-act-trigger]');
    if (!trigger) return;
    const { project, code } = trigger.dataset;
    if (activeBubble && activeBubble.dataset.forCode === code) { closeBubble(); return; }
    const item = licenses.find((l) => l.code === code && l.project_id === project);
    if (item) openLicenseModal(item);
  });

  document.addEventListener('click', (e) => {
    if (!activeBubble) return;
    if (!activeBubble.contains(e.target) && !e.target.closest('[data-act-trigger]')) closeBubble();
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBubble();
  });

  els.diagBtn.addEventListener('click', loadDiagnostics);
  els.dbProjectFilter.addEventListener('change', () => {
    els.dbTableFilter.innerHTML = '';
    loadDiagnostics();
  });
  els.dbTableFilter.addEventListener('change', loadDiagnostics);
  els.loadPaymentsBtn.addEventListener('click', loadSmsDashboard);
  els.saveSmsRuleBtn.addEventListener('click', saveSmsRule);
  els.processPaymentsBtn.addEventListener('click', processSmsPayments);
  els.smsReviewRows.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-sms]');
    if (btn) deleteSmsReceipt(btn.dataset.deleteSms);
  });
  els.supportRefreshBtn?.addEventListener('click', loadSupportTickets);
  els.supportTicketRows.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-support-ticket]');
    if (btn) loadSupportThread(btn.dataset.supportTicket);
  });
  els.supportSendBtn.addEventListener('click', sendSupportReply);
  els.supportCloseBtn.addEventListener('click', closeSupportTicket);
  els.supportReply.addEventListener('input', pingAdminTyping);
  els.envRefreshBtn.addEventListener('click', loadEnvSecrets);
  els.envProjectFilter.addEventListener('change', renderEnvSecrets);
  els.envAddBtn.addEventListener('click', addEnvSecret);
  els.envProjectList.addEventListener('click', async (e) => {
    const row = e.target.closest('.env-row');
    if (!row) return;

    const valueInput = row.querySelector('[data-env-value]');
    if (e.target.closest('[data-env-reveal]')) {
      const btn = e.target.closest('[data-env-reveal]');
      const visible = valueInput.type === 'text';
      valueInput.type = visible ? 'password' : 'text';
      btn.textContent = visible ? 'Reveal' : 'Hide';
      return;
    }

    if (e.target.closest('[data-env-copy]')) {
      const btn = e.target.closest('[data-env-copy]');
      await copyText(valueInput.value || '');
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = 'Copy'), 900);
      return;
    }

    if (e.target.closest('[data-env-delete]')) {
      await deleteEnvSecret(row);
      return;
    }

    if (e.target.closest('[data-env-save]')) {
      await saveEnvSecret(row);
    }
  });
}

async function checkAuth() {
  const params = new URLSearchParams(location.search);
  const error = params.get('error');
  if (error) els.gateError.textContent = `Access error: ${error}`;

  try {
    const data = await api('/.netlify/functions/mx_auth_me');
    els.sessionStatus.textContent = data.user?.email || 'Admin';
    els.gate.hidden = true;
    els.app.hidden = false;
    startSupportRealtime();
  } catch (err) {
    console.error('Auth check failed:', err);
    if (err.data?.debug) {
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

  renderRows();
}

resetLicenseFilters();
window.addEventListener('pageshow', () => {
  resetLicenseFilters();
  renderRows();
});
window.addEventListener('DOMContentLoaded', () => {
  resetLicenseFilters();
  requestAnimationFrame(resetLicenseFilters);
});
setTimeout(resetLicenseFilters, 0);
setTimeout(resetLicenseFilters, 250);
els.search.addEventListener('focus', () => {
  if (els.search.value && !els.search.dataset.userTyped) els.search.value = '';
});
els.search.addEventListener('input', () => {
  els.search.dataset.userTyped = '1';
});
els.createCode.value = randomMaurairCode();
wire();
checkAuth();
