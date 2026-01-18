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
    
    // Virgin State Data
    const name = "Untitled Channel";
    const owner = "@hostUser";
    const accepted = ["All Content"];

    // Reset fields
    document.getElementById('cfgNameInput').value = name;
    document.getElementById('cfgAcceptedTags').innerHTML = '';
    
    // Reset slots to Chill Mode
    ['youtube', 'twitch', 'facebook', 'tiktok'].forEach(type => {
        const slot = document.getElementById(`slot-${type}`);
        if (slot) {
            slot.classList.remove('active');
            slot.removeAttribute('data-verified-info');
            const title = slot.querySelector('.slot-title');
            const status = slot.querySelector('.slot-status');
            if (title) title.textContent = type.charAt(0).toUpperCase() + type.slice(1);
            if (status) status.textContent = 'Chill Mode';
            const img = slot.querySelector('.slot-icon img');
            if (img) {
                if (type === 'youtube') img.src = 'https://www.youtube.com/s2/favicons?domain=youtube.com&sz=64';
                if (type === 'twitch') img.src = 'https://www.google.com/s2/favicons?domain=twitch.tv&sz=64';
                if (type === 'facebook') img.src = 'https://www.facebook.com/favicon.ico';
                if (type === 'tiktok') img.src = 'https://www.tiktok.com/favicon.ico';
            }
        }
    });
    
    openHosterConfig(name, "", owner, accepted);
};

// --- HOSTER CONFIGURATION ---
window.openHosterConfig = (name, icon, owner, acceptedContent, channelId = null, fullData = null) => {
  document.getElementById('cfgNameInput').value = name;
  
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
      
      // Reset slots to Chill Mode first
      ['youtube', 'twitch', 'facebook', 'tiktok'].forEach(type => {
          const slot = document.getElementById(`slot-${type}`);
          if (slot) {
              slot.classList.remove('active');
              slot.removeAttribute('data-verified-info');
              const title = slot.querySelector('.slot-title');
              const status = slot.querySelector('.slot-status');
              if (title) title.textContent = type.charAt(0).toUpperCase() + type.slice(1);
              if (status) status.textContent = 'Chill Mode';
              // Revert icons to default favicons
              const img = slot.querySelector('.slot-icon img');
              if (img) {
                  if (type === 'youtube') img.src = 'https://www.youtube.com/s2/favicons?domain=youtube.com&sz=64';
                  if (type === 'twitch') img.src = 'https://www.google.com/s2/favicons?domain=twitch.tv&sz=64';
                  if (type === 'facebook') img.src = 'https://www.facebook.com/favicon.ico';
                  if (type === 'tiktok') img.src = 'https://www.tiktok.com/favicon.ico';
              }
          }
      });

      // Populate with saved verified data
      if (fullData.platforms) {
          fullData.platforms.forEach(p => {
              if (p.verified) {
                  addVerifiedChannel({
                      id: p.ytId,
                      subCount: p.subCount,
                      title: p.title,
                      thumbnail: p.url.startsWith('http') ? p.url : null 
                  }, p.platform || 'youtube');
              }
          });
      }
  }

  // Render Tags
  const tagBox = document.getElementById('cfgAcceptedTags');
  tagBox.innerHTML = '';
  acceptedContent.forEach(tag => {
      createTagElement(tag);
  });

  generateEditableScheduler(fullData ? fullData.slots : null);
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

function createTagElement(text) {
    const tagBox = document.getElementById('cfgAcceptedTags');
    const div = document.createElement('div');
    div.className = 'accepted-tag';
    div.innerHTML = `${text} <span class="tag-remove" onclick="this.parentElement.remove()">×</span>`;
    tagBox.appendChild(div);
}

window.toggleTagInput = () => {
    const container = document.getElementById('tagAdderCompact');
    container.classList.toggle('active');
    if(container.classList.contains('active')) {
        document.getElementById('newTagInput').focus();
    }
};

window.handleTagKey = (event) => {
    if(event.key === 'Enter') {
        const input = document.getElementById('newTagInput');
        if(input.value.trim() !== "") {
            createTagElement(input.value.trim());
            input.value = "";
            window.toggleTagInput(); 
        }
    }
};

// --- LINKED PLATFORMS LOGIC ---
window.togglePlatformInput = () => {
    // Deprecated but kept for safety
};

window.verifyYouTubeChannel = () => {
    // ... existing logic ...
    const client = google.accounts.oauth2.initCodeClient({
        client_id: '723810107130-j4sup2qkg3frdh3p5hlgdoejd2dcb1j2.apps.googleusercontent.com',
        scope: 'https://www.googleapis.com/auth/youtube.readonly',
        ux_mode: 'popup',
        callback: async (response) => {
            if (response.code) {
                try {
                    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
                    const res = await fetch('/.netlify/functions/verify-youtube', {
                        method: 'POST',
                        headers: { 
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${auth.token}`
                        },
                        body: JSON.stringify({ code: response.code })
                    });
                    const data = await res.json();
                    if (data.success) {
                        addVerifiedChannel(data.channel, 'youtube');
                    } else {
                        alert('Verification failed: ' + data.message);
                    }
                } catch (err) {
                    console.error('Verify error:', err);
                }
            }
        },
    });
    client.requestCode();
};

window.verifyTwitchChannel = () => {
    const clientId = 'YOUR_TWITCH_CLIENT_ID'; 
    const redirectUri = encodeURIComponent(window.location.origin + '/.netlify/functions/verify-twitch');
    const scope = 'user:read:email';
    const url = `https://id.twitch.tv/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
    window.open(url, 'Twitch Verify', 'width=600,height=700');
};

window.verifyFacebookPage = () => {
    const appId = 'YOUR_FACEBOOK_APP_ID';
    const redirectUri = encodeURIComponent(window.location.origin + '/.netlify/functions/verify-facebook');
    const url = `https://www.facebook.com/v12.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=pages_show_list,pages_read_engagement`;
    window.open(url, 'Facebook Verify', 'width=600,height=700');
};

window.verifyTikTokAccount = () => {
    alert('TikTok verification requires production Client Key. Coming soon.');
};

window.removePlatform = (event, type) => {
    if (event) event.stopPropagation();
    const slot = document.getElementById(`slot-${type}`);
    if (!slot) return;

    slot.classList.remove('active');
    slot.removeAttribute('data-verified-info');
    
    // Reset to Chill Mode text
    const status = slot.querySelector('.slot-status');
    if (status) status.textContent = 'Chill Mode';
};

function addVerifiedChannel(channel, platformType) {
    const slot = document.getElementById(`slot-${platformType}`);
    if (!slot) return;

    slot.classList.add('active');
    // Store metadata for saving
    slot.dataset.verifiedInfo = JSON.stringify({
        id: channel.id,
        title: channel.title,
        subCount: channel.subCount,
        thumbnail: channel.thumbnail
    });

    const titleEl = slot.querySelector('.slot-title');
    const statusEl = slot.querySelector('.slot-status');
    const iconImg = slot.querySelector('.slot-icon img');

    if (titleEl) titleEl.textContent = channel.title;
    if (statusEl) statusEl.textContent = `${formatCount(channel.subCount)} Subs`;
    if (iconImg && channel.thumbnail) iconImg.src = channel.thumbnail;
}

function formatCount(num) {
    const n = parseInt(num);
    if (isNaN(n)) return num;
    if (n >= 1000000) return (n/1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n/1000).toFixed(1) + 'K';
    return n;
}

// Global listener for OAuth popups
window.addEventListener('message', (event) => {
    if (event.data.type === 'TWITCH_VERIFIED') {
        addVerifiedChannel(event.data.channel, 'twitch');
    } else if (event.data.type === 'FACEBOOK_VERIFIED') {
        addVerifiedChannel(event.data.channel, 'facebook');
    } else if (event.data.type === 'TIKTOK_VERIFIED') {
        addVerifiedChannel(event.data.channel, 'tiktok');
    }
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
        name: document.getElementById('cfgNameInput').value,
        price: document.querySelector('.price-input').value,
        duration: document.querySelector('.time-input').value,
        unit: document.querySelector('.unit-select').value,
        tags: Array.from(document.querySelectorAll('.accepted-tag')).map(t => t.textContent.replace('×', '').trim()),
        platforms: Array.from(document.querySelectorAll('.platform-slot.active')).map(slot => {
            const info = JSON.parse(slot.dataset.verifiedInfo || '{}');
            const platformType = slot.id.replace('slot-', '');
            return {
                url: info.thumbnail || slot.querySelector('.slot-icon img').src,
                verified: true,
                ytId: info.id || null,
                subCount: info.subCount || 0,
                title: info.title || slot.querySelector('.slot-title').textContent,
                platform: platformType
            };
        }),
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