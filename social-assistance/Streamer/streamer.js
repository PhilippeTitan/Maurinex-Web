// Streamer Portal - 3-Stage Booking Flow Logic

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Streamer Cockpit 3-Stage Flow Initialized.');
  window.markComponentLoaded('StreamerInit');
  await loadAllChannels();
  await loadMyMissions(); // Ensure badges update immediately

  // Deep Link Check
  const urlParams = new URLSearchParams(window.location.search);
  const missionId = urlParams.get('missionId');
  if (missionId) {
      setTimeout(() => openMissionDetail(missionId), 200);
  }

  if (window.innerWidth <= 768 && window.switchMobileNav) {
      window.switchMobileNav('marketplace');
  }

  window.addEventListener('resize', () => {
      if (Array.isArray(allChannelsData) && allChannelsData.length) {
          renderAllChannels(allChannelsData);
      }
  });

  window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
});

let allChannelsData = [];
let currentSelectedChannel = null;
const currentMissionRequest = {
    channelId: null,
    title: '',
    category: 'gaming',
    description: '',
    counterOffer: 0,
    selectedSlots: [],
    duration: 'Single Session',
    supportProtocol: 'MANUAL',
    status: 'PENDING',
    proposedCustomSlots: []
};

window.confirmGuestIdentity = () => {
    window.showNeuralDialog && window.showNeuralDialog(
        "Guest Bridge Disabled",
        "Please log in to continue this contract conversation.",
        "alert",
        () => { window.location.href = '/login/'; }
    );
};

window.showUserDossier = async (username) => {
    const safeUser = String(username || '').trim();
    if (!safeUser) return;
    try {
        const res = await fetch(`/.netlify/functions/get-user-intel?username=${encodeURIComponent(safeUser)}`);
        const data = await res.json();
        if (!res.ok || !data.success || !data.intel) {
            throw new Error((data && (data.message || data.details)) || 'Unable to load user intel.');
        }
        const intel = data.intel;
        const joined = intel.joined ? new Date(intel.joined).toLocaleDateString() : 'N/A';
        const text = [
            `@${intel.username}`,
            `Role: ${intel.role || 'N/A'}`,
            `Reach: ${formatCount(Number(intel.reach || 0))}`,
            `Bookings: ${intel.bookings ?? 0}`,
            `Hours: ${intel.hours ?? 0}`,
            `Joined: ${joined}`
        ].join('\n');
        if (window.showNeuralDialog) {
            window.showNeuralDialog('User Dossier', text, 'alert');
        } else {
            alert(text);
        }
    } catch (err) {
        console.error(err);
        if (window.showNeuralDialog) window.showNeuralDialog('User Dossier', 'Unable to load user intel right now.', 'alert');
    }
};

function isContractMission(m) {
    const cat = String((m && m.category) || '').toUpperCase();
    return cat !== 'ONBOARDING' && cat !== 'DIRECT_INBOX';
}

function updateSelectionSummary() {
    const count = (currentMissionRequest.selectedSlots || []).length;
    const rate = Number(currentMissionRequest.basePrice || 0);
    const total = Math.max(0, Math.round(rate * count));
    const slotCountEl = document.getElementById('summarySlotCount');
    const totalEl = document.getElementById('summaryTotalCost');
    const proceedBtn = document.getElementById('step1ProceedBtn');
    if (slotCountEl) slotCountEl.textContent = String(count);
    if (totalEl) totalEl.textContent = `$${total}`;
    if (proceedBtn) proceedBtn.disabled = count === 0;
}

async function loadAllChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) {
        window.markComponentLoaded('ChannelsLoaded');
        window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
    }
    try {
        const res = await fetch('/.netlify/functions/get-all-channels');
        const data = await res.json();
        if (data.success) {
            allChannelsData = data.channels;
            renderAllChannels(data.channels);
            loadMyHosts();
        }
        window.markComponentLoaded('ChannelsLoaded');
        window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
    } catch (err) {
        console.error('Fetch error:', err);
        window.markComponentLoaded('ChannelsLoaded');
        window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
    }
}

function renderAllChannels(channels) {
    const grid = document.getElementById('allChannelsGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const isMobileCards = window.matchMedia('(max-width: 1024px)').matches;

    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = isMobileCards ? 'channel-video-card channel-mobile-card' : 'channel-video-card';
        const accountPFP = chan.owner.avatarUrl;
        let platformPFP = null;
        if (chan.platforms && chan.platforms.length > 0) {
            const p = chan.platforms[0];
            if (p.thumbnail && !p.thumbnail.includes('favicon')) platformPFP = p.thumbnail;
        }
        const finalPFP = platformPFP || accountPFP;
        const hosterAvatar = finalPFP
            ? `<img src="${finalPFP}" alt="${chan.name}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`
            : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#ffd700; color:#000; font-weight:900;">${chan.name.charAt(0).toUpperCase()}</div>`;
        card.onclick = () => openChannelInfo(chan, hosterAvatar);
        const platformIcons = (chan.platforms || []).map(p => {
            const url = typeof p === 'string' ? p : p.url;
            try {
                return `<img src="https://www.google.com/s2/favicons?domain=${new URL(url.startsWith('http') ? url : 'https://' + url).hostname}&sz=64" alt="Social">`;
            } catch (e) {
                return '';
            }
        }).join('');
        const totalReach = (chan.platforms || []).reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount, 10) : 0), 0);

        if (isMobileCards) {
            card.innerHTML = `
                <div class="mobile-card-body compact-no-banner">
                    <div class="mobile-card-head">
                        <div class="hoster-avatar">${hosterAvatar}</div>
                        <div class="card-text">
                            <div class="card-title">${chan.name}</div>
                            <div class="card-meta">@${chan.owner.username}</div>
                        </div>
                    </div>
                    <div class="mobile-card-foot compact-stats">
                        <span class="mobile-card-reach">Base Reach: ${formatCount(totalReach)}</span>
                        <span class="mobile-card-price">Base Price: $${Math.round(chan.price)}<span>/hr</span></span>
                    </div>
                    <div class="platform-icons-mini">${platformIcons}</div>
                </div>`;
        } else {
            card.innerHTML = `
                <div class="thumbnail-area">${finalPFP ? `<img src="${finalPFP}" class="thumbnail-profile" alt="Channel PFP">` : '<div class="thumbnail-placeholder">📡</div>'}</div>
                <div class="card-info-row">
                    <div class="hoster-avatar">${hosterAvatar}</div>
                    <div class="card-text">
                        <div class="card-title">${chan.name}</div>
                        <div class="card-meta">@${chan.owner.username} • ${formatCount(totalReach)} reach<br>$${Math.round(chan.price)} per hour</div>
                        <div class="platform-icons-mini">${platformIcons}</div>
                    </div>
                </div>`;
        }
        grid.appendChild(card);
    });
}

window.toggleCategoryDropdown = () => {
    const dropdown = document.getElementById('categoryDropdown');
    dropdown.classList.toggle('active');
};

window.selectCategory = (category) => {
    const trigger = document.getElementById('categoryTrigger');
    const span = trigger.querySelector('span');
    span.textContent = category;
    
    // Update active state in dropdown
    document.querySelectorAll('.cat-option').forEach(btn => {
        btn.classList.toggle('active', btn.textContent === category);
    });

    document.getElementById('categoryDropdown').classList.remove('active');
    console.log('Filtering by:', category);
    // Add real filtering logic here if needed
};

async function loadMyHosts() {
    const sidebarList = document.getElementById('sidebarHostsList');
    if (!sidebarList) return;

    const uniqueHosts = [];
    const hostMap = new Map();

    myMissionsData.filter(m => isContractMission(m) && m.status === 'APPROVED').forEach(m => {
        if (!hostMap.has(m.hoster)) {
            hostMap.set(m.hoster, true);
            uniqueHosts.push({ username: m.hoster });
        }
    });

    if (uniqueHosts.length === 0) {
        sidebarList.innerHTML = '<div class="sidebar-list-empty">No active deals</div>';
        return;
    }

    sidebarList.innerHTML = '';
    uniqueHosts.slice(0, 8).forEach(host => {
        const item = document.createElement('div');
        item.className = 'sidebar-host-item';
        item.onclick = () => window.showUserDossier(host.username);

        const initial = host.username.charAt(0).toUpperCase();
        item.innerHTML = `
            <div class="sidebar-host-avatar">${initial}</div>
            <div class="sidebar-host-name">${host.username}</div>
        `;
        sidebarList.appendChild(item);
    });
}

function updateMissionBadges() {
    const pendingCount = myMissionsData.filter(m => isContractMission(m) && (m.status === 'PENDING' || m.status === 'PROPOSAL')).length;
    const badge = document.getElementById('missionBadge');
    if (badge) {
        if (pendingCount > 0) {
            badge.textContent = pendingCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

window.switchStreamerView = (viewId) => {
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('contractsView').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.add('hidden');
    
    // Mobile Nav Flipping
    if (window.innerWidth <= 768 && window.switchMobileNav) {
        if (viewId === 'home') window.switchMobileNav('marketplace');
        else window.switchMobileNav('social');
    }

    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-contracts').classList.remove('active');
    document.getElementById('nav-missions').classList.remove('active');
    if (viewId === 'home') {
        document.getElementById('homeView').classList.remove('hidden');
        document.getElementById('nav-home').classList.add('active');
    } else if (viewId === 'contracts') {
        document.getElementById('contractsView').classList.remove('hidden');
        document.getElementById('nav-contracts').classList.add('active');
        renderActiveContracts();
    } else if (viewId === 'missions') {
        document.getElementById('missionsView').classList.remove('hidden');
        document.getElementById('nav-missions').classList.add('active');
        loadMyMissions();
    }
};

function renderActiveContracts() {
    const grid = document.getElementById('contractsSchedulerGrid');
    const bar = document.getElementById('activeHostsBar');
    if (!grid || !bar) return;
    const approvedMissions = myMissionsData.filter(m => isContractMission(m) && m.status === 'APPROVED');
    if (approvedMissions.length === 0) {
        bar.innerHTML = '<div style="font-size:0.75rem; color:#444;">No active technical links.</div>';
    } else {
        const uniqueHosts = [...new Set(approvedMissions.map(m => m.hoster))];
        bar.innerHTML = uniqueHosts.map(h => `<div class="streamer-pfp-mini" style="width:40px; height:40px; border-radius:50%; background:#000; border:2px solid var(--studio-accent); display:flex; align-items:center; justify-content:center; font-weight:900; font-size:0.8rem; cursor:pointer;" onclick="window.showUserDossier('${h}')">${h.charAt(0).toUpperCase()}</div>`).join('');
    }
    grid.innerHTML = '';
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    days.forEach(day => {
        const col = document.createElement('div');
        col.className = 'calendar-day-column';
        const dayMissions = approvedMissions.filter(m => (m.slots || []).some(s => s.day === day));
        if (dayMissions.length === 0) {
            col.innerHTML = '<div class="none-label" style="padding:1rem; color:#444; font-size:0.6rem; text-align:center;">No Slots</div>';
        } else {
            const slots = [];
            dayMissions.forEach(m => (m.slots || []).filter(s => s.day === day).forEach(s => slots.push({ ...s, missionId: m.id, hoster: m.hoster })));
            slots.sort((a,b) => a.start.localeCompare(b.start)).forEach(s => {
                const slot = document.createElement('div');
                slot.className = `time-slot-box rented`;
                slot.style.cursor = 'pointer';
                const initial = (s.hoster || 'H').charAt(0).toUpperCase();
                slot.innerHTML = `<div class="mini-occupancy-avatar" style="width:24px; height:24px; font-size:0.6rem; margin-bottom:4px;" onclick="window.showUserDossier('${s.hoster}')">${initial}</div><span class="slot-time" style="display:block; font-weight:800;">${s.start} - ${s.end}</span><span class="slot-renter" style="display:block; font-size:0.5rem; color:var(--studio-accent); margin-top:2px;" onclick="openMissionDetail('${s.missionId}')">@${s.hoster}</span>`;
                col.appendChild(slot);
            });
        }
        grid.appendChild(col);
    });
}

let myMissionsData = [];
let currentActiveMission = null;

async function loadMyMissions(silent = false) {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (!auth || !auth.token) return;
    try {
        const res = await fetch('/.netlify/functions/get-my-missions', { headers: { 'Authorization': `Bearer ${auth.token}` } });
        const data = await res.json();
        if (data.success) {
            myMissionsData = (data.missions || []).filter(isContractMission);
            if (!document.getElementById('missionsView').classList.contains('hidden')) renderMyMissionsGrid();
            if (!document.getElementById('contractsView').classList.contains('hidden')) renderActiveContracts();
            updateMissionBadges(); loadMyHosts();
            if (currentActiveMission && !document.getElementById('missionDetailView').classList.contains('hidden')) renderMessages();
        }
    } catch (err) { if (!silent) console.error(err); }
}
window.loadMyMissions = loadMyMissions;

function renderMyMissionsGrid() {
    const grid = document.getElementById('myMissionsGrid');
    if (!grid) return;
    grid.innerHTML = myMissionsData.length === 0 ? '<div style="grid-column: 1/-1; padding: 4rem; text-align: center; color: var(--studio-text-dim); background: rgba(255,255,255,0.01); border: 1px dashed var(--studio-border); border-radius: 12px;">No active missions found.</div>' : '';
    myMissionsData.forEach(m => {
        const card = document.createElement('div');
        card.className = 'mission-request-card';
        card.onclick = () => openMissionDetail(m.id);
        card.innerHTML = `<div class="mission-info"><div style="font-weight:800; color:#fff; font-size:1.1rem;">${m.title}</div><div style="font-size:0.8rem; color:var(--studio-text-dim);">Contract with @${m.hoster}</div></div><div class="mission-meta" style="text-align:right;"><div style="font-weight:900; color:var(--studio-accent);">$${Math.round(m.price)}</div><div style="font-size:0.6rem; color:var(--studio-text-dim); margin-top:0.5rem;">STATUS: ${m.status}</div></div>`;
        grid.appendChild(card);
    });
}

async function openMissionDetail(id) {
    const m = myMissionsData.find(item => item.id === id);
    if (!m) return;
    currentActiveMission = m;
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('contractsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.remove('hidden');
    document.getElementById('intelHostName').textContent = m.hoster;
    document.getElementById('intelHostName').style.cursor = 'pointer';
    document.getElementById('intelHostName').onclick = () => window.showUserDossier(m.hoster);
    document.getElementById('intelFinalPrice').textContent = `$${Math.round(m.price)}`;
    document.getElementById('intelStatus').textContent = m.status;
    document.getElementById('intelMissionTitle').textContent = m.title;
    renderNegotiationActions(m);
    renderMessages();
}

function renderNegotiationActions(m) {
    const actionContainer = document.querySelector('.negotiation-actions');
    if (!actionContainer || !m) return;
    actionContainer.innerHTML = '';
    const status = String(m.status || '').toUpperCase();

    if (status === 'PENDING' || status === 'PROPOSAL') {
        actionContainer.innerHTML = `
            <button class="action-btn-mini gold" onclick="streamerCounterOffer()">COUNTER OFFER</button>
            <button class="action-btn-mini" onclick="streamerRenegotiateTimes()">RENEGOTIATE TIMES</button>
            <button class="action-btn-mini danger" onclick="streamerCancelRequest()">CANCEL REQUEST</button>
        `;
        return;
    }

    if (status === 'CORE_POLICY_CONFLICT') {
        actionContainer.innerHTML = `
            <div style="color:var(--studio-accent); font-size:0.62rem; font-weight:800; text-transform:uppercase; text-align:center;">
                Legacy core conflict detected. Save your setup preference if needed.
            </div>
            <button class="action-btn-mini gold" onclick="streamerSetCoreMode('MANAGED')">I WANT MANAGED</button>
            <button class="action-btn-mini" onclick="streamerSetCoreMode('MANUAL')">I WANT MANUAL</button>
            <button class="action-btn-mini" onclick="window.location.href='/social-assistance/Manager/?role=streamer&missionId=${encodeURIComponent(m.id)}'">REVIEW CORE SCOPE</button>
        `;
        return;
    }

    if (status === 'APPROVED') {
        actionContainer.innerHTML = `
            <button class="action-btn-mini" onclick="window.location.href='/social-assistance/Manager/?role=streamer&missionId=${encodeURIComponent(m.id)}'">OPEN CORE SETUP</button>
            <button class="action-btn-mini gold" onclick="streamerSetRtmp()">SET RTMP</button>
            <button class="action-btn-mini" onclick="streamerMarkSetupDone()">MARK STREAMER READY</button>
            <button class="action-btn-mini" onclick="streamerMarkCoreSessionDone()">MARK CORE SESSION DONE</button>
            <button class="action-btn-mini danger" onclick="streamerRequestTermination()">REQUEST TERMINATION</button>
        `;
        return;
    }

    if (status === 'TERMINATION_PENDING') {
        actionContainer.innerHTML = `
            <div style="color:var(--studio-accent); font-size:0.62rem; font-weight:800; text-transform:uppercase; text-align:center;">
                Termination requested
            </div>
            <button class="action-btn-mini danger" onclick="streamerConfirmTermination()">CONFIRM TERMINATION</button>
        `;
        return;
    }
}

async function renderMessages() {
    const container = document.getElementById('bridgeMessages');
    if (!container) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${currentActiveMission.id}`, { headers: { 'Authorization': `Bearer ${auth.token}` } });
        const data = await res.json();
        if (data.success) {
            container.innerHTML = '<div class="system-msg">Uplink established.</div>';
            data.messages.forEach(msg => {
                const div = document.createElement('div');
                div.className = `msg-bubble ${msg.isMe ? 'sent' : 'received'} ${msg.type}`;
                div.textContent = msg.content;
                if(!msg.isMe) {
                    div.style.cursor = 'pointer';
                    div.onclick = () => window.showUserDossier(currentActiveMission.hoster);
                }
                container.appendChild(div);
            });
            container.scrollTop = container.scrollHeight;
        }
    } catch (err) { console.error(err); }
}

window.sendMessage = async () => {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text || !currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (!auth || !auth.token) return window.location.href = '/login/';
    try {
        await fetch('/.netlify/functions/send-message', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, content: text, type: 'text' })
        });
        input.value = ''; renderMessages();
    } catch (err) { console.error(err); }
};

window.streamerCounterOffer = async () => {
    if (!currentActiveMission) return;
    const price = prompt("Enter your counter-offer ($):", Math.round(currentActiveMission.price || 0));
    if (!price || isNaN(price)) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/propose-contract-change', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, newPrice: parseInt(price, 10) })
        });
        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (err) { console.error(err); }
};

window.streamerRenegotiateTimes = async () => {
    if (!currentActiveMission) return;
    const slotInput = prompt("Enter new slots as: Tue 19:00-20:00, Thu 19:00-20:00");
    if (!slotInput) return;
    const parsed = slotInput.split(',').map(s => s.trim()).map((chunk) => {
        const m = chunk.match(/^([A-Za-z]{3})\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/);
        if (!m) return null;
        return { day: m[1], start: m[2], end: m[3] };
    }).filter(Boolean);
    if (!parsed.length) return;
    const toMinutes = (hhmm) => {
        const [h, m] = String(hhmm || '0:0').split(':').map(Number);
        return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
    };
    const spanMinutes = (s) => Math.max(0, toMinutes(s.end) - toMinutes(s.start));
    const oldSlots = Array.isArray(currentActiveMission.slots) ? currentActiveMission.slots : [];
    const oldTotal = oldSlots.reduce((acc, s) => acc + spanMinutes(s), 0);
    const newTotal = parsed.reduce((acc, s) => acc + spanMinutes(s), 0);

    let payload = {
        missionId: currentActiveMission.id,
        proposedSlots: parsed,
        note: 'Streamer requested time/day renegotiation'
    };
    if (newTotal !== oldTotal) {
        const hint = newTotal > oldTotal
            ? `New runtime is longer (${newTotal}m vs ${oldTotal}m). Enter updated price ($).`
            : `New runtime is shorter (${newTotal}m vs ${oldTotal}m). Enter updated price ($).`;
        const priceInput = prompt(hint, Math.round(currentActiveMission.price || 0));
        if (!priceInput || isNaN(priceInput)) {
            return window.showNeuralDialog && window.showNeuralDialog(
                "Price Required",
                "When runtime changes, include an updated price.",
                "alert"
            );
        }
        payload.newPrice = parseInt(priceInput, 10);
        payload.note = `Streamer requested time/day renegotiation with runtime change (${oldTotal}m → ${newTotal}m)`;
    }
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/propose-contract-change', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (err) { console.error(err); }
};

window.streamerCancelRequest = async () => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/cancel-mission', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id })
        });
        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (err) { console.error(err); }
};

window.streamerSetCoreMode = async (mode) => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/set-core-mode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, mode })
        });
        const data = await res.json();
        if (data.success) {
            const msg = data.aligned
                ? 'Core preference saved. Both parties currently selected the same mode.'
                : 'Core preference saved. Parties may choose different setup modes.';
            window.showNeuralDialog("Core Preference Updated", msg, "alert", () => window.location.reload());
        }
    } catch (err) { console.error(err); }
};

window.streamerRequestTermination = async () => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/request-termination', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id })
        });
        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (err) { console.error(err); }
};

window.streamerSetRtmp = async () => {
    if (!currentActiveMission) return;
    const rtmpUrl = prompt('Enter RTMP URL (example: rtmp://live.example.com/app)');
    if (!rtmpUrl) return;
    const rtmpKey = prompt('Enter RTMP Stream Key');
    if (!rtmpKey) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/set-mission-rtmp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, rtmpUrl, rtmpKey })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("RTMP Saved", "Execution RTMP credentials were saved.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

window.streamerMarkSetupDone = async () => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/update-execution-checklist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, streamerSetupDone: true })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("Checklist Updated", "Streamer setup marked as done.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

window.streamerMarkCoreSessionDone = async () => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/update-execution-checklist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id, coreSessionDone: true })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("Checklist Updated", "Core session marked as done.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

window.streamerConfirmTermination = async () => {
    if (!currentActiveMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/confirm-termination', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentActiveMission.id })
        });
        const data = await res.json();
        if (data.success) window.location.reload();
    } catch (err) { console.error(err); }
};

window.openChannelInfo = (chan, avatarHtml) => {
  currentSelectedChannel = chan;
  currentMissionRequest.channelId = chan.id;
  currentMissionRequest.basePrice = chan.price || 0;
  currentMissionRequest.selectedSlots = [];
  document.getElementById('modalName').textContent = chan.name;
  document.getElementById('modalIcon').innerHTML = avatarHtml;
  document.getElementById('modalPrice').textContent = `$${Math.round(chan.price)}`;
  document.getElementById('modalOwner').textContent = `@${chan.owner.username}`;
  const metricsList = document.getElementById('modalChannelMetricsList');
  if (metricsList) {
      const platforms = Array.isArray(chan.platforms) ? chan.platforms : [];
      if (!platforms.length) {
          metricsList.innerHTML = '<div class="channel-metric-empty">No linked channels</div>';
      } else {
          metricsList.innerHTML = platforms.map((p) => {
              const rawUrl = typeof p === 'string' ? p : (p.url || '');
              let host = '';
              try {
                  host = new URL(rawUrl.startsWith('http') ? rawUrl : ('https://' + rawUrl)).hostname;
              } catch (e) {}
              const icon = host
                  ? `https://www.google.com/s2/favicons?domain=${host}&sz=64`
                  : '/assets/img/Maurinex_Logo_optimized.png';
              const count = formatCount(Number((typeof p === 'object' && p.subCount) ? p.subCount : 0));
              return `
                  <div class="channel-metric-item">
                      <img src="${icon}" alt="${host || 'channel'}">
                      <span>${count}</span>
                  </div>
              `;
          }).join('');
      }
  }
  generateScheduler('staticSchedulerGrid', false, chan.slots);
  const actionBtn = document.querySelector('#hostDetailModal .primary-gold-btn');
  const existingMission = myMissionsData.find(m => String(m.channelId) === String(chan.id) && m.status === 'APPROVED');
  if (existingMission) {
      actionBtn.textContent = 'EXTEND ACTIVE UPLINK';
      actionBtn.style.background = 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)';
  } else {
      actionBtn.textContent = 'INITIALIZE UPLINK REQUEST';
      actionBtn.style.background = '';
  }
  document.getElementById('hostDetailModal').classList.add('active');
};

function formatCount(num) {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

window.startRequestFlow = () => {
    if (!currentSelectedChannel) return;
    document.getElementById('hostDetailModal').classList.remove('active');
    const target = document.getElementById('requestTargetName');
    if (target) target.textContent = currentSelectedChannel.name || 'Selected Host';
    generateScheduler('interactiveSchedulerGrid', true, currentSelectedChannel.slots);
    updateSelectionSummary();
    document.getElementById('requestStep1Modal').classList.add('active');
};

window.goToStep2 = () => {
    if (!currentMissionRequest.selectedSlots.length) return;
    closeModal('requestStep1Modal');
    document.getElementById('requestStep2Modal').classList.add('active');
};

window.backToStep1 = () => {
    closeModal('requestStep2Modal');
    document.getElementById('requestStep1Modal').classList.add('active');
};

window.goToStep3 = () => {
    currentMissionRequest.title = (document.getElementById('missionTitle')?.value || '').trim();
    currentMissionRequest.category = document.getElementById('missionCategory')?.value || 'gaming';
    currentMissionRequest.description = (document.getElementById('missionDesc')?.value || '').trim();
    currentMissionRequest.duration = document.getElementById('missionDuration')?.value || 'Single Session';
    currentMissionRequest.supportProtocol = document.getElementById('supportProtocol')?.value || 'MANUAL';
    if (!currentMissionRequest.title || !currentMissionRequest.description) return;

    const slotCount = currentMissionRequest.selectedSlots.length;
    const baseRate = Number(currentMissionRequest.basePrice || 0);
    const total = Math.max(0, Math.round(baseRate * slotCount));
    const standard = document.getElementById('standardPriceDisplay');
    const counter = document.getElementById('counterOfferInput');
    const finalCount = document.getElementById('finalSlotCount');
    if (standard) standard.textContent = `$${total}`;
    if (counter) counter.value = total;
    if (finalCount) finalCount.textContent = String(slotCount);

    closeModal('requestStep2Modal');
    document.getElementById('requestStep3Modal').classList.add('active');
};

window.backToStep2 = () => {
    closeModal('requestStep3Modal');
    document.getElementById('requestStep2Modal').classList.add('active');
};

window.submitMissionRequest = async () => {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if (!auth || !auth.token) return window.location.href = '/login/';
  if (!currentMissionRequest.channelId) {
      if (window.showNeuralDialog) window.showNeuralDialog('Missing Channel', 'No target channel selected. Restart the request flow.', 'alert');
      return;
  }
  if (!currentMissionRequest.title || !currentMissionRequest.description) {
      if (window.showNeuralDialog) window.showNeuralDialog('Missing Details', 'Mission title and description are required.', 'alert');
      return;
  }
  if (!Array.isArray(currentMissionRequest.selectedSlots) || currentMissionRequest.selectedSlots.length === 0) {
      if (window.showNeuralDialog) window.showNeuralDialog('Missing Slots', 'Select at least one available slot before dispatch.', 'alert');
      return;
  }
  const offerInput = document.getElementById('counterOfferInput');
  const submitBtn = document.querySelector('#requestStep3Modal .primary-gold-btn');
  const offer = Number(offerInput && offerInput.value ? offerInput.value : 0);
  currentMissionRequest.counterOffer = offer > 0 ? Math.round(offer) : Math.round((currentMissionRequest.basePrice || 0) * (currentMissionRequest.selectedSlots || []).length);
  currentMissionRequest.status = 'PENDING';
  if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'DISPATCHING...';
  }
  try {
      const res = await fetch('/.netlify/functions/create-mission', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
          body: JSON.stringify(currentMissionRequest)
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error((data && data.message) || 'Failed to create mission');
      if (window.showNeuralDialog) {
          window.showNeuralDialog('Mission Dispatched', 'Your contract request has been sent.', 'alert', () => location.reload());
      } else {
          location.reload();
      }
  } catch (err) {
      console.error(err);
      if (window.showNeuralDialog) window.showNeuralDialog('Dispatch Failed', err.message || 'Unable to dispatch mission.', 'alert');
  } finally {
      if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'AUTHORIZE DISPATCH & SIGN';
      }
  }
};

function generateScheduler(containerId, isInteractive, existingSlots = null) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = '';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  days.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    const daySlots = existingSlots ? existingSlots.filter(s => s.day === day) : [];
    if (daySlots.length === 0) {
        const none = document.createElement('div');
        none.className = 'none-label';
        none.textContent = 'None';
        col.appendChild(none);
    } else {
        daySlots.forEach(s => {
            const slot = document.createElement('div');
            slot.className = `time-slot-box ${s.status}`;
            slot.innerHTML = `<span class="slot-time">${s.start} - ${s.end}</span><span class="slot-status">${s.status}</span>`;
            if (isInteractive && s.status === 'available') {
                slot.onclick = () => {
                    const slotId = `${day}-${s.start}-${s.end}`;
                    const idx = currentMissionRequest.selectedSlots.findIndex(item => item.id === slotId);
                    if (idx === -1) { slot.classList.add('selected'); currentMissionRequest.selectedSlots.push({ id: slotId, day, start: s.start, end: s.end }); }
                    else { slot.classList.remove('selected'); currentMissionRequest.selectedSlots.splice(idx, 1); }
                    updateSelectionSummary();
                };
            }
            col.appendChild(slot);
        });
    }
    grid.appendChild(col);
  });
}


