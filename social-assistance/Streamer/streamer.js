// Streamer Portal - 3-Stage Booking Flow Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit 3-Stage Flow Initialized.');
  loadAllChannels();
});

async function loadAllChannels() {
    try {
        const res = await fetch('/.netlify/functions/get-all-channels');
        const data = await res.json();

        if (data.success) {
            renderAllChannels(data.channels);
        }
        hideLoader();
    } catch (err) {
        console.error('Fetch error:', err);
        hideLoader();
    }
}

function hideLoader() {
    const loader = document.getElementById('loadingOverlay');
    if (loader) loader.classList.add('fade-out');
}

function renderAllChannels(channels) {
    const grid = document.getElementById('allChannelsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = 'channel-card glass';
        
        const hosterAvatar = chan.owner.avatarUrl ? 
            `<img src="${chan.owner.avatarUrl}" class="hoster-mini-pfp">` : 
            `<div class="hoster-mini-pfp initial">${chan.owner.username.charAt(0).toUpperCase()}</div>`;

        // Pass full data to open function
        card.onclick = () => openChannelInfo(chan, hosterAvatar);
        
        const platformIcons = chan.platforms.map(p => {
            const url = typeof p === 'string' ? p : p.url;
            const verified = typeof p === 'object' ? p.verified : false;
            const type = typeof p === 'object' ? p.platform : 'youtube';
            try {
                const domain = new URL(url.startsWith('http') ? url : 'https://'+url).hostname;
                return `
                    <div class="mini-platform-pfp ${verified ? 'verified' : ''} ${type}">
                        <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64">
                    </div>`;
            } catch(e) { return ''; }
        }).join('');

        // Calculate total reach
        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount) : 0), 0);
        const reachText = totalReach > 0 ? (totalReach >= 1000 ? (totalReach/1000).toFixed(1) + 'K' : totalReach) : '0';

        card.innerHTML = `
            <div class="status-badge ${chan.status ? chan.status.toLowerCase() : 'offline'}">${chan.status || 'OFFLINE'}</div>
            
            <div class="channel-card-identity">
                <div class="channel-icon">
                    ${hosterAvatar}
                </div>
                <div class="channel-info-group">
                    <div class="channel-name">${chan.name}</div>
                    <div class="total-reach-badge">
                        <span class="reach-val">${reachText}</span> <span class="reach-lbl">Reach</span>
                    </div>
                </div>
            </div>

            <div class="channel-platforms-row">
                ${platformIcons || '<span class="no-links">No Platforms</span>'}
            </div>

            <div class="channel-card-footer">
                <div class="stat-pill">
                    <span class="pill-label">Rate</span>
                    <span class="pill-value">$${Math.round(chan.price || 0)}</span>
                </div>
                <div class="stat-pill">
                    <span class="pill-label">Duration</span>
                    <span class="pill-value">${chan.duration || 30}${chan.unit || 'min'}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
};

// --- STAGE 0: STATIC DISCOVERY ---
window.openChannelInfo = (chan, avatarHtml) => {
  document.getElementById('modalName').textContent = chan.name;
  document.getElementById('modalIcon').innerHTML = avatarHtml;
  document.getElementById('modalPrice').textContent = `$${Math.round(chan.price)}`;
  document.getElementById('modalOwner').textContent = `@${chan.owner.username}`;
  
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
    li.textContent = item;
    list.appendChild(li);
  });

  generateScheduler('staticSchedulerGrid', false, chan.slots);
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
    
    generateScheduler('interactiveSchedulerGrid', true);
};

window.goToStep2 = () => {
    document.getElementById('requestStep1Modal').classList.remove('active');
    document.getElementById('requestStep2Modal').classList.add('active');
};

// --- STAGE 2: CONFIGURATION ---
window.backToStep1 = () => {
    document.getElementById('requestStep2Modal').classList.remove('active');
    document.getElementById('requestStep1Modal').classList.add('active');
};

window.submitMissionRequest = () => {
  alert('Mission Request dispatched to Hoster & SERVER. Awaiting approval for payment uplink.');
  closeModal('requestStep2Modal');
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

// Unified Scheduler Generator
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
                    slot.classList.toggle('selected');
                    if(slot.classList.contains('selected')) {
                        slot.style.borderColor = '#ffd700';
                        slot.style.background = 'rgba(212, 133, 15, 0.15)';
                    } else {
                        slot.style.borderColor = '';
                        slot.style.background = '';
                    }
                };
            }
            col.appendChild(slot);
        });
    }

    grid.appendChild(col);
  });
}