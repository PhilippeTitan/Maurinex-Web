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
        window.hideGlobalLoader();
    } catch (err) {
        console.error('Fetch error:', err);
        window.hideGlobalLoader();
    }
}

// Global hideLoader removed as it is now in app.js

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
                    </div>`;
            } catch(e) { return ''; }
        }).join('');

        // Calculate total reach
        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount) : 0), 0);
        const reachText = totalReach > 0 ? formatCount(totalReach) : '0';

        card.innerHTML = `
            <div class="status-badge ${chan.status.toLowerCase()}">${chan.status}</div>
            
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

    grid.appendChild(addBtn);
}

window.switchHosterView = (viewId) => {
    // 1. Update Sidebar Active State
    document.querySelectorAll('.sidebar .nav-item').forEach(btn => {
        btn.classList.remove('active');
        const label = btn.querySelector('.nav-label').textContent.toLowerCase();
        if (viewId === 'management' && label.includes('channels')) btn.classList.add('active');
        if (viewId === 'requests' && label.includes('requests')) btn.classList.add('active');
    });

    // 2. Update Top Bar Title
    const titleEl = document.getElementById('hosterContextTitle');
    if (titleEl) {
        if (viewId === 'management') titleEl.textContent = 'Hoster Cockpit';
        if (viewId === 'requests') titleEl.textContent = 'Mission Requests';
        if (viewId === 'editor') titleEl.textContent = 'Node Configuration';
    }

    // 3. Update Views
    document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
    const target = document.getElementById(`${viewId}View`);
    if(target) target.classList.add('active');
};

window.toggleInboxDropdown = (force) => {
    const dropdown = document.getElementById('inboxDropdown');
    const trigger = document.querySelector('.inbox-trigger');
    
    if (force === false) {
        dropdown.classList.remove('active');
        trigger.classList.remove('active');
        return;
    }
    
    const isActive = dropdown.classList.toggle('active');
    trigger.classList.toggle('active', isActive);
};

// Close dropdown on outside click
document.addEventListener('click', (e) => {
    const wrapper = document.querySelector('.inbox-dropdown-wrapper');
    if (wrapper && !wrapper.contains(e.target)) {
        window.toggleInboxDropdown(false);
    }
});

let isCreatingNewChannel = false; 

// Modal Controls
window.closeModal = (id) => {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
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
    connectedPlatforms = [];
    renderPlatformGrid();
    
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
      iconBox.innerHTML = (user.username || 'M').charAt(0).toUpperCase();
      iconBox.style.fontWeight = '900';
      iconBox.style.color = '#ffd700';
      iconBox.style.display = 'flex';
      iconBox.style.alignItems = 'center';
      iconBox.style.justifyContent = 'center';
      iconBox.style.fontSize = '2rem';
  }

  const dummyModal = document.getElementById('hostConfigModal');
  dummyModal.dataset.channelId = channelId || "";
  
  // If editing existing, populate inputs
  if (fullData) {
      document.querySelector('.price-input').value = Math.round(fullData.price);
      document.querySelector('.time-input').value = fullData.duration;
      document.querySelector('.unit-select').value = fullData.unit;
      
      // Populate platforms
      connectedPlatforms = [];
      if (fullData.platforms) {
          fullData.platforms.forEach(p => {
              if (p.verified) {
                connectedPlatforms.push({
                    id: p.ytId,
                    subCount: p.subCount,
                    title: p.title,
                    thumbnail: p.url,
                    url: p.url,
                    platform: p.platform || 'youtube',
                    verified: true
                });
              }
          });
      }
      renderPlatformGrid();
  } else {
    // New channel
    connectedPlatforms = [];
    renderPlatformGrid();
  }

  generateEditableScheduler(fullData ? fullData.slots : null);
  
  // Switch to Editor View
  switchHosterView('editor');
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


// --- REVAMPED PLATFORM CONNECTOR LOGIC ---

let currentExtractedPlatform = null;
let connectedPlatforms = [];

// Open the quick connector modal
window.openQuickConnector = () => {
  const modal = document.getElementById('quickConnectorModal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  
  // Clear inputs
  ['youtube', 'twitch', 'facebook', 'tiktok'].forEach(p => {
    const input = document.getElementById(`quick-url-${p}`);
    if (input) input.value = '';
  });
  
  // Clear preview
  document.getElementById('quickPreview').innerHTML = '<div class="connector-preview-empty">Extracted platform data will appear here</div>';
  currentExtractedPlatform = null;
};

// Switch between platform tabs
window.switchQuickTab = (platform) => {
  // Update tab buttons
  document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.platform === platform);
  });
  
  // Update input sections
  document.querySelectorAll('.connector-input-section').forEach(section => {
    section.classList.toggle('active', section.id === `quick-input-${platform}`);
  });
};

// Extract platform info
window.quickExtract = async (platformType) => {
  const urlInput = document.getElementById(`quick-url-${platformType}`);
  const url = urlInput?.value.trim();
  
  if (!url) {
    alert('Please enter a valid URL');
    return;
  }

  const extractBtn = urlInput.parentElement.querySelector('.connector-extract-btn');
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
      currentExtractedPlatform = {
        ...data.channel,
        platform: platformType,
        url: url,
        verified: true
      };
      renderQuickPreview(currentExtractedPlatform);
    } else {
      alert('Extraction failed: ' + data.message);
    }
  } catch (err) {
    console.error('Extraction error:', err);
    alert('Failed to extract platform data');
  } finally {
    extractBtn.textContent = originalText;
    extractBtn.disabled = false;
  }
};

// Render preview of extracted platform
function renderQuickPreview(platform) {
  const preview = document.getElementById('quickPreview');
  const label = (platform.platform === 'youtube') ? 'subscribers' : 'followers';
  
  preview.innerHTML = `
    <div style="display: flex; align-items: center; gap: 1rem; width: 100%;">
      <img src="${platform.thumbnail}" 
           style="width: 48px; height: 48px; border-radius: 50%; border: 2px solid #ffd700;" 
           alt="${platform.platform}">
      <div style="flex: 1;">
        <div style="font-weight: 800; font-size: 0.9rem; color: #fff;">${platform.title}</div>
        <div style="font-size: 0.7rem; color: #71717a; font-weight: 700;">
          ${formatCount(platform.subCount)} ${label}
        </div>
      </div>
      <div style="background: #22c55e; color: #fff; padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.7rem; font-weight: 800;">
        ✓ Verified
      </div>
    </div>
  `;
}

// Confirm and add platform to grid
window.confirmQuickAdd = () => {
  if (!currentExtractedPlatform) {
    alert('Please extract a platform first');
    return;
  }
  
  const submitBtn = document.querySelector('#quickConnectorModal .primary-gold-btn');
  if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'LINKING...';
  }

  // Add to connected platforms array
  const existing = connectedPlatforms.findIndex(p => p.platform === currentExtractedPlatform.platform);
  if (existing >= 0) {
    connectedPlatforms[existing] = currentExtractedPlatform;
  } else {
    connectedPlatforms.push(currentExtractedPlatform);
  }
  
  // Re-render grid
  renderPlatformGrid();
  
  // Close modal
  closeModal('quickConnectorModal');
  currentExtractedPlatform = null;

  if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Initialise Link';
  }
};

// Render the platform grid
function renderPlatformGrid() {
  const grid = document.getElementById('platformsCompactGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  // Render connected platforms
  connectedPlatforms.forEach((platform, index) => {
    const slot = document.createElement('div');
    slot.className = 'platform-slot filled';
    const label = (platform.platform === 'youtube') ? 'subs' : 'followers';
    slot.title = `${platform.title} (${formatCount(platform.subCount)} ${label})`;
    
    slot.innerHTML = `
      <span class="platform-remove-x" onclick="removePlatformSlot(${index})">×</span>
      <img src="${platform.thumbnail}" alt="${platform.platform}">
      <span class="platform-verified-badge">✓</span>
    `;
    
    grid.appendChild(slot);
  });
  
  // Fill remaining slots with empty ones
  const remaining = 4 - connectedPlatforms.length;
  for (let i = 0; i < remaining; i++) {
    const slot = document.createElement('div');
    slot.className = 'platform-slot empty';
    slot.onclick = openQuickConnector;
    slot.innerHTML = '<span class="platform-slot-icon">+</span>';
    grid.appendChild(slot);
  }
}

// Remove platform from grid
window.removePlatformSlot = (index) => {
  connectedPlatforms.splice(index, 1);
  renderPlatformGrid();
};

// --- MAGIC SYNC LOGIC ---

window.launchFacebookPortal = () => {
  // Opening /me or /profile.php usually redirects to the user's own profile
  window.open('https://www.facebook.com/me', '_blank');
  
  // Prompt for the URL to store in the DB
  setTimeout(() => {
    const url = prompt("Please paste your Facebook Profile URL here (from the address bar):", "https://www.facebook.com/...");
    if (url) {
      document.getElementById('fbLinkInput').value = url;
    }
  }, 1000);
};

window.handleFBMagicPaste = (event) => {
  const zone = document.getElementById('fbSyncZone');
  zone.classList.add('syncing');
  
  const text = (event.clipboardData || window.clipboardData).getData('text');
  
  setTimeout(() => {
    try {
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      
      // 1. Find the Followers line index
      const followIdx = lines.findIndex(l => l.toLowerCase().match(/([0-9.,KMB]+)\s+(followers|suivis|abonnés)/i));
      
      let followerCount = 0;
      let title = "Facebook User";

      if (followIdx !== -1) {
        // Extract count
        const match = lines[followIdx].match(/([0-9.,KMB]+)/i);
        followerCount = match ? parseAbbreviatedNumber(match[1]) : 0;
        
        // The line ABOVE the followers is almost always the Profile Name
        if (followIdx > 0) {
          title = lines[followIdx - 1];
        }
      } else {
        // Fallback: search for first meaningful line
        for(let line of lines) {
          if (!line.toLowerCase().includes("facebook") && 
              !["home", "friends", "videos", "marketplace", "log in", "sign up"].includes(line.toLowerCase())) {
            title = line;
            break;
          }
        }
      }

      // Final clean for title (remove "Profile photo of" if it slipped in)
      title = title.replace(/Profile photo of /i, "");

      // Get URL from the visible input, or fallback to generic
      const targetUrl = document.getElementById('fbLinkInput').value || "https://facebook.com";

      currentExtractedPlatform = {
        title: title,
        subCount: followerCount,
        thumbnail: "https://www.facebook.com/favicon.ico",
        platform: 'facebook',
        url: targetUrl,
        verified: true
      };

      renderQuickPreview(currentExtractedPlatform);
      console.log("[MagicSync] Sync Successful:", title, followerCount);
      
    } catch (err) {
      console.error("[MagicSync] Analysis failed:", err);
      alert("Neural sync failed. Please ensure you copied the whole page (Ctrl+A).");
    } finally {
      zone.classList.remove('syncing');
      document.getElementById('fbMagicPaste').value = ''; // Clear textarea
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

// Helper to format subscriber counts
function formatCount(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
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
        platforms: connectedPlatforms.map(p => ({
            url: p.url,
            verified: true,
            ytId: p.id || null,
            subCount: p.subCount || 0,
            title: p.title || 'Channel',
            platform: p.platform || 'youtube'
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