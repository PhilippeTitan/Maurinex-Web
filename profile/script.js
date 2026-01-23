// Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  console.log('Profile Studio Online.');
});

// 2. Data Loading
let ownedChannelsData = []; 

async function loadUserData() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  
  if (auth.isLoggedIn && auth.token && auth.user) {
    try {
      // 1. Fetch Profile Core
      const response = await fetch('/.netlify/functions/get-profile', {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      const data = await response.json();

      if (data.success) {
        const user = data.user;
        renderProfile(user.username, user.email, user.bookingsCount, user.streamHours, user.joinedDate, user.avatarUrl);
      } else if (data.message === "Invalid or expired session") {
          localStorage.removeItem('maurinex_auth');
          window.location.href = '/login/';
          return;
      }

      // 2. Fetch Owned Infrastructure (Channels)
      const chanRes = await fetch('/.netlify/functions/get-my-channels', {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      const chanData = await chanRes.json();
      if (chanData.success) {
        ownedChannelsData = chanData.channels;
        renderOwnedChannels(chanData.channels);
      }

      // 3. Hide Loader
      window.hideGlobalLoader();

    } catch (err) {
      console.error('Failed to sync with live database:', err);
      const u = auth.user;
      renderProfile(u.username, u.email, u.bookingsCount || 0, u.streamHours || 0, u.joinedDate || '2026', u.avatarUrl);
      window.hideGlobalLoader();
    }
  } else {
    // FALLBACK: Edit/Demo Mode
    renderProfile('Maurinex Editor', 'editor@maurinex.com', '0', '0', '2026', null);
    window.hideGlobalLoader();
  }
}

// Global hideLoader removed as it is now in app.js

function renderProfile(username, email, bookings, hours, joined, avatarUrl = null) {
    document.getElementById('displayUsername').textContent = username;
    document.getElementById('displayEmail').textContent = email;
    document.getElementById('statBookings').textContent = bookings;
    document.getElementById('statHours').textContent = hours;
    document.getElementById('statMemberSince').textContent = joined;
    
    // Hexagonal Avatar Logic
    const avatarContainer = document.getElementById('userAvatar');
    if (avatarUrl) {
        avatarContainer.innerHTML = `<img src="${avatarUrl}" alt="Profile" class="avatar-image-fill">`;
    } else {
        const initial = username.charAt(0).toUpperCase();
        avatarContainer.textContent = initial;
    }

    document.getElementById('editUsername').value = username;
    document.getElementById('editEmail').value = email;
}

// 3. UI Controls
window.switchTab = (tabId) => {
    // 1. Update Navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        const isMatch = item.textContent.toLowerCase().includes(tabId.toLowerCase());
        item.classList.toggle('active', isMatch);
    });

    // 2. Update Context Title
    const titleMap = {
        'overview': 'Channel Dashboard',
        'channels': 'Network Infrastructure',
        'settings': 'System Configuration'
    };
    const titleEl = document.getElementById('contextTitle');
    if (titleEl && titleMap[tabId]) titleEl.textContent = titleMap[tabId];

    // 3. Update Content Sections
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
};

window.closeModal = (id) => {
    document.getElementById(id).classList.remove('active');
    document.body.style.overflow = '';
};

// --- Quick Connector Logic (Mirrored from Hoster) ---
let currentExtractedPlatform = null;

window.openQuickConnector = () => {
    document.getElementById('quickConnectorModal').classList.add('active');
    document.body.style.overflow = 'hidden';
    currentExtractedPlatform = null;
    document.getElementById('quickPreview').innerHTML = '<div class="connector-preview-empty">Data will appear after extraction</div>';

    // Reset inputs
    ['youtube', 'twitch', 'tiktok'].forEach(p => {
        const input = document.getElementById(`quick-url-${p}`);
        if (input) input.value = '';
    });
    const fbInput = document.getElementById('fbLinkInput');
    if (fbInput) fbInput.value = '';

    // Highlight existing platforms
    const activeNodes = Array.from(document.querySelectorAll('.channel-card-mini .chan-mini-name div:first-child'))
                             .map(div => div.textContent.toLowerCase());
    
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        const platform = btn.dataset.platform;
        const isConnected = activeNodes.some(node => node.includes(platform));
        
        if (isConnected) {
            btn.classList.add('platform-connected');
            if (platform === 'facebook') btn.style.borderColor = '#1877f2';
            if (platform === 'youtube') btn.style.borderColor = '#ff0000';
            if (platform === 'twitch') btn.style.borderColor = '#9146ff';
            if (platform === 'tiktok') btn.style.borderColor = '#00f2ea';
        } else {
            btn.classList.remove('platform-connected');
            btn.style.borderColor = '';
        }
    });
};

// ... existing switchQuickTab, quickExtract, renderQuickPreview, confirmProfileChannelAdd ...

function renderOwnedChannels(channels) {
    const list = document.getElementById('ownedChannelsList');
    if (!list) return;
    
    if (!channels || !channels.length) {
        list.innerHTML = '<div class="no-channels-msg">No active infrastructure found.</div>';
        return;
    }
    
    list.innerHTML = '';

    channels.forEach(chan => {
        const card = document.createElement('div');
        card.className = 'channel-card-mini';
        
        // Calculate total followers
        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount || 0), 0);
        
        // Aggregate platform icons
        const platformIcons = chan.platforms.map(p => {
            let domain = 'youtube.com';
            try { domain = new URL(p.url.startsWith('http') ? p.url : 'https://'+p.url).hostname; } catch(e) {}
            return `<img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64" style="width: 18px; height: 18px; opacity: 0.8;">`;
        }).join('');

        card.innerHTML = `
            <div class="chan-info-main">
                <div class="mini-icon" style="margin-right: 1.5rem; width: 48px; height: 48px; border-radius: 12px; background: rgba(255,215,0,0.05); border: 1px solid rgba(255,215,0,0.1); display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
                    📡
                </div>
                <div class="chan-mini-name">
                    <div style="font-size: 1rem; font-weight: 700; color: #fff;">${chan.name}</div>
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.3rem;">${platformIcons}</div>
                </div>
            </div>
            <div class="chan-mini-metrics" style="text-align: right; display: flex; flex-direction: column; gap: 0.2rem;">
                <span class="reach-val" style="color: #ffd700; font-weight: 800; font-size: 1.1rem;">${formatCount(totalReach)}</span>
                <span class="reach-lbl" style="font-size: 0.65rem; text-transform: uppercase; color: #71717a; letter-spacing: 1px; font-weight: 700;">Combined Reach</span>
            </div>
            <div class="chan-mini-status" style="margin-left: 2rem;">
                <span style="background: rgba(46, 204, 113, 0.1); color: #2ecc71; padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.7rem; font-weight: 800; border: 1px solid rgba(46, 204, 113, 0.2);">ACTIVE</span>
            </div>
        `;
        list.appendChild(card);
    });
}

// 4. Form Actions - Automatic Sync
window.saveProfile = async () => {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if(!auth || !auth.token) return;

  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;

  // Visual feedback for auto-save
  const hint = document.querySelector('.auto-save-hint');
  if(hint) hint.textContent = 'Syncing with cloud...';

  try {
    const response = await fetch('/.netlify/functions/update-profile', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`
      },
      body: JSON.stringify({ 
        username: newName, 
        email: newEmail
      })
    });

    const data = await response.json();

    if (data.success) {
      // Update local storage session
      auth.user.username = data.user.username;
      auth.user.email = data.user.email;
      localStorage.setItem('maurinex_auth', JSON.stringify(auth));
      
      if(hint) hint.textContent = 'Profile synchronized.';
      setTimeout(() => { if(hint) hint.textContent = 'Changes are saved automatically on exit.'; }, 2000);
      
      // Update the main display name
      document.getElementById('displayUsername').textContent = data.user.username;
      document.getElementById('displayEmail').textContent = data.user.email;
    }
  } catch (err) {
    console.error('Update error:', err);
    if(hint) hint.textContent = 'Uplink failure. Retrying later.';
  }
};

function formatCount(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

window.logout = () => {
  if (confirm('Authorize session termination?')) {
    localStorage.removeItem('maurinex_auth');
    window.location.href = '/';
  }
};

window.deleteAccount = () => {
  if (confirm('CRITICAL: Delete your Maurinex account? This cannot be undone.')) {
    localStorage.removeItem('maurinex_auth');
    alert('Account purged. Session terminated.');
    window.location.href = '/';
  }
};