// Streamer Portal - 3-Stage Booking Flow Logic

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Streamer Cockpit 3-Stage Flow Initialized.');
  window.markComponentLoaded('StreamerInit');
  await loadAllChannels();
  await loadMyMissions(); // Ensure badges update immediately

  // Deep Link Check
  const urlParams = new URLSearchParams(window.location.search);
  const missionId = urlParams.get('missionId');
  const isGuest = urlParams.get('guest');

  if (isGuest && missionId) {
      // Pause initialization and ask for identity
      document.getElementById('guestIdentityModal').classList.add('active');
  } else if (missionId) {
      setTimeout(() => openMissionDetail(missionId), 200);
  }

  window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
});

window.confirmGuestIdentity = () => {
    const name = document.getElementById('guestNameInput').value.trim();
    const avatar = document.getElementById('guestAvatarInput').value.trim();
    if (!name) return alert("Identity required.");

    localStorage.setItem('maurinex_guest_identity', JSON.stringify({ name, avatar }));
    document.getElementById('guestIdentityModal').classList.remove('active');
    
    const urlParams = new URLSearchParams(window.location.search);
    const missionId = urlParams.get('missionId');
    if (missionId) openMissionDetail(missionId);
};

let allChannelsData = [];

async function loadAllChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) {
        // If no auth, we still consider channels loaded (empty state) and hide loader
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
        window.markComponentLoaded('ChannelsLoaded'); // Still mark as loaded, but with error
        window.markPageReady(['StreamerInit', 'ChannelsLoaded']);
    }
}

function renderAllChannels(channels) {
    const grid = document.getElementById('allChannelsGrid');
    if (!grid) return;
    
    console.log(`[Streamer] Rendering ${channels.length} channels.`);

    if (!channels || channels.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; padding: 4rem; text-align: center; color: var(--studio-text-dim); background: rgba(255,255,255,0.01); border: 1px dashed var(--studio-border); border-radius: 12px;">
                No active airtime listings found. Check back later or use the search to find specific hosts.
            </div>`;
        return;
    }

    grid.innerHTML = '';
    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = 'channel-video-card';
        
        // 1. Determine the Channel's Primary Identity (Smart PFP)
        const accountPFP = chan.owner.avatarUrl;
        let platformPFP = null;
        if (chan.platforms && chan.platforms.length > 0) {
            const p = chan.platforms[0];
            if (p.thumbnail && !p.thumbnail.includes('favicon')) {
                platformPFP = p.thumbnail;
            }
        }

        const finalPFP = platformPFP || accountPFP;

        const hosterAvatar = finalPFP ? 
            `<img src="${finalPFP}" alt="${chan.name}" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">` : 
            `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#ffd700; color:#000; font-weight:900;">${chan.name.charAt(0).toUpperCase()}</div>`;

        card.onclick = () => openChannelInfo(chan, hosterAvatar);
        
        const platformIcons = chan.platforms.map(p => {
            const url = typeof p === 'string' ? p : p.url;
            try {
                const domain = new URL(url.startsWith('http') ? url : 'https://'+url).hostname;
                return `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" alt="Social">`;
            } catch(e) { return ''; }
        }).join('');

        // Calculate total reach
        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount) : 0), 0);
        const reachText = totalReach > 0 ? formatCount(totalReach) : '0';

        card.innerHTML = `
            <div class="thumbnail-area">
                ${finalPFP ? `<img src="${finalPFP}" class="thumbnail-profile" alt="Channel PFP">` : '<div class="thumbnail-placeholder">📡</div>'}
            </div>
            <div class="card-info-row">
                <div class="hoster-avatar">
                    ${hosterAvatar}
                </div>
                <div class="card-text">
                    <div class="card-title">${chan.name}</div>
                    <div class="card-meta">
                        @${chan.owner.username} • ${reachText} reach<br>
                        $${Math.round(chan.price)} per ${chan.duration}${chan.unit}
                    </div>
                    <div class="platform-icons-mini">
                        ${platformIcons}
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Search & Filter State
let currentSearchQuery = "";
let currentActiveTag = "All";

window.handleSearch = (query) => {
    currentSearchQuery = query.toLowerCase();
    applyFilters();
};

// Global click handler for the search hex-button
document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.querySelector('.hex-search-btn');
    const searchInput = document.getElementById('nodeSearch');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            window.handleSearch(searchInput.value);
        });
    }
});

function applyFilters() {
    let filtered = allChannelsData;

    // 1. Text Search (Primary: Name & Owner Username)
    if (currentSearchQuery) {
        filtered = filtered.filter(chan => 
            chan.name.toLowerCase().includes(currentSearchQuery) ||
            chan.owner.username.toLowerCase().includes(currentSearchQuery)
        );
    }

    // 2. Chip / Tag Filtering
    if (currentActiveTag !== "All") {
        if (currentActiveTag === "High Reach") {
            filtered = filtered.filter(chan => {
                const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount) : 0), 0);
                return totalReach > 5000; // Threshold for "High Reach"
            });
        } else if (currentActiveTag === "Available Now") {
            // Placeholder: currently checks if they have ANY slots. 
            // Real implementation would check current time vs slot windows.
            filtered = filtered.filter(chan => chan.slots && chan.slots.length > 0);
        } else {
            // General Category Match
            filtered = filtered.filter(chan => 
                (chan.tags || []).some(t => t.toLowerCase() === currentActiveTag.toLowerCase())
            );
        }
    }

    renderAllChannels(filtered);
}

// Initialize Chips
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.filter-chips .chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.filter-chips .chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentActiveTag = chip.textContent;
            applyFilters();
        });
    });
});

window.switchStreamerView = (viewId) => {
    // 1. Reset Views
    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('contractsView').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.add('hidden');

    // 2. Reset Nav
    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-contracts').classList.remove('active');
    document.getElementById('nav-missions').classList.remove('active');

    // 3. Activate Target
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

    const approvedMissions = myMissionsData.filter(m => m.status === 'APPROVED');

    // 1. Render Host Bar (Summary)
    if (approvedMissions.length === 0) {
        bar.innerHTML = '<div style="font-size:0.75rem; color:#444;">No active technical links.</div>';
    } else {
        const uniqueHosts = [...new Set(approvedMissions.map(m => m.hoster))];
        bar.innerHTML = uniqueHosts.map(h => `
            <div class="streamer-pfp-mini" title="@${h}" style="width:40px; height:40px; border-radius:50%; background:#000; border:2px solid var(--studio-accent); display:flex; align-items:center; justify-content:center; font-weight:900; font-size:0.8rem; cursor:pointer;" onclick="handleSearch('@${h}')">
                ${h.charAt(0).toUpperCase()}
            </div>
        `).join('');
    }

    // 2. Render Matrix (Vertical Column Structure)
    grid.innerHTML = '';
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    days.forEach(day => {
        const col = document.createElement('div');
        col.className = 'calendar-day-column';
        
        // Find all slots the streamer has rented for this day
        const daySlots = [];
        approvedMissions.forEach(m => {
            (m.slots || []).filter(s => s.day === day).forEach(s => {
                daySlots.push({ ...s, missionId: m.id, hoster: m.hoster });
            });
        });

        if (daySlots.length === 0) {
            const none = document.createElement('div');
            none.className = 'none-label';
            none.style.cssText = 'padding: 1rem; color: #444; font-size: 0.6rem; text-align: center;';
            none.textContent = 'None';
            col.appendChild(none);
        } else {
            daySlots.sort((a,b) => a.start.localeCompare(b.start)).forEach(s => {
                const slot = document.createElement('div');
                slot.className = `time-slot-box rented`;
                slot.style.cursor = 'pointer';
                slot.onclick = () => openMissionDetail(s.missionId);

                slot.innerHTML = `
                    <span class="slot-time" style="display:block; font-weight:800;">${s.start} - ${s.end}</span>
                    <span class="slot-status" style="font-size:0.6rem; text-transform:uppercase;">rented</span>
                    <span class="slot-renter" style="display:block; font-size:0.5rem; color:var(--studio-accent); margin-top:2px;">@${s.hoster}</span>
                `;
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
        const res = await fetch('/.netlify/functions/get-my-missions', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();
        if (data.success) {
            myMissionsData = data.missions;
            
            // UI Refresh logic for active sub-views
            if (!document.getElementById('missionsView').classList.contains('hidden')) {
                renderMyMissionsGrid();
            }
            if (!document.getElementById('contractsView').classList.contains('hidden')) {
                renderActiveContracts();
            }

            updateMissionBadges();
            loadMyHosts();

            // Refresh open mission
            if (currentActiveMission && !document.getElementById('missionDetailView').classList.contains('hidden')) {
                renderMessages();
            }
        }
    } catch (err) {
        if (!silent) console.error('Failed to load missions:', err);
    }
}
window.loadMyMissions = loadMyMissions;

function updateMissionBadges() {
    const pendingCount = myMissionsData.filter(m => m.status === 'PENDING').length;
    
    const headerBadge = document.getElementById('headerMissionBadge');
    const sideBadge = document.getElementById('missionBadge');

    [headerBadge, sideBadge].forEach(badge => {
        if (badge) {
            if (pendingCount > 0) {
                badge.textContent = pendingCount;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }
    });
}

function renderMyMissionsGrid() {
    const grid = document.getElementById('myMissionsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (myMissionsData.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; padding: 4rem; text-align: center; color: var(--studio-text-dim); background: rgba(255,255,255,0.01); border: 1px dashed var(--studio-border); border-radius: 12px;">No active missions found.</div>';
        return;
    }

    myMissionsData.forEach(m => {
        const card = document.createElement('div');
        card.className = 'mission-request-card';
        card.onclick = () => openMissionDetail(m.id);
        card.innerHTML = `
            <div class="mission-info">
                <div style="font-weight:800; color:#fff; font-size:1.1rem;">${m.title}</div>
                <div style="font-size:0.8rem; color:var(--studio-text-dim);">Contract with @${m.hoster}</div>
            </div>
            <div class="mission-meta" style="text-align:right;">
                <div style="font-weight:900; color:var(--studio-accent);">$${Math.round(m.price)}</div>
                <div style="font-size:0.6rem; color:var(--studio-text-dim); margin-top:0.5rem;">STATUS: ${m.status}</div>
            </div>
        `;
        grid.appendChild(card);
    });
}

async function openMissionDetail(id) {
    const m = myMissionsData.find(item => item.id === id);
    if (!m) return;
    currentActiveMission = m;

    document.getElementById('homeView').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.remove('hidden');

    // Update Nav State
    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-missions').classList.add('active');

    // Populate Intel
    document.getElementById('intelHostName').textContent = m.hoster;
    document.getElementById('intelHostHandle').textContent = `@${m.hoster}`;
    document.getElementById('intelFinalPrice').textContent = `$${Math.round(m.price)}`;
    document.getElementById('intelStatus').textContent = m.status;
    document.getElementById('intelMissionTitle').textContent = m.title;

    // Compact Stats Grid
    const statsGrid = document.querySelector('#missionDetailView .intel-stats');
    if (statsGrid) {
        const slotsText = m.slots && m.slots.length > 0 
            ? m.slots.map(s => `${s.day} ${s.start}-${s.end}`).join(', ')
            : 'None';
        
        statsGrid.innerHTML = `
            <div class="intel-stat-item">
                <span class="label">Contract Price</span>
                <span class="value text-gold">$${Math.round(m.price)}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Status</span>
                <span class="value">${m.status}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Horizon</span>
                <span class="value" style="font-size:0.75rem; color:var(--studio-accent);">${m.duration || '1 Week'}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Protocol</span>
                <span class="value" style="font-size:0.65rem; color:#fff;">${m.supportProtocol === 'MANAGED' ? 'Neural Assist' : 'Manual'}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Windows</span>
                <span class="value" style="font-size:0.6rem; color:#fff; white-space:normal; line-height:1.2;">${slotsText}</span>
            </div>
        `;
    }

    const intelDesc = document.getElementById('intelMissionDesc');
    if (intelDesc) {
        const protocolAlert = m.supportProtocol === 'MANAGED' 
            ? `<div style="background:rgba(255,215,0,0.1); border:1px solid var(--studio-accent); padding:0.75rem; border-radius:8px; margin-bottom:1rem; font-size:0.65rem; color:#fff;">
                <strong style="color:var(--studio-accent);">NEURAL ASSIST ENABLED:</strong> Manager oversee requested.
               </div>` : '';
        intelDesc.innerHTML = protocolAlert + `<p style="font-size:0.75rem; color:var(--studio-text-dim); line-height:1.4;">${m.description}</p>`;
    }

    // Update Action Buttons based on status
    const actionContainer = document.querySelector('.negotiation-actions');
    if (actionContainer) {
        actionContainer.innerHTML = '';
        if (m.status === 'PENDING') {
            actionContainer.innerHTML = `
                <div style="color:var(--studio-text-dim); font-size:0.55rem; font-weight:800; text-align:center; margin-bottom:0.25rem; text-transform:uppercase;">Awaiting Hoster</div>
                <button class="action-btn-mini danger" onclick="rejectMission()">CANCEL REQUEST</button>
            `;
        } else if (m.status === 'APPROVED') {
            actionContainer.innerHTML = `
                <button class="action-btn-mini danger" onclick="requestTermination()">REQUEST TERMINATION</button>
            `;
        } else if (m.status === 'TERMINATION_PENDING') {
            actionContainer.innerHTML = `
                <div style="color:var(--studio-accent); font-size:0.6rem; font-weight:800; margin-bottom:0.25rem; text-align:center; text-transform:uppercase;">TERMINATION REQUESTED</div>
                <button class="action-btn-mini danger" onclick="confirmTermination()">CONFIRM TERMINATION</button>
            `;
        }
    }

    renderMessages();
}

window.requestTermination = () => {
    window.showNeuralDialog(
        "Initiate Termination Protocol",
        "This will request a mutual handshake to end the contract. Slots will remain locked until the Hoster confirms.",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/request-termination', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentActiveMission.id })
                });
                const data = await res.json();
                if (data.success) {
                    window.showNeuralDialog("Protocol Initiated", "Awaiting handshake from Hoster.", "alert", () => window.location.reload());
                }
            } catch (err) { console.error(err); }
        }
    );
};

window.confirmTermination = () => {
    window.showNeuralDialog(
        "Confirm Termination Handshake",
        "Authorize termination and release all associated airtime slots?",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/confirm-termination', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentActiveMission.id })
                });
                const data = await res.json();
                if (data.success) {
                    window.showNeuralDialog("Uplink Closed", "Mission archived. Slots released.", "alert", () => window.location.reload());
                }
            } catch (err) { console.error(err); }
        }
    );
};

window.rejectMission = () => {
    // For Streamer, "Reject" means cancelling their own request
    window.showNeuralDialog(
        "Cancel Mission Request",
        "Are you sure you want to withdraw this uplink request?",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/update-mission-status', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentActiveMission.id, status: 'REJECTED' })
                });
                const data = await res.json();
                if (data.success) {
                    window.switchStreamerView('missions');
                }
            } catch (err) { console.error(err); }
        }
    );
};

async function renderMessages() {
    const container = document.getElementById('bridgeMessages');
    if (!container) return;
    
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (!auth || !auth.token) return;

    try {
        const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${currentActiveMission.id}`, {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();
        if (data.success) {
            container.innerHTML = '<div class="system-msg">Uplink established. Awaiting Hoster handshake.</div>';
            data.messages.forEach(msg => {
                const div = document.createElement('div');
                const isGuest = msg.type === 'guest';
                div.className = `msg-bubble ${msg.isMe ? 'sent' : 'received'} ${msg.type}`;
                
                if (isGuest) {
                    const guestData = msg.metadata || { name: 'Challenger' };
                    div.innerHTML = `
                        <div style="font-size:0.5rem; color:var(--studio-accent); font-weight:900; margin-bottom:4px; text-transform:uppercase;">CHALLENGER: ${guestData.name}</div>
                        ${msg.content}
                    `;
                } else {
                    div.textContent = msg.content;
                }
                container.appendChild(div);
            });
            container.scrollTop = container.scrollHeight;
        }
    } catch (err) {
        console.error('Failed to fetch messages:', err);
    }
}

window.sendMessage = async () => {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text || !currentActiveMission) return;

    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const guest = JSON.parse(localStorage.getItem('maurinex_guest_identity'));
    
    if (!auth?.token && !guest) return;

    try {
        const payload = {
            missionId: currentActiveMission.id,
            content: text,
            type: guest ? 'guest' : 'text',
            metadata: guest || null
        };

        const res = await fetch('/.netlify/functions/send-message', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': auth ? `Bearer ${auth.token}` : 'Guest'
            },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
            input.value = '';
            renderMessages();
        }
    } catch (err) {
        console.error('Failed to send message:', err);
    }
};

window.toggleMessagesDropdown = (e) => {
    if (e) e.stopPropagation();
    const dd = document.getElementById('messagesDropdown');
    if (!dd) return;
    
    const isActive = dd.classList.contains('active');
    
    // Close others
    document.querySelectorAll('.messages-dropdown').forEach(d => d.classList.remove('active'));
    
    if (!isActive) {
        dd.classList.add('active');
        renderHeaderMissions();
    }
};

function renderHeaderMissions() {
    const list = document.getElementById('headerMissionsList');
    if (!list) return;
    
    const missions = myMissionsData; // Using the mock/loaded data
    
    if (missions.length === 0) {
        list.innerHTML = '<div style="padding: 2rem; text-align: center; color: #555; font-size: 0.75rem;">No active missions</div>';
        return;
    }

    list.innerHTML = '';
    missions.slice(0, 5).forEach(m => {
        const item = document.createElement('div');
        item.className = 'dropdown-item';
        item.onclick = () => {
            openMissionDetail(m.id);
            toggleMessagesDropdown();
        };
        
        item.innerHTML = `
            <div class="item-avatar">${m.hoster.charAt(0).toUpperCase()}</div>
            <div class="item-info">
                <div class="item-title">${m.title}</div>
                <div class="item-meta">With @${m.hoster} • ${m.status}</div>
            </div>
        `;
        list.appendChild(item);
    });
}

// Close on outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('#messagesSelector')) {
        const dd = document.getElementById('messagesDropdown');
        if (dd) dd.classList.remove('active');
    }
});

async function loadMyHosts() {
    const sidebarList = document.getElementById('sidebarHostsList');
    if (!sidebarList) return;

    // Only show hosts where we have an ACTIVE deal (APPROVED)
    const uniqueHosts = [];
    const hostMap = new Map();

    myMissionsData.filter(m => m.status === 'APPROVED').forEach(m => {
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
        item.onclick = () => {
            const searchInput = document.getElementById('nodeSearch');
            if (searchInput) {
                searchInput.value = `@${host.username}`;
                handleSearch(`@${host.username}`);
            }
        };

        const initial = host.username.charAt(0).toUpperCase();
        item.innerHTML = `
            <div class="sidebar-host-avatar">${initial}</div>
            <div class="sidebar-host-name">${host.username}</div>
        `;
        sidebarList.appendChild(item);
    });
}

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
};

// Mission State (Draft)
let currentMissionRequest = {
    channelId: null,
    basePrice: 0,
    selectedSlots: [],
    title: "",
    category: "",
    description: "",
    counterOffer: 0
};

// --- STAGE 0: STATIC DISCOVERY ---
window.openChannelInfo = (chan, avatarHtml) => {
  currentMissionRequest.channelId = chan.id;
  currentMissionRequest.basePrice = chan.price || 0;
  currentMissionRequest.selectedSlots = []; // Reset for new selection

  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{}');
  const isMyChannel = chan.owner && auth.user && (chan.owner.username === auth.user.username);

  document.getElementById('modalName').textContent = chan.name;
  document.getElementById('modalIcon').innerHTML = avatarHtml;
  document.getElementById('modalPrice').textContent = `$${Math.round(chan.price)}`;
  document.getElementById('modalOwner').textContent = `@${chan.owner.username}`;
  
  const priceUnitEl = document.querySelector('.price-unit');
  if (priceUnitEl) {
      priceUnitEl.textContent = `per ${chan.duration}${chan.unit}`;
  }
  
  // Render Detailed Platform Stats
  const platContainer = document.getElementById('modalPlatforms');
  platContainer.innerHTML = '';
  
  chan.platforms.forEach(p => {
    const url = typeof p === 'string' ? p : p.url;
    const verified = typeof p === 'object' ? p.verified : false;
    const platformType = (typeof p === 'object' ? p.platform : 'link') || 'link';
    const subCount = typeof p === 'object' ? p.subCount : 0;
    
    // Determine label (Subs vs Followers)
    const countLabel = platformType === 'youtube' ? 'Subscribers' : 'Followers';
    const formattedCount = subCount > 0 ? formatCount(subCount) : 'Hidden';

    const row = document.createElement('a');
    row.className = `platform-stat-row ${platformType}`;
    row.href = url;
    row.target = "_blank";
    
    // Get Icon
    let iconSrc = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
    
    row.innerHTML = `
        <div class="plat-icon-wrapper">
            <img src="${iconSrc}" alt="${platformType}">
        </div>
        <div class="plat-info">
            <span class="plat-name">${platformType.charAt(0).toUpperCase() + platformType.slice(1)}</span>
            <span class="plat-count">${formattedCount} ${countLabel}</span>
        </div>
        ${verified ? '<div class="plat-verified">✓</div>' : ''}
    `;
    platContainer.appendChild(row);
  });

  // Render Accepted Content List
  const list = document.getElementById('modalAcceptedList');
  list.innerHTML = '';
  (chan.tags || []).forEach(item => {
    const li = document.createElement('li');
    li.className = 'accepted-tag-item';
    li.textContent = item;
    list.appendChild(li);
  });

  generateScheduler('staticSchedulerGrid', false, chan.slots);
  
  const actionBtn = document.querySelector('#hostDetailModal .primary-gold-btn');
  const existingMission = myMissionsData.find(m => String(m.channelId) === String(chan.id) && m.status === 'APPROVED');

  // Add Custom Proposal Button if not enough slots
  let customPropBtn = document.getElementById('customPropBtn');
  if(!customPropBtn) {
      customPropBtn = document.createElement('button');
      customPropBtn.id = 'customPropBtn';
      customPropBtn.className = 'action-btn-mini';
      customPropBtn.style.cssText = 'width:100%; margin-top:0.5rem; border-color:#444; color:#888;';
      customPropBtn.textContent = 'PROPOSE CUSTOM UPLINK';
      actionBtn.parentElement.appendChild(customPropBtn);
  }
  customPropBtn.onclick = () => openCustomProposal(chan);

  if (isMyChannel) {
      actionBtn.textContent = 'EDIT MY NODE';
      actionBtn.onclick = () => window.location.href = `/social-assistance/Hoster/?edit=${chan.id}`;
  } else if (existingMission) {
      actionBtn.textContent = 'EXTEND ACTIVE UPLINK';
      actionBtn.style.background = 'linear-gradient(135deg, #2ecc71 0%, #27ae60 100%)'; // Green for extension
      actionBtn.onclick = () => startRequestFlow();
  } else {
      actionBtn.textContent = 'INITIALIZE UPLINK REQUEST';
      actionBtn.style.background = ''; // reset
      actionBtn.onclick = () => startRequestFlow();
  }

  document.getElementById('hostDetailModal').classList.add('active');
  document.body.style.overflow = 'hidden';
};

// Helper for counts (k/m)
function formatCount(num) {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

// --- STAGE 1: INTERACTIVE SELECTION ---
window.startRequestFlow = () => {
    const targetName = document.getElementById('modalName').textContent;
    document.getElementById('requestTargetName').textContent = targetName;
    
    // Close static info, open interactive step 1
    document.getElementById('hostDetailModal').classList.remove('active');
    document.getElementById('requestStep1Modal').classList.add('active');
    
    // Pre-select default protocol from auth
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{}');
    const protocolSelect = document.getElementById('supportProtocol');
    if (protocolSelect && auth.user && auth.user.protocol) {
        protocolSelect.value = auth.user.protocol;
    }

    // Reset Summary
    updateMissionSummary();

    const chan = allChannelsData.find(c => String(c.id) === String(currentMissionRequest.channelId));
    if (chan) {
        generateScheduler('interactiveSchedulerGrid', true, chan.slots);
    }
};

function updateMissionSummary() {
    const count = currentMissionRequest.selectedSlots.length;
    const total = count * currentMissionRequest.basePrice;
    
    document.getElementById('summarySlotCount').textContent = count;
    document.getElementById('summaryTotalCost').textContent = `$${Math.round(total)}`;
    
    const proceedBtn = document.getElementById('step1ProceedBtn');
    if (proceedBtn) {
        proceedBtn.disabled = count === 0;
    }
}

window.goToStep2 = () => {
    document.getElementById('requestStep1Modal').classList.remove('active');
    document.getElementById('requestStep2Modal').classList.add('active');
};

window.goToStep3 = () => {
    // Collect Step 2 Data
    currentMissionRequest.title = document.getElementById('missionTitle').value;
    currentMissionRequest.category = document.getElementById('missionCategory').value;
    currentMissionRequest.description = document.getElementById('missionDesc').value;
    currentMissionRequest.duration = document.getElementById('missionDuration').value;

    // Transition
    document.getElementById('requestStep2Modal').classList.remove('active');
    document.getElementById('requestStep3Modal').classList.add('active');

    // Populate Step 3
    const count = currentMissionRequest.selectedSlots.length;
    const total = count * currentMissionRequest.basePrice;
    
    document.getElementById('finalSlotCount').textContent = count;
    document.getElementById('standardPriceDisplay').textContent = `$${Math.round(total)}`;
    document.getElementById('counterOfferInput').value = Math.round(total); // Default to standard
};

// --- STAGE 2: CONFIGURATION ---
window.backToStep1 = () => {
    document.getElementById('requestStep2Modal').classList.remove('active');
    document.getElementById('requestStep1Modal').classList.add('active');
};

window.backToStep2 = () => {
    document.getElementById('requestStep3Modal').classList.remove('active');
    document.getElementById('requestStep2Modal').classList.add('active');
};

window.submitMissionRequest = async () => {
  currentMissionRequest.counterOffer = document.getElementById('counterOfferInput').value;
  currentMissionRequest.title = document.getElementById('missionTitle').value;
  currentMissionRequest.category = document.getElementById('missionCategory').value;
  currentMissionRequest.description = document.getElementById('missionDesc').value;
  currentMissionRequest.duration = document.getElementById('missionDuration').value;
  
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if (!auth || !auth.token) {
      alert('You must be logged in to dispatch a mission.');
      return;
  }

  const submitBtn = document.querySelector('#requestStep3Modal .primary-gold-btn');
  if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'DISPATCHING...';
  }

  try {
      const res = await fetch('/.netlify/functions/create-mission', {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${auth.token}`
          },
          body: JSON.stringify(currentMissionRequest)
      });

      const data = await res.json();
      if (data.success) {
          window.showNeuralDialog(
              "Mission Dispatched",
              "Uplink established with hoster. Awaiting approval for handshake.",
              "alert",
              () => {
                  window.closeModal('requestStep3Modal');
                  window.switchStreamerView('missions');
              }
          );
      } else {
          window.showNeuralDialog("Dispatch Failure", "Error: " + data.message);
          if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'INITIALIZE HANDSHAKE';
          }
      }
  } catch (err) {
      console.error('Dispatch error:', err);
      window.showNeuralDialog("Critical Error", "Neural uplink timed out during dispatch.");
      if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'INITIALIZE HANDSHAKE';
      }
  }
};

// Dynamic Socials
window.addSocialField = () => {
    const box = document.getElementById('socialsBox');
    if (!box) return;

    const row = document.createElement('div');
    row.className = 'social-input-row';
    
    const icons = ['🔗', '📱', '🐦', '📸', '🎮'];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];

    row.innerHTML = `
        <span class="social-icon">${randomIcon}</span>
        <input type="text" class="form-input" placeholder="Additional Social Link / Info">
        <button type="button" class="remove-social-btn" onclick="removeSocialField(this)">×</button>
    `;
    
    box.appendChild(row);
};

window.removeSocialField = (btn) => {
    const row = btn.parentElement;
    row.style.opacity = '0';
    row.style.transform = 'translateX(20px)';
    setTimeout(() => row.remove(), 300);
};

function openCustomProposal(chan) {
    currentMissionRequest.channelId = chan.id;
    document.getElementById('hostDetailModal').classList.remove('active');
    document.getElementById('customProposalModal').classList.add('active');
}

document.getElementById('customProposalForm').onsubmit = async (e) => {
    e.preventDefault();
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const day = document.getElementById('propDay').value;
    const start = document.getElementById('propStart').value;
    const end = document.getElementById('propEnd').value;
    const price = document.getElementById('propPrice').value;
    const desc = document.getElementById('propDesc').value;

    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'DISPATCHING...';

    try {
        const res = await fetch('/.netlify/functions/create-mission', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({
                channelId: currentMissionRequest.channelId,
                title: `Custom Window: ${day} ${start}`,
                description: desc,
                counterOffer: price,
                status: 'PROPOSAL', // Signal this is a proposal
                proposedCustomSlots: [{ day, start, end }]
            })
        });
        const data = await res.json();
        if (data.success) {
            window.showNeuralDialog("Proposal Sent", "Custom window request dispatched to Hoster.", "alert", () => {
                location.reload();
            });
        }
    } catch (err) { console.error(err); submitBtn.disabled = false; }
};

//Unified Scheduler Generator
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
            slot.innerHTML = `
                <span class="slot-time">${s.start} - ${s.end}</span>
                <span class="slot-status">${s.status}</span>
            `;
            
            if (isInteractive && s.status === 'available') {
                slot.onclick = () => {
                    const slotId = `${day}-${s.start}-${s.end}`;
                    const idx = currentMissionRequest.selectedSlots.findIndex(item => item.id === slotId);

                    if (idx === -1) {
                        // Select
                        slot.classList.add('selected');
                        currentMissionRequest.selectedSlots.push({ id: slotId, day, start: s.start, end: s.end });
                    } else {
                        // Deselect
                        slot.classList.remove('selected');
                        currentMissionRequest.selectedSlots.splice(idx, 1);
                    }
                    updateMissionSummary();
                };
            }
            col.appendChild(slot);
        });
    }

    grid.appendChild(col);
  });
}