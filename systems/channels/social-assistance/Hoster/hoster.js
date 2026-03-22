// Hoster Studio - Management Logic

document.addEventListener('DOMContentLoaded', async () => {
    window.markComponentLoaded('HosterInit');
    
    await loadOwnedChannels();
    await loadMissions();

    // Deep Link Check
    const urlParams = new URLSearchParams(window.location.search);
    const missionId = urlParams.get('missionId');
    if (missionId) {
        setTimeout(() => openMissionDetail(missionId), 200);
    }

    const editId = urlParams.get('edit');
    if (editId) {
        setTimeout(() => selectChannelForWork(editId), 300);
    }

    window.markPageReady(['HosterInit']);
});

let ownedChannelsData = [];
let currentSelectedChannel = null;
let connectedPlatforms = [];
let currentTags = [];

function isContractMission(m) {
    const cat = String((m && m.category) || '').toUpperCase();
    return cat !== 'ONBOARDING' && cat !== 'DIRECT_INBOX';
}

async function loadOwnedChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) {
        console.warn("No active session found. Redirecting...");
        window.markPageReady(['HosterInit']); // Hide loader even on redirect
        window.location.href = '/login/';
        return;
    }

    try {
        const res = await fetch('/.netlify/functions/get-my-channels', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();

        if (data.success) {
            ownedChannelsData = data.channels;
            renderMainChannelsGrid(data.channels);

            // Check for direct-edit deep link
            const urlParams = new URLSearchParams(window.location.search);
            const editId = urlParams.get('edit');
            if (editId) {
                selectChannelForWork(parseInt(editId));
            }
        }
        window.markComponentLoaded('ChannelsLoaded');
        window.markPageReady(['HosterInit', 'ChannelsLoaded']);
    } catch (err) {
        console.error('Fetch error:', err);
        window.markComponentLoaded('ChannelsLoaded'); // Still mark as loaded, but with error
        window.markPageReady(['HosterInit', 'ChannelsLoaded']);
    }
}

function renderMainChannelsGrid(channels) {
    const grid = document.getElementById('mainChannelsGrid');
    const headerBtn = document.getElementById('headerAddBtn');
    if (!grid) return;

    if (!channels || channels.length === 0) {
        if (headerBtn) headerBtn.classList.add('hidden');
        grid.innerHTML = `
            <div class="no-channels-msg">
                <p>No active channel schedules.</p>
                <button class="primary-gold-btn compact" onclick="createNewVirginChannel()">+ ADD NODE</button>
            </div>`;
        return;
    }

    if (headerBtn) headerBtn.classList.remove('hidden');
    grid.innerHTML = '';
    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = 'host-channel-card';
        card.onclick = () => selectChannelForWork(chan.id);
        
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        const userPfp = auth?.user?.avatarUrl;

        let iconHtml = chan.name.charAt(0).toUpperCase();
        if (chan.platforms && chan.platforms.length > 0) {
            const pfp = chan.platforms[0].thumbnail;
            const displayImg = (pfp && !pfp.includes('favicon')) ? pfp : userPfp;

            if (displayImg) {
                iconHtml = `<img src="${displayImg}" alt="PFP" style="width:100%; height:100%; object-fit:cover; border-radius:50%;">`;
            }
        }

        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount || 0), 0);
        const hasSchedule = chan.slots && chan.slots.length > 0;

        card.innerHTML = `
            <div class="host-card-main">
                <div class="host-card-icon">${iconHtml}</div>
                <div class="host-card-name">
                    ${chan.name}
                    <div class="listing-status ${hasSchedule ? 'live' : 'offline'}" style="font-size: 0.5rem; margin-top: 4px;">
                        ${hasSchedule ? '● MARKETPLACE ACTIVE' : '○ DRAFT / INACTIVE'}
                    </div>
                </div>
            </div>
            <div class="host-card-meta">
                <span>Reach: <span class="val">${formatCount(totalReach)}</span></span>
                <span>Rate: <span class="val">$${Math.round(chan.price || 0)}</span></span>
            </div>
        `;
        grid.appendChild(card);
    });
}

function selectChannelForWork(id, directData = null) {
    const chan = directData || ownedChannelsData.find(c => c.id === id);
    if (!chan) return;

    currentSelectedChannel = chan;
    connectedPlatforms = chan.platforms || [];

    document.getElementById('infrastructureView').classList.add('hidden');
    document.getElementById('nodeEditor').classList.remove('hidden');

    const editorTitle = document.querySelector('#nodeEditor h1');
    if (editorTitle) editorTitle.textContent = chan.name;

    const priceEl = document.getElementById('cfgPrice');
    if (priceEl) priceEl.value = Math.round(chan.price || 25);

    renderPlatformGrid();
    generateEditableScheduler(chan.slots);

    currentTags = chan.tags || [];
    renderTags();
}

function renderTags() {
    const container = document.getElementById('tagsContainer');
    if (!container) return;
    container.innerHTML = '';
    currentTags.forEach(tag => {
        const bubble = document.createElement('div');
        bubble.className = 'tag-bubble';
        bubble.innerHTML = `${tag} <span onclick="removeTag('${tag}')">×</span>`;
        container.appendChild(bubble);
    });
}

window.showTagInput = () => {
    document.getElementById('addTagBtn').style.display = 'none';
    const wrap = document.getElementById('tagInputWrap');
    wrap.classList.add('active');
    const input = document.getElementById('tagInput');
    input.focus();
};

window.hideTagInput = () => {
    setTimeout(() => {
        document.getElementById('tagInputWrap').classList.remove('active');
        document.getElementById('addTagBtn').style.display = 'flex';
        document.getElementById('tagInput').value = '';
    }, 150);
};

window.handleTagKey = (e) => {
    if (e.key === 'Enter') {
        const input = document.getElementById('tagInput');
        const val = input.value.trim();
        if (val) {
            if (!currentTags.includes(val)) {
                currentTags.push(val);
                renderTags();
            }
        }
        hideTagInput();
    }
    if (e.key === 'Escape') {
        hideTagInput();
    }
};

window.removeTag = (tag) => {
    currentTags = currentTags.filter(t => t !== tag);
    renderTags();
};

function showInfrastructureGrid() {
    document.getElementById('nodeEditor').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('contractsView').classList.add('hidden');
    document.getElementById('infrastructureView').classList.remove('hidden');
    
    document.getElementById('nav-infra').classList.add('active');
    document.getElementById('nav-missions').classList.remove('active');
    document.getElementById('nav-contracts').classList.remove('active');
    
    renderMainChannelsGrid(ownedChannelsData);
}

function showContractsView() {
    document.getElementById('nodeEditor').classList.add('hidden');
    document.getElementById('infrastructureView').classList.add('hidden');
    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.add('hidden');
    document.getElementById('contractsView').classList.remove('hidden');

    document.getElementById('nav-infra').classList.remove('active');
    document.getElementById('nav-missions').classList.remove('active');
    document.getElementById('nav-contracts').classList.add('active');

    renderActiveContracts();
}

function renderActiveContracts() {
    const grid = document.getElementById('contractsSchedulerGrid');
    const bar = document.getElementById('activeStreamersBar');
    if (!grid || !bar) return;

    const approvedMissions = activeMissions.filter(m => isContractMission(m) && m.status === 'APPROVED');

    if (approvedMissions.length === 0) {
        bar.innerHTML = '<div style="font-size:0.75rem; color:#444;">No active technical links.</div>';
    } else {
        const uniqueStreamers = [...new Set(approvedMissions.map(m => m.streamer))];
        bar.innerHTML = uniqueStreamers.map(s => `
            <div class="streamer-pfp-mini" title="@${s}" style="width:40px; height:40px; border-radius:50%; background:#000; border:2px solid var(--studio-accent); display:flex; align-items:center; justify-content:center; font-weight:900; font-size:0.8rem; cursor:pointer;" onclick="window.showUserDossier('${s}')">
                ${s.charAt(0).toUpperCase()}
            </div>
        `).join('');
    }

    grid.innerHTML = '';
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    const rentedMap = new Map();
    approvedMissions.forEach(m => {
        (m.slots || []).forEach(s => {
            const key = `${s.day}-${s.start}-${s.end}`;
            rentedMap.set(key, m);
        });
    });

    days.forEach(day => {
        const col = document.createElement('div');
        col.className = 'calendar-day-column';
        
        const daySlots = [];
        ownedChannelsData.forEach(chan => {
            (chan.slots || []).filter(s => s.day === day).forEach(s => {
                if (!daySlots.find(existing => existing.start === s.start && existing.end === s.end)) {
                    daySlots.push(s);
                }
            });
        });

        if (daySlots.length === 0) {
            const none = document.createElement('div');
            none.className = 'none-label';
            none.style.cssText = 'padding: 1rem; color: #444; font-size: 0.6rem; text-align: center;';
            none.textContent = 'No Slots';
            col.appendChild(none);
        } else {
            daySlots.sort((a,b) => a.start.localeCompare(b.start)).forEach(s => {
                const key = `${day}-${s.start}-${s.end}`;
                const mission = rentedMap.get(key);
                
                const slot = document.createElement('div');
                slot.className = `time-slot-box ${mission ? 'rented' : s.status}`;
                
                let renterInfo = '';
                if (mission) {
                    slot.style.cursor = 'pointer';
                    slot.onclick = () => openMissionDetail(mission.id);
                    renterInfo = `<span class="slot-renter" style="display:block; font-size:0.5rem; color:var(--studio-accent); margin-top:2px;">@${mission.streamer}</span>`;
                }

                slot.innerHTML = `
                    <span class="slot-time" style="display:block; font-weight:800;">${s.start} - ${s.end}</span>
                    <span class="slot-status" style="font-size:0.6rem; text-transform:uppercase;">${mission ? 'rented' : s.status}</span>
                    ${renterInfo}
                `;
                col.appendChild(slot);
            });
        }
        grid.appendChild(col);
    });
}

window.showMissionsView = () => {
    document.getElementById('nodeEditor').classList.add('hidden');
    document.getElementById('infrastructureView').classList.add('hidden');
    document.getElementById('contractsView').classList.add('hidden');
    document.getElementById('missionDetailView').classList.add('hidden');
    document.getElementById('missionsView').classList.remove('hidden');

    document.getElementById('nav-infra').classList.remove('active');
    document.getElementById('nav-contracts').classList.remove('active');
    document.getElementById('nav-missions').classList.add('active');

    loadMissions();
};

let activeMissions = [];
let currentMission = null;

async function loadMissions(silent = false) {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (!auth || !auth.token) return;

    try {
        const res = await fetch('/.netlify/functions/get-my-missions', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();
        if (data.success) {
            activeMissions = (data.missions || []).filter(isContractMission);
            
            if (!document.getElementById('missionsView').classList.contains('hidden')) {
                renderMissionsInbox();
            }
            if (!document.getElementById('contractsView').classList.contains('hidden')) {
                renderActiveContracts();
            }

            updateMissionBadges();
            loadMyStreamers();
            
            if (currentMission && !document.getElementById('missionDetailView').classList.contains('hidden')) {
                renderMessages();
            }
        }
    } catch (err) {
        if (!silent) console.error('Failed to load missions:', err);
    }
}
window.loadMissions = loadMissions;

async function loadMyStreamers() {
    const sidebarList = document.getElementById('sidebarStreamersList');
    const mobileHorizon = document.getElementById('mobileStreamersList');
    if (!sidebarList && !mobileHorizon) return;

    const uniqueStreamers = [];
    const streamerMap = new Map();

    activeMissions.filter(m => isContractMission(m) && m.status === 'APPROVED').forEach(m => {
        if (!streamerMap.has(m.streamer)) {
            streamerMap.set(m.streamer, true);
            uniqueStreamers.push({ username: m.streamer });
        }
    });

    if (uniqueStreamers.length === 0) {
        if (sidebarList) sidebarList.innerHTML = '<div class="sidebar-list-empty" style="padding: 1rem; text-align: center; color: #444; font-size: 0.75rem;">No active deals</div>';
        if (mobileHorizon) mobileHorizon.innerHTML = '<div style="font-size:0.6rem; color:#444; padding:1rem;">No active handshakes</div>';
        return;
    }

    if (sidebarList) sidebarList.innerHTML = '';
    if (mobileHorizon) mobileHorizon.innerHTML = '';

    uniqueStreamers.slice(0, 8).forEach(streamer => {
        const initial = streamer.username.charAt(0).toUpperCase();
        
        // 1. Sidebar Item (Desktop)
        if (sidebarList) {
            const item = document.createElement('div');
            item.className = 'sidebar-host-item'; 
            item.style.cssText = 'display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1.5rem; border-radius: 8px; cursor: pointer; transition: 0.2s;';
            item.onmouseenter = () => item.style.background = 'var(--studio-border)';
            item.onmouseleave = () => item.style.background = 'transparent';
            item.onclick = () => window.showUserDossier(streamer.username);
            item.innerHTML = `
                <div class="sidebar-host-avatar" style="width: 24px; height: 24px; border-radius: 50%; background: #000; border: 1px solid var(--studio-accent); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 900; color: #fff; flex-shrink: 0;">${initial}</div>
                <div class="sidebar-host-name" style="font-size: 0.8rem; color: #ccc; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${streamer.username}</div>
            `;
            sidebarList.appendChild(item);
        }

        // 2. Horizon Bubble (Mobile)
        if (mobileHorizon) {
            const bubble = document.createElement('div');
            bubble.className = 'mobile-streamer-bubble';
            bubble.onclick = () => window.showUserDossier(streamer.username);
            bubble.innerHTML = initial;
            mobileHorizon.appendChild(bubble);
        }
    });
}

function updateMissionBadges() {
    const pendingCount = activeMissions.filter(m => isContractMission(m) && (m.status === 'PENDING' || m.status === 'PROPOSAL')).length;
    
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

function renderMissionsInbox() {
    const grid = document.getElementById('missionsInboxGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (activeMissions.length === 0) {
        grid.innerHTML = '<div class="no-channels-msg">No active mission requests.</div>';
        return;
    }

    activeMissions.forEach(m => {
        const isExtension = activeMissions.some(prev => 
            prev.id !== m.id && prev.streamer === m.streamer && prev.channelId === m.channelId && prev.status === 'APPROVED'
        );

        const card = document.createElement('div');
        card.className = 'mission-request-card';
        
        const isProposal = m.status === 'PROPOSAL';
        const badgeColor = isProposal ? '#9b59b6' : (isExtension ? '#2ecc71' : 'transparent');
        const badgeText = isProposal ? 'CUSTOM PROPOSAL' : (isExtension ? 'CAPACITY EXTENSION' : '');
        const badgeHtml = badgeText ? `<span style="background:rgba(255,255,255,0.05); color:${badgeColor}; border:1px solid ${badgeColor}; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.55rem; font-weight:900; margin-left:0.5rem;">${badgeText}</span>` : '';

        card.innerHTML = `
            <div class="mission-info">
                <div style="font-weight:800; color:#fff; font-size:1.1rem;">${m.title} ${badgeHtml}</div>
                <div style="font-size:0.8rem; color:var(--studio-text-dim);">Requested by @${m.streamer}</div>
            </div>
            <div class="mission-meta" style="text-align:right;">
                <div style="font-weight:900; color:var(--studio-accent);">$${Math.round(m.price)}</div>
                <button class="action-btn-mini" onclick="openMissionDetail('${m.id}')" style="margin-top:0.5rem;">OPEN BRIEFING</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

window.openMissionDetail = (id) => {
    const m = activeMissions.find(item => item.id === id);
    if (!m) return;
    currentMission = m;

    document.getElementById('missionsView').classList.add('hidden');
    document.getElementById('infrastructureView').classList.add('hidden');
    document.getElementById('nodeEditor').classList.add('hidden');
    document.getElementById('missionDetailView').classList.remove('hidden');

    document.getElementById('nav-infra').classList.remove('active');
    document.getElementById('nav-missions').classList.add('active');

    document.getElementById('intelTitle').textContent = m.title;
    document.getElementById('intelStreamer').textContent = `@${m.streamer}`;
    document.getElementById('intelStreamer').style.cursor = 'pointer';
    document.getElementById('intelStreamer').onclick = () => window.showUserDossier(m.streamer);
    document.getElementById('intelPrice').textContent = `$${Math.round(m.price)}`;
    
    const statsGrid = document.querySelector('#missionDetailView .intel-stats');
    if (statsGrid) {
        const slotsText = m.slots && m.slots.length > 0 
            ? m.slots.map(s => `${s.day} ${s.start}-${s.end}`).join(', ')
            : (m.proposedCustomSlots && m.proposedCustomSlots.length > 0 
                ? m.proposedCustomSlots.map(s => `NEW: ${s.day} ${s.start}-${s.end}`).join(', ')
                : 'None');
        
        statsGrid.innerHTML = `
            <div class="intel-stat-item">
                <span class="label">Proposed Rate</span>
                <span class="value text-gold">$${Math.round(m.price)}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Status</span>
                <span class="value" style="color: ${m.status === 'PROPOSAL' ? '#9b59b6' : '#fff'}">${m.status}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Horizon</span>
                <span class="value" style="font-size:0.75rem; color:var(--studio-accent);">${m.duration || '1 Week'}</span>
            </div>
            <div class="intel-stat-item">
                <span class="label">Protocol</span>
                <span class="value" style="font-size:0.65rem; color:#fff;">${m.supportProtocol === 'MANAGED' ? 'Neural Assist' : 'Manual'}</span>
            </div>
            <div class="intel-stat-item" style="grid-column: span 2;">
                <span class="label">Windows Requested</span>
                <span class="value" style="font-size:0.6rem; color:#fff; white-space:normal; line-height:1.2;">${slotsText}</span>
            </div>
        `;
    }

    const intelDesc = document.getElementById('intelDesc');
    if (intelDesc) {
        const protocolAlert = m.supportProtocol === 'MANAGED' 
            ? `<div style="background:rgba(255,215,0,0.1); border:1px solid var(--studio-accent); padding:0.75rem; border-radius:8px; margin-bottom:1rem; font-size:0.65rem; color:#fff;">
                <strong style="color:var(--studio-accent);">NEURAL ASSIST ENABLED:</strong> Manager oversight requested.
               </div>` : '';
        intelDesc.innerHTML = protocolAlert + `<p style="font-size:0.75rem; color:var(--studio-text-dim); line-height:1.4;">${m.description}</p>`;
    }

    const actionContainer = document.querySelector('.negotiation-actions');
    if (actionContainer) {
        actionContainer.innerHTML = '';
        if (m.status === 'PENDING' || m.status === 'PROPOSAL') {
            const acceptLabel = m.status === 'PROPOSAL' ? 'ACCEPT & MINT SLOT' : 'ACCEPT OFFER';
            actionContainer.innerHTML = `
                <button class="action-btn-mini success" onclick="acceptMission()">${acceptLabel}</button>
                <button class="action-btn-mini gold" onclick="initiateCounterOffer()">COUNTER</button>
                <button class="action-btn-mini danger" onclick="rejectMission()">REJECT</button>
            `;
        } else if (m.status === 'CORE_POLICY_CONFLICT') {
            actionContainer.innerHTML = `
                <div style="color:var(--studio-accent); font-size:0.62rem; font-weight:800; text-align:center; text-transform:uppercase;">
                    Legacy core conflict detected. You can continue negotiation and set core preferences separately.
                </div>
                <button class="action-btn-mini success" onclick="acceptMission()">ACCEPT OFFER</button>
                <button class="action-btn-mini gold" onclick="initiateCounterOffer()">COUNTER</button>
                <button class="action-btn-mini danger" onclick="rejectMission()">REJECT</button>
                <button class="action-btn-mini gold" onclick="setCoreMode('MANAGED')">I WANT MANAGED</button>
                <button class="action-btn-mini" onclick="setCoreMode('MANUAL')">I WANT MANUAL</button>
                <button class="action-btn-mini" onclick="window.location.href='/social-assistance/Manager/?role=hoster&missionId=${encodeURIComponent(m.id)}'">REVIEW CORE SCOPE</button>
            `;
        } else if (m.status === 'APPROVED') {
            actionContainer.innerHTML = `
                <button class="action-btn-mini gold" onclick="setMissionRtmp()">SET RTMP</button>
                <button class="action-btn-mini" onclick="markHosterSetupDone()">MARK HOSTER READY</button>
                <button class="action-btn-mini" onclick="markCoreSessionDone()">MARK CORE SESSION DONE</button>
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
};

window.initiateCounterOffer = () => {
    const price = prompt("Enter strategic counter-offer ($):", Math.round(currentMission.price));
    if (price && !isNaN(price)) {
        sendCounterOffer(price);
    }
};

async function sendCounterOffer(newPrice) {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/send-counter-offer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, newPrice: parseInt(newPrice) })
        });
        const data = await res.json();
        if (data.success) {
            window.showNeuralDialog("Counter-Offer Dispatched", "Price update synchronized with Streamer.", "alert", () => {
                window.location.reload();
            });
        }
    } catch (err) { console.error(err); }
}

window.requestTermination = () => {
    window.showNeuralDialog(
        "Initiate Termination Protocol",
        "This will request a mutual handshake to end the contract. Slots will remain locked until the other party confirms.",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/request-termination', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentMission.id })
                });
                const data = await res.json();
                if (data.success) {
                    window.showNeuralDialog("Protocol Initiated", "Awaiting handshake from Streamer.", "alert", () => window.location.reload());
                }
            } catch (err) { console.error(err); }
        }
    );
};

window.confirmTermination = () => {
    window.showNeuralDialog(
        "Confirm Termination Handshake",
        "Authorize termination and release all associated airtime slots back to the Marketplace?",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/confirm-termination', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentMission.id })
                });
                const data = await res.json();
                if (data.success) {
                    window.showNeuralDialog("Infrastructure Released", "Mission archived. Slots are now available.", "alert", () => window.location.reload());
                }
            } catch (err) { console.error(err); }
        }
    );
};

window.generateGuestLink = () => {
    if (!currentMission) return;
    const guestId = Math.random().toString(36).substring(7);
    const url = `${window.location.origin}/social-assistance/Streamer/?missionId=${currentMission.id}&guest=${guestId}`;
    const container = document.getElementById('guestLinkContainer');
    const input = document.getElementById('guestLinkInput');
    if (container && input) {
        input.value = url;
        container.classList.remove('hidden');
        input.select();
        window.sendQuickMsg(`[SYSTEM] Hoster has initiated a Priority Auction. Guest link generated.`);
    }
};

window.sendQuickMsg = (text) => {
    document.getElementById('chatInput').value = text;
    window.sendMessage();
};

window.acceptMission = () => {
    if (!currentMission) return;
    const duration = currentMission.duration || '1 Week';
    window.showNeuralDialog(
        "Finalize Contract",
        `Handshake requested for '${duration}' at $${Math.round(currentMission.price)}. Core setup choices are configured separately after terms are locked.`,
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            try {
                const res = await fetch('/.netlify/functions/update-mission-status', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                    body: JSON.stringify({ missionId: currentMission.id, status: 'APPROVED' })
                });
                const data = await res.json();
                if (data.success) {
                    window.showNeuralDialog("Contract Locked", "Handshake synchronized. Opening Core setup.", "alert", () => {
                        window.location.href = `/social-assistance/Manager/?role=hoster&missionId=${encodeURIComponent(currentMission.id)}`;
                    });
                }
            } catch (err) { console.error(err); }
        }
    );
};

window.setCoreMode = async (mode) => {
    if (!currentMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/set-core-mode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, mode })
        });
        const data = await res.json();
        if (data.success) {
            const alignedTxt = data.aligned
                ? 'Preference saved. Both parties currently selected the same mode.'
                : 'Preference saved. Parties may choose different setup modes.';
            window.showNeuralDialog("Core Preference Updated", alignedTxt, "alert", () => window.location.reload());
        }
    } catch (err) { console.error(err); }
};

window.rejectMission = () => {
    if (!currentMission) return;
    window.showNeuralDialog("Terminate Uplink", "Are you sure?", "confirm", async () => {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        try {
            await fetch('/.netlify/functions/update-mission-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                body: JSON.stringify({ missionId: currentMission.id, status: 'REJECTED' })
            });
            window.showMissionsView();
            loadMissions();
        } catch (err) { console.error(err); }
    });
};

window.setMissionRtmp = async () => {
    if (!currentMission) return;
    const rtmpUrl = prompt('Enter RTMP URL (example: rtmp://live.example.com/app)');
    if (!rtmpUrl) return;
    const rtmpKey = prompt('Enter RTMP Stream Key');
    if (!rtmpKey) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/set-mission-rtmp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, rtmpUrl, rtmpKey })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("RTMP Saved", "Execution RTMP credentials were saved.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

window.markHosterSetupDone = async () => {
    if (!currentMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/update-execution-checklist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, hosterSetupDone: true })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("Checklist Updated", "Hoster setup marked as done.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

window.markCoreSessionDone = async () => {
    if (!currentMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        const res = await fetch('/.netlify/functions/update-execution-checklist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, coreSessionDone: true })
        });
        const data = await res.json();
        if (data.success) window.showNeuralDialog("Checklist Updated", "Core session marked as done.", "alert", () => window.location.reload());
    } catch (err) { console.error(err); }
};

async function renderMessages() {
    const container = document.getElementById('bridgeMessages');
    if (!container) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (!auth || !auth.token) return;
    try {
        const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${currentMission.id}`, {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();
        if (data.success) {
            container.innerHTML = '<div class="system-msg">Uplink established.</div>';
            data.messages.forEach(msg => {
                const div = document.createElement('div');
                div.className = `msg-bubble ${msg.isMe ? 'sent' : 'received'} ${msg.type}`;
                div.textContent = msg.content;
                if(!msg.isMe) {
                    div.style.cursor = 'pointer';
                    div.onclick = () => window.showUserDossier(currentMission.streamer);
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
    if (!text || !currentMission) return;
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    try {
        await fetch('/.netlify/functions/send-message', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ missionId: currentMission.id, content: text })
        });
        input.value = '';
        renderMessages();
    } catch (err) { console.error(err); }
};

function renderPlatformGrid() {
    const grid = document.getElementById('platformsCompactGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const platforms = [
        { id: 'youtube', icon: 'https://images.icon-icons.com/195/PNG/256/YouTube_23392.png' },
        { id: 'twitch', icon: 'https://www.google.com/s2/favicons?domain=twitch.tv&sz=64' },
        { id: 'facebook', icon: 'https://www.facebook.com/favicon.ico' },
        { id: 'tiktok', icon: 'https://www.tiktok.com/favicon.ico' }
    ];
    platforms.forEach(p => {
        const isConnected = connectedPlatforms.some(cp => cp.platform === p.id);
        const slot = document.createElement('div');
        slot.className = `platform-slot ${isConnected ? 'filled' : 'empty'}`;
        slot.onclick = () => { openQuickConnector(); switchQuickTab(p.id); };
        slot.innerHTML = `<img src="${p.icon}" style="width:24px; height:24px; filter: ${isConnected ? 'none' : 'grayscale(1)'}; opacity: ${isConnected ? '1' : '0.2'};">`;
        if (isConnected) slot.innerHTML += '<div style="position:absolute; bottom:-2px; right:-2px; width:10px; height:10px; background:#2ecc71; border-radius:50%; border:1px solid #0a0a0a;"></div>';
        grid.appendChild(slot);
    });
}

let currentTargetDayColumn = null;
function generateEditableScheduler(existingSlots = null) {
  const grid = document.getElementById('editableSchedulerGrid');
  if (!grid) return;
  grid.innerHTML = '';
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    col.id = `col-${day}`;
    const addBtn = document.createElement('button');
    addBtn.className = 'add-slot-btn';
    addBtn.innerHTML = '+';
    addBtn.onclick = () => openAddSlot(day);
    col.appendChild(addBtn);
    if (existingSlots) {
        existingSlots.filter(s => s.day === day).forEach(s => {
            renderSlotElement(col, s.start, s.end, s.status, s.renter, s.missionId);
        });
    }
    grid.appendChild(col);
  });
}

function renderSlotElement(column, start, end, status, renter = null, missionId = null) {
    const slot = document.createElement('div');
    slot.className = `time-slot-box ${status}`;
    let renterInfo = '';
    let removeAction = `this.parentElement.remove()`
    if (status === 'rented' && renter) {
        renterInfo = `<div class="mini-occupancy-avatar" style="width:20px; height:20px; font-size:0.55rem; margin-top:4px;" onclick="window.showUserDossier('${renter}')">${renter.charAt(0).toUpperCase()}</div><span class="slot-renter" style="display:block; font-size:0.5rem; color:var(--studio-accent); margin-top:2px;">@${renter}</span>`;
        slot.onclick = (e) => { if(!e.target.classList.contains('mini-occupancy-avatar') && missionId) openMissionDetail(missionId); };
        slot.style.cursor = 'pointer';
        removeAction = `window.initiateSlotDispute('${missionId}', '${start}', '${renter}')`;
    }
    slot.innerHTML = `
        <button class="remove-slot-btn" onclick="${removeAction}">×</button>
        <span class="slot-time" style="display:block; font-weight:800;">${start} - ${end}</span>
        <span class="slot-status" style="font-size:0.6rem; text-transform:uppercase;">${status}</span>
        ${renterInfo}
    `;
    column.appendChild(slot);
}

window.initiateSlotDispute = (missionId, time, streamer) => {
    window.showNeuralDialog("Active Contract Breach", `Modifying a rented slot (${time}) requires negotiation with @${streamer}.`, "confirm", () => openMissionDetail(missionId));
};

window.openAddSlot = (day) => {
    document.getElementById('slotTargetDay').textContent = day;
    currentTargetDayColumn = `col-${day}`;
    document.getElementById('timeSlotModal').classList.add('active');
};

window.saveTimeSlot = () => {
    const start = document.getElementById('slotStartTime').value;
    const end = document.getElementById('slotEndTime').value;
    const status = document.getElementById('slotStatus').value;
    const col = document.getElementById(currentTargetDayColumn);
    if(!start || !end) return;
    renderSlotElement(col, start, end, status);
    window.closeModal('timeSlotModal');
};

async function saveHosterConfig() {
    if (!currentSelectedChannel) return;
    const submitBtn = document.querySelector('.primary-gold-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'COMMITTING...';
    const channelData = {
        id: currentSelectedChannel.id,
        name: currentSelectedChannel.name,
        price: document.getElementById('cfgPrice').value,
        duration: 1, unit: 'hour',
        tags: currentTags,
        platforms: connectedPlatforms,
        slots: Array.from(document.querySelectorAll('.time-slot-box')).map(box => ({
            day: box.parentElement.id.replace('col-', ''),
            start: box.querySelector('.slot-time').textContent.split(' - ')[0],
            end: box.querySelector('.slot-time').textContent.split(' - ')[1],
            status: box.classList.contains('available') ? 'available' : (box.classList.contains('rented') ? 'rented' : 'private')
        }))
    };
    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify(channelData)
        });
        location.reload();
    } catch (err) { console.error(err); submitBtn.disabled = false; }
}

function formatCount(num) {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

// --- Platform Connector Logic ---
let stagedPlatforms = {}; 

function openQuickConnector() {
    const modal = document.getElementById('quickConnectorModal');
    if (modal) modal.classList.add('active');
    
    stagedPlatforms = {};
    connectedPlatforms.forEach(p => {
        stagedPlatforms[p.platform] = { ...p };
        const dot = document.querySelector(`.connector-quick-tabs button[data-platform="${p.platform}"] .stage-dot`);
        if (dot) dot.classList.add('visible');
    });
}

function switchQuickTab(platform) {
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach(section => {
        section.style.display = section.id === `quick-input-${platform}` ? 'block' : 'none';
    });

    if (stagedPlatforms[platform]) {
        renderQuickPreview(stagedPlatforms[platform]);
    } else {
        const preview = document.getElementById('quickPreview');
        if (preview) preview.innerHTML = '<div class="connector-preview-empty">Data will appear after extraction</div>';
    }
}

async function quickExtract(platformType) {
    const urlInput = document.getElementById(`quick-url-${platformType}`);
    const url = urlInput?.value.trim();
    if (!url) return alert('Please enter a valid URL');

    const extractBtn = urlInput.parentElement.querySelector('button');
    if (extractBtn) {
        extractBtn.disabled = true;
        extractBtn.textContent = '...';
    }

    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        const res = await fetch('/.netlify/functions/extract-social-info', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ url, platform: platformType })
        });
        const data = await res.json();
        if (data.success) {
            const extracted = { ...data.channel, platform: platformType, url, verified: true };
            stagedPlatforms[platformType] = extracted;

            const dot = document.querySelector(`.connector-quick-tabs button[data-platform="${platformType}"] .stage-dot`);
            if (dot) dot.classList.add('visible');

            renderQuickPreview(extracted);
        } else {
            alert('Extraction failed: ' + data.message);
        }
    } catch (err) {
        console.error(err);
    } finally {
        if (extractBtn) {
            extractBtn.disabled = false;
            extractBtn.textContent = 'Scan';
        }
    }
}

function renderQuickPreview(p) {
    const preview = document.getElementById('quickPreview');
    if (!preview) return;
    preview.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; width: 100%;">
            <img src="${p.thumbnail}" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #ffd700;">
            <div style="flex: 1; text-align: left;">
                <div style="font-weight: 800; font-size: 0.85rem; color: #fff;">${p.title}</div>
                <div style="font-size: 0.7rem; color: #71717a;">${formatCount(p.subCount)} Followers</div>
            </div>
            <div style="color: #22c55e; font-weight: 900; font-size: 0.7rem;">STAGED</div>
        </div>
    `;
}

function confirmQuickAdd() {
    connectedPlatforms = Object.values(stagedPlatforms);
    renderPlatformGrid();
    window.closeModal('quickConnectorModal');
    document.querySelectorAll('.stage-dot').forEach(dot => dot.classList.remove('visible'));
}

window.handleFBMagicPaste = (event) => {
    const zone = document.getElementById('fbSyncZone');
    if (!zone) return;
    zone.classList.add('syncing');
    
    const text = (event.clipboardData || window.clipboardData).getData('text');
    
    setTimeout(() => {
        try {
            const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            const followIdx = lines.findIndex(l => l.toLowerCase().match(/([0-9.,KMB]+)\s+(followers|suivis|abonnés)/i));

            let followerCount = 0;
            let title = "Facebook User";

            if (followIdx !== -1) {
                const match = lines[followIdx].match(/([0-9.,KMB]+)/i);
                followerCount = match ? parseAbbreviatedNumber(match[1]) : 0;
                if (followIdx > 0) title = lines[followIdx - 1];
            }
            title = title.replace(/Profile photo of /i, "");

            const fbLinkInput = document.getElementById('fbLinkInput');
            const targetUrl = (fbLinkInput && fbLinkInput.value) || "https://facebook.com";

            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            const userPfp = auth?.user?.avatarUrl || "https://www.facebook.com/favicon.ico";

            const extracted = {
                title: title,
                subCount: followerCount,
                thumbnail: userPfp,
                platform: 'facebook',
                url: targetUrl,
                verified: true
            };

            stagedPlatforms['facebook'] = extracted;
            const dot = document.querySelector(`.connector-quick-tabs button[data-platform="facebook"] .stage-dot`);
            if (dot) dot.classList.add('visible');
            renderQuickPreview(extracted);
        } catch (err) {
            console.error(err);
            alert("Neural sync failed.");
        } finally {
            zone.classList.remove('syncing');
            const magicPasteEl = document.getElementById('fbMagicPaste');
            if (magicPasteEl) magicPasteEl.value = '';
        }
    }, 800);
};

function parseAbbreviatedNumber(str) {
    let num = parseFloat(str.replace(/,/g, ''));
    if (str.toUpperCase().includes('K')) num *= 1000;
    if (str.toUpperCase().includes('M')) num *= 1000000;
    if (str.toUpperCase().includes('B')) num *= 1000000000;
    return Math.floor(num);
}

window.createNewVirginChannel = () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const user = auth?.user || {};
    
    const newChan = {
        id: null,
        name: user.username || "New Node",
        price: 25,
        duration: 1,
        unit: 'hour',
        platforms: [],
        slots: []
    };

    selectChannelForWork(null, newChan);
};

window.showInfrastructureGrid = showInfrastructureGrid;
window.showContractsView = showContractsView;
window.selectChannelForWork = selectChannelForWork;
window.saveHosterConfig = saveHosterConfig;
window.openQuickConnector = openQuickConnector;
window.switchQuickTab = switchQuickTab;
window.quickExtract = quickExtract;
window.confirmQuickAdd = confirmQuickAdd;
window.confirmProfileChannelAdd = confirmQuickAdd;
