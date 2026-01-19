// Hoster Portal - Management Cockpit Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Hoster Management Cockpit Initialized.');
  loadMyChannels();
});

async function loadMyChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) return;

    try {
        const res = await fetch('/.netlify/functions/get-my-channels', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();

        if (data.success) {
            renderChannelGrid(data.channels);
        }
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

function renderChannelGrid(channels) {
    const grid = document.getElementById('mainChannelsGrid');
    if (!grid) return;

    const addBtn = grid.querySelector('.add-channel-card');
    grid.innerHTML = ''; // Clear current
    
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const user = auth?.user || {};
    const hosterAvatar = user.avatarUrl ? 
        `<img src="${user.avatarUrl}" class="hoster-mini-pfp">` : 
        `<div class="hoster-mini-pfp initial">${(user.username || 'M').charAt(0).toUpperCase()}</div>`;

    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = 'channel-card glass';
        card.onclick = () => openHosterConfig(chan.name, chan.icon, "@me", chan.tags, chan.id, chan);
        
        const platformIcons = chan.platforms.map(p => {
            const url = typeof p === 'string' ? p : p.url;
            const verified = typeof p === 'object' ? p.verified : false;
            const platformType = typeof p === 'object' ? p.platform : 'youtube';
            try {
                const domain = new URL(url.startsWith('http') ? url : 'https://'+url).hostname;
                return `
                    <div class="mini-platform-pfp ${verified ? 'verified' : ''} ${platformType}">
                        <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64">
                        ${verified ? '<div class="verified-badge">✓</div>' : ''}
                    </div>`;
            } catch(e) { return ''; }
        }).join('');

        card.innerHTML = `
            <div class="status-badge ${chan.status.toLowerCase()}">${chan.status}</div>
            <div class="hoster-pfp-overlay">${hosterAvatar}</div>
            <div class="channel-card-header">
                <div class="channel-icon">${chan.icon}</div>
                <div class="channel-name">${chan.name}</div>
            </div>
            <div class="channel-platforms">
                ${platformIcons || '<span class="platform-tag" style="color: #71717a;">No Platforms</span>'}
            </div>
            <div class="channel-stats">
                <div class="stat"><div class="stat-value">${chan.platforms.length}</div><div class="stat-label">Links</div></div>
                <div class="stat"><div class="stat-value">${chan.slots.length}</div><div class="stat-label">Slots</div></div>
            </div>
        `;
        grid.appendChild(card);
    });

    grid.appendChild(addBtn);
}

window.switchHosterView = (viewId) => {
    // Update Pills
    document.querySelectorAll('.cockpit-nav .nav-pill').forEach(btn => btn.classList.remove('active'));
    if(event) event.currentTarget.classList.add('active');

    // Update Views
    document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
    const target = document.getElementById(`${viewId}View`);
    if(target) target.classList.add('active');
};

let isCreatingNewChannel = false; 

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
  isCreatingNewChannel = false; 
};

window.toggleOnboarding = (show) => {
    const el = document.getElementById('onboardingOverlay');
    if(show) el.classList.add('active');
    else el.classList.remove('active');
};

// --- CHANNEL CREATION FLOW ---
window.createNewVirginChannel = () => {
    isCreatingNewChannel = true;
    document.getElementById('hostConfigModal').dataset.channelId = ""; 
    
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const user = auth?.user || {};
    
    // Default name is now the User's Username
    const name = user.username || "My Channel";
    const owner = "@hostUser";

    // Reset fields
    document.getElementById('cfgNameDisplay').textContent = name;
    
    // Clear platforms
    const grid = document.getElementById('linkedPlatformsGrid');
    if (grid) grid.innerHTML = '';
    
    openHosterConfig(name, "", owner, []);
};

// --- HOSTER CONFIGURATION ---
window.openHosterConfig = (name, icon, owner, acceptedContent, channelId = null, fullData = null) => {
  document.getElementById('cfgNameDisplay').textContent = name;
  
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  const user = auth?.user || {};
  const iconBox = document.getElementById('cfgIcon');
  
  if (user.avatarUrl) {
      iconBox.innerHTML = `<img src="${user.avatarUrl}" style="width:100%; height:100%; object-fit:cover; border-radius:inherit;">`;
  } else {
      iconBox.textContent = (user.username || 'M').charAt(0).toUpperCase();
      iconBox.style.fontWeight = '900';
      iconBox.style.color = '#ffd700';
  }

  const modal = document.getElementById('hostConfigModal');
  modal.dataset.channelId = channelId || "";
  
  // If editing existing, populate inputs
  if (fullData) {
      document.querySelector('.price-input').value = Math.round(fullData.price);
      document.querySelector('.time-input').value = fullData.duration;
      document.querySelector('.unit-select').value = fullData.unit;
      
      // Populate platforms
      const grid = document.getElementById('linkedPlatformsGrid');
      grid.innerHTML = '';
      if (fullData.platforms) {
          fullData.platforms.forEach(p => {
              if (p.verified) {
                  addExtractedChannel({
                      id: p.ytId,
                      subCount: p.subCount,
                      title: p.title,
                      thumbnail: p.url,
                      url: p.url
                  }, p.platform || 'youtube');
              }
          });
      }
  }

  generateEditableScheduler(fullData ? fullData.slots : null);
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

function createTagElement(text) {
    // Deprecated
}

window.toggleTagInput = () => {
    // Deprecated
};

window.handleTagKey = (event) => {
    // Deprecated
};


// --- LINKED PLATFORMS LOGIC ---
window.togglePlatformInput = () => {
    // Deprecated but kept for safety
};

window.openSocialConnector = () => {
    const modal = document.getElementById('socialConnectorModal');
    // Clear inputs
    ['youtube', 'twitch', 'facebook', 'tiktok'].forEach(p => {
        const input = document.getElementById(`url-${p}`);
        if (input) input.value = '';
    });
    
    // Sync result area with main grid
    renderConnectorPreviews();
    
    modal.classList.add('active');
};

window.switchConnectorTab = (platform) => {
    // Buttons
    document.querySelectorAll('.connector-tabs .tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    // Boxes
    document.querySelectorAll('.platform-input-box').forEach(box => {
        box.classList.toggle('active', box.id === `input-${platform}`);
    });
};

function renderConnectorPreviews() {
    const mainGrid = document.getElementById('linkedPlatformsGrid');
    const resultArea = document.getElementById('connectorResultArea');
    if (!mainGrid || !resultArea) return;
    
    // Copy the contents for preview
    resultArea.innerHTML = mainGrid.innerHTML;
    // Remove click event clones if necessary or just let them be visual
}

window.extractSocialInfo = async (platformType) => {
    const urlInput = document.getElementById(`url-${platformType}`);
    const url = urlInput?.value.trim();
    if (!url) return;

    const extractBtn = urlInput.parentElement.querySelector('.extract-btn');
    const originalText = extractBtn.textContent;
    extractBtn.textContent = '...';
    extractBtn.disabled = true;

    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        const res = await fetch('/.netlify/functions/extract-social-info', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}`
            },
            body: JSON.stringify({ url, platform: platformType })
        });
        
        const data = await res.json();
        if (data.success) {
            addExtractedChannel(data.channel, platformType);
            renderConnectorPreviews();
            urlInput.value = '';
        } else {
            alert('Extraction failed: ' + data.message);
        }
    } catch (err) {
        console.error('Extraction error:', err);
    } finally {
        extractBtn.textContent = originalText;
        extractBtn.disabled = false;
    }
};

function addExtractedChannel(channel, platformType) {
    const grid = document.getElementById('linkedPlatformsGrid');
    
    // Check if platform already exists in grid, if so update it
    let existing = grid.querySelector(`.platform-pfp-frame[data-platform="${platformType}"]`);
    if (existing) existing.remove();

    const frame = document.createElement('div');
    frame.className = `platform-pfp-frame verified ${platformType}`;
    frame.dataset.channelId = channel.id || 'N/A';
    frame.dataset.subCount = channel.subCount || 0;
    frame.dataset.title = channel.title || 'Channel';
    frame.dataset.platform = platformType;
    frame.dataset.originalUrl = channel.url || '';
    frame.title = `${channel.title} (${formatCount(channel.subCount)} Subs)`;

    frame.innerHTML = `
        <button class="remove-platform-btn" onclick="removePlatformFromGrid(event, this)">×</button>
        <img src="${channel.thumbnail}" alt="${platformType}" onerror="this.src='https://api.dicebear.com/7.x/identicon/svg?seed=${platformType}'">
        <div class="verified-badge">✓</div>
    `;
    
    grid.appendChild(frame);
}

window.removePlatformFromGrid = (event, btn) => {
    if (event) event.stopPropagation();
    btn.parentElement.remove();
    renderConnectorPreviews(); // Sync modal view if open
};

window.verifyYouTubeChannel = () => {};
window.verifyTwitchChannel = () => {};
window.verifyFacebookPage = () => {};
window.verifyTikTokAccount = () => {};

// Global listener for OAuth popups - Deprecated but kept for safety
window.addEventListener('message', (event) => {
    // ...
});

// Deprecated old function name for backward compatibility during sync
function addVerifiedYouTubeChannel(channel) {
    addVerifiedChannel(channel, 'youtube');
}

function fetchSimulatedPfp(url) {
    // Deprecated in favor of slot system, but kept for logic safety
}

// --- SCHEDULER LOGIC ---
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

    // If we have existing slots for this day, render them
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
        <button class="remove-slot-btn" onclick="this.parentElement.remove()">×</button>
        <span class="slot-time">${start} - ${end}</span>
        <span class="slot-status">${status === 'available' ? 'Free' : (status === 'rented' ? 'Rented' : 'Private')}</span>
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

// --- FINAL SAVE ---
window.saveHosterConfig = async () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) {
        alert("Session lost. Please login again.");
        return;
    }

    const channelData = {
        id: document.getElementById('hostConfigModal').dataset.channelId || null,
        name: document.getElementById('cfgNameDisplay').textContent,
        price: document.querySelector('.price-input').value,
        duration: document.querySelector('.time-input').value,
        unit: document.querySelector('.unit-select').value,
        tags: [],
        platforms: Array.from(document.querySelectorAll('.platform-pfp-frame.verified')).map(f => ({
            url: f.dataset.originalUrl || f.querySelector('img').src,
            verified: true,
            ytId: f.dataset.channelId || null,
            subCount: f.dataset.subCount || 0,
            title: f.dataset.title || 'Channel',
            platform: f.dataset.platform || 'youtube'
        })),
        slots: Array.from(document.querySelectorAll('.time-slot-box')).map(box => ({
            day: box.parentElement.id.replace('col-', ''),
            start: box.querySelector('.slot-time').textContent.split(' - ')[0],
            end: box.querySelector('.slot-time').textContent.split(' - ')[1],
            status: box.classList.contains('available') ? 'available' : (box.classList.contains('rented') ? 'rented' : 'private')
        }))
    };

    try {
        const response = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}`
            },
            body: JSON.stringify(channelData)
        });

        const result = await response.json();
        if (result.success) {
            alert('Channel configuration synchronized.');
            location.reload(); 
        } else {
            alert('Sync failed: ' + result.details);
        }
    } catch (err) {
        console.error('Save error:', err);
        alert('Technical uplink failure during save.');
    }
};