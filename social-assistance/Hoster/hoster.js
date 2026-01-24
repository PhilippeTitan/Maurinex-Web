let ownedChannelsData = [];
let currentSelectedChannel = null;
let connectedPlatforms = [];

async function loadOwnedChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) return;

    try {
        const res = await fetch('/.netlify/functions/get-my-channels', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();

        if (data.success) {
            ownedChannelsData = data.channels;
            renderSidebarChannels(data.channels);
        }
        if (window.hideGlobalLoader) window.hideGlobalLoader();
    } catch (err) {
        console.error('Fetch error:', err);
        if (window.hideGlobalLoader) window.hideGlobalLoader();
    }
}

function renderSidebarChannels(channels) {
    const list = document.getElementById('sidebarChannelsList');
    if (!list) return;

    if (!channels || channels.length === 0) {
        list.innerHTML = '<div class="sidebar-list-empty">No channels linked</div>';
        return;
    }

    list.innerHTML = '';
    channels.forEach(chan => {
        const item = document.createElement('div');
        item.className = 'sidebar-host-item'; // Use the class from CSS if defined, or style inline
        item.style.cssText = "display:flex; align-items:center; gap:1rem; padding:0.6rem 1.5rem; color:var(--studio-text-dim); cursor:pointer; transition:0.2s; font-size:0.85rem; font-weight:500;";
        item.onclick = () => selectChannelForWork(chan.id);
        
        const avatar = chan.platforms && chan.platforms.length > 0 ? 
            `<img src="https://www.google.com/s2/favicons?domain=${new URL(chan.platforms[0].url).hostname}&sz=64" style="width:100%; height:100%;">` : 
            chan.name.charAt(0).toUpperCase();

        item.innerHTML = `
            <div style="width:24px; height:24px; border-radius:50%; background:var(--studio-border); display:flex; align-items:center; justify-content:center; font-size:0.6rem; font-weight:900; color:var(--studio-accent); overflow:hidden;">
                ${avatar}
            </div>
            <div class="sidebar-host-name">${chan.name}</div>
        `;
        list.appendChild(item);
    });
}

window.createNewVirginChannel = () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const user = auth?.user || {};
    
    // Create a dummy channel object
    const newChan = {
        id: null,
        name: user.username || "New Channel Node",
        price: 25,
        duration: 30,
        unit: 'min',
        platforms: [],
        slots: []
    };

    ownedChannelsData.push(newChan); // Temporary add to local list
    selectChannelForWork(null, newChan);
};

function selectChannelForWork(id, directData = null) {
    const chan = directData || ownedChannelsData.find(c => c.id === id);
    if (!chan) return;

    currentSelectedChannel = chan;
    connectedPlatforms = chan.platforms || [];

    // Toggle Workspace
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('nodeEditor').style.display = 'block';

    // Populate Identity
    document.getElementById('workspaceNodeName').textContent = chan.name;
    const iconBox = document.getElementById('workspaceNodeIcon');
    
    if (chan.platforms && chan.platforms.length > 0) {
        try {
            const domain = new URL(chan.platforms[0].url).hostname;
            iconBox.innerHTML = `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" style="width:60%; height:60%; opacity:0.9;">`;
        } catch(e) { iconBox.textContent = chan.name.charAt(0).toUpperCase(); }
    } else {
        iconBox.innerHTML = chan.name.charAt(0).toUpperCase();
    }

    // Populate Rate
    document.getElementById('cfgPrice').value = Math.round(chan.price || 25);
    document.getElementById('cfgDuration').value = chan.duration || 30;
    document.getElementById('cfgUnit').value = chan.unit || 'min';

    // Render Platforms & Scheduler
    renderPlatformGrid();
    generateEditableScheduler(chan.slots);
}

function renderPlatformGrid() {
    const grid = document.getElementById('platformsCompactGrid');
    if (!grid) return;
    grid.innerHTML = '';
    
    connectedPlatforms.forEach((p, idx) => {
        const slot = document.createElement('div');
        slot.className = 'platform-slot filled';
        const domain = new URL(p.url).hostname;
        slot.innerHTML = `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" style="width:24px; height:24px;">`;
        grid.appendChild(slot);
    });

    // Empty slots up to 4
    for (let i = connectedPlatforms.length; i < 4; i++) {
        const slot = document.createElement('div');
        slot.className = 'platform-slot empty';
        slot.onclick = openQuickConnector;
        slot.innerHTML = '<span style="opacity:0.3">+</span>';
        grid.appendChild(slot);
    }
}

// --- Scheduler Port ---
let currentTargetDayColumn = null;

function generateEditableScheduler(existingSlots = null) {
  const grid = document.getElementById('editableSchedulerGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  days.forEach(day => {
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
            renderSlotElement(col, s.start, s.end, s.status);
        });
    }
    grid.appendChild(col);
  });
}

function renderSlotElement(column, start, end, status) {
    const slot = document.createElement('div');
    slot.className = `time-slot-box ${status}`;
    slot.innerHTML = `
        <button style="position:absolute; top:2px; right:2px; background:none; border:none; color:inherit; cursor:pointer; opacity:0.5;" onclick="this.parentElement.remove()">×</button>
        <span class="slot-time" style="display:block; font-weight:800;">${start} - ${end}</span>
        <span class="slot-status" style="font-size:0.6rem; text-transform:uppercase;">${status}</span>
    `;
    column.appendChild(slot);
}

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
    closeModal('timeSlotModal');
};

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

// --- Platform Connector Logic ---
let currentExtractedPlatform = null;

function openQuickConnector() {
    document.getElementById('quickConnectorModal').classList.add('active');
}

function switchQuickTab(platform) {
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach(section => {
        section.style.display = section.id === `quick-input-${platform}` ? 'block' : 'none';
    });
}

async function quickExtract(platformType) {
    const urlInput = document.getElementById(`quick-url-${platformType}`);
    const url = urlInput?.value.trim();
    if (!url) return alert('Please enter a valid URL');

    const extractBtn = urlInput.parentElement.querySelector('button');
    extractBtn.disabled = true;
    extractBtn.textContent = '...';

    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        const res = await fetch('/.netlify/functions/extract-social-info', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ url, platform: platformType })
        });
        const data = await res.json();
        if (data.success) {
            currentExtractedPlatform = { ...data.channel, platform: platformType, url, verified: true };
            renderQuickPreview(currentExtractedPlatform);
        } else {
            alert('Extraction failed: ' + data.message);
        }
    } catch (err) {
        console.error(err);
    } finally {
        extractBtn.disabled = false;
        extractBtn.textContent = 'Scan';
    }
}

function renderQuickPreview(p) {
    const preview = document.getElementById('quickPreview');
    preview.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; width: 100%;">
            <img src="${p.thumbnail}" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #ffd700;">
            <div style="flex: 1; text-align: left;">
                <div style="font-weight: 800; font-size: 0.85rem; color: #fff;">${p.title}</div>
                <div style="font-size: 0.7rem; color: #71717a;">${p.subCount} Followers</div>
            </div>
            <div style="color: #22c55e; font-weight: 900; font-size: 0.7rem;">VERIFIED</div>
        </div>
    `;
}

function confirmQuickAdd() {
    if (!currentExtractedPlatform) return alert('Scan a platform first');
    
    // Add to local array
    const existing = connectedPlatforms.findIndex(pl => pl.platform === currentExtractedPlatform.platform);
    if (existing >= 0) connectedPlatforms[existing] = currentExtractedPlatform;
    else connectedPlatforms.push(currentExtractedPlatform);

    renderPlatformGrid();
    closeModal('quickConnectorModal');
}

async function saveHosterConfig() {
    if (!currentSelectedChannel) return;
    const submitBtn = document.querySelector('.primary-gold-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'COMMITTING...';

    const channelData = {
        id: currentSelectedChannel.id,
        name: currentSelectedChannel.name,
        price: document.getElementById('cfgPrice').value,
        duration: document.getElementById('cfgDuration').value,
        unit: document.getElementById('cfgUnit').value,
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
        const res = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify(channelData)
        });
        const data = await res.json();
        if (data.success) {
            alert('Node configuration synchronized.');
            location.reload();
        }
    } catch (err) {
        console.error(err);
        submitBtn.disabled = false;
        submitBtn.textContent = 'COMMIT CONFIGURATION';
    }
}

window.selectChannelForWork = selectChannelForWork;
window.saveHosterConfig = saveHosterConfig;
window.closeModal = closeModal;
window.openQuickConnector = openQuickConnector;
window.switchQuickTab = switchQuickTab;
window.quickExtract = quickExtract;
window.confirmQuickAdd = confirmQuickAdd;
