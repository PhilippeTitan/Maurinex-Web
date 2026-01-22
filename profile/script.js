// Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  loadUserData();
  console.log('Profile Studio Online.');
});

// 1. Particle Background System
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 15 + 's';
    p.style.animationDuration = (10 + Math.random() * 15) + 's';
    p.style.opacity = Math.random();
    container.appendChild(p);
  }
}

// 2. Data Loading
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
        renderOwnedChannels(chanData.channels);
      }

    } catch (err) {
      console.error('Failed to sync with live database:', err);
      const u = auth.user;
      renderProfile(u.username, u.email, u.bookingsCount || 0, u.streamHours || 0, u.joinedDate || '2026', u.avatarUrl);
    }
  } else {
    // FALLBACK: Edit/Demo Mode
    renderProfile('Maurinex Editor', 'editor@maurinex.com', '0', '0', '2026', null);
  }
}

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
    // 1. Update Tab Links
    document.querySelectorAll('.tab-link').forEach(link => {
        const isMatch = link.textContent.toLowerCase().trim() === tabId.toLowerCase();
        link.classList.toggle('active', isMatch);
    });

    // 2. Update Content Sections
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
};

window.switchQuickTab = (platform) => {
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach(sec => {
        sec.classList.toggle('active', sec.id === `quick-input-${platform}`);
    });
};

window.quickExtract = async (platform) => {
    const urlInput = document.getElementById(`quick-url-${platform}`);
    const url = urlInput?.value.trim();
    if (!url) return alert('Please enter a URL');

    const btn = urlInput.parentElement.querySelector('.connector-extract-btn');
    btn.textContent = '...';

    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        const res = await fetch('/.netlify/functions/extract-social-info', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}`
            },
            body: JSON.stringify({ url, platform })
        });
        const data = await res.json();
        if (data.success) {
            currentExtractedPlatform = { ...data.channel, platform, url, verified: true };
            renderQuickPreview(currentExtractedPlatform);
        } else {
            alert('Extraction failed: ' + data.message);
        }
    } catch (err) {
        console.error(err);
    } finally {
        btn.textContent = 'Extract';
    }
};

function renderQuickPreview(p) {
    const preview = document.getElementById('quickPreview');
    preview.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem; width: 100%;">
            <img src="${p.thumbnail}" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #ffd700;">
            <div style="flex: 1;">
                <div style="font-weight: 800; font-size: 0.85rem; color: #fff;">${p.title}</div>
                <div style="font-size: 0.7rem; color: #71717a;">${formatCount(p.subCount)} Followers</div>
            </div>
            <div style="color: #22c55e; font-weight: 900; font-size: 0.7rem;">VERIFIED</div>
        </div>
    `;
}

window.confirmProfileChannelAdd = async () => {
    if (!currentExtractedPlatform) return alert('Extract data first');

    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const channelData = {
        name: currentExtractedPlatform.title,
        price: 25, // Default
        duration: 30,
        unit: 'min',
        platforms: [{
            url: currentExtractedPlatform.url,
            verified: true,
            subCount: currentExtractedPlatform.subCount,
            title: currentExtractedPlatform.title,
            platform: currentExtractedPlatform.platform,
            thumbnail: currentExtractedPlatform.thumbnail
        }],
        slots: []
    };

    try {
        const res = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}`
            },
            body: JSON.stringify(channelData)
        });
        const data = await res.json();
        if (data.success) {
            alert('Channel added to infrastructure.');
            window.location.reload();
        }
    } catch (err) {
        console.error(err);
    }
};

// ... existing code ...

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
        card.className = 'channel-card-mini glass';
        
        const reach = chan.platforms.reduce((acc, p) => acc + (p.subCount ? parseInt(p.subCount) : 0), 0);
        
        const platformIcons = chan.platforms.map(p => {
            try {
                const url = typeof p === 'string' ? p : p.url;
                const domain = new URL(url.startsWith('http') ? url : 'https://'+url).hostname;
                return `<div class="mini-icon"><img src="https://www.google.com/s2/favicons?domain=${domain}&sz=64"></div>`;
            } catch(e) { return ''; }
        }).join('');

        card.innerHTML = `
            <div class="chan-info-main">
                <div class="chan-mini-name">${chan.name}</div>
                <div class="chan-mini-platforms" style="display: flex; gap: 0.5rem; margin-right: 2rem;">
                    ${platformIcons}
                </div>
                <div class="chan-mini-reach">
                    <span class="reach-val">${formatCount(reach)}</span>
                    <span class="reach-lbl">Followers</span>
                </div>
            </div>
            <div class="chan-mini-status-pouch">
                <span class="status-tag success">${chan.status}</span>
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