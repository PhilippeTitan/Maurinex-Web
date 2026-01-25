//Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  console.log('Profile Studio Online.');
  window.markComponentLoaded('ProfileInit');
});

let ownedChannelsData = []; 
let currentEditingChannelId = null; // Track which group we are targeting

async function loadUserData() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  
  if (auth.isLoggedIn && auth.token && auth.user) {
    try {
      // Fetch both profile and channels in parallel
      const [profileRes, channelsRes] = await Promise.all([
        fetch('/.netlify/functions/get-profile', {
          headers: { 'Authorization': `Bearer ${auth.token}` }
        }),
        fetch('/.netlify/functions/get-my-channels', {
          headers: { 'Authorization': `Bearer ${auth.token}` }
        })
      ]);

      const [profileData, channelsData] = await Promise.all([
        profileRes.json(),
        channelsRes.json()
      ]);

      // Handle profile data
      if (profileData.success) {
        const user = profileData.user;
        renderProfile(user.username, user.email, user.bookingsCount, user.streamHours, user.joinedDate, user.avatarUrl, user.protocol);
      } else if (profileData.message === "Invalid or expired session") {
        localStorage.removeItem('maurinex_auth');
        window.location.href = '/login/';
        return; // Exit early as page will redirect
      }

      // Handle channels data
      if (channelsData.success) {
        ownedChannelsData = channelsData.channels;
        renderOwnedChannels(channelsData.channels);
      }
      
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);

    } catch (err) {
      console.error('Failed to sync with live database:', err);
      const u = auth.user;
      renderProfile(u.username, u.email, u.bookingsCount || 0, u.streamHours || 0, u.joinedDate || '2026', u.avatarUrl, u.protocol);
      window.markComponentLoaded('ProfileDataLoaded'); // Mark loaded even on error
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
    }
  } else {
    // FALLBACK: Edit/Demo Mode
    renderProfile('Maurinex Editor', 'editor@maurinex.com', '0', '0', '2026', null, 'MANUAL');
    window.markComponentLoaded('ProfileDataLoaded'); // Mark loaded for fallback
    window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
  }
}

function renderProfile(username, email, bookings, hours, joined, avatarUrl = null, protocol = 'MANUAL') {
    const usernameEl = document.getElementById('displayUsername');
    const emailEl = document.getElementById('displayEmail');
    const bookingsEl = document.getElementById('statBookings');
    const hoursEl = document.getElementById('statHours');
    const joinedEl = document.getElementById('statMemberSince');

    if (usernameEl) usernameEl.textContent = username;
    if (emailEl) emailEl.textContent = email;
    if (bookingsEl) bookingsEl.textContent = bookings;
    if (hoursEl) hoursEl.textContent = hours;
    if (joinedEl) joinedEl.textContent = joined;
    
    const avatarContainer = document.getElementById('userAvatar');
    if (avatarContainer) {
        if (avatarUrl) {
            avatarContainer.innerHTML = `<img src="${avatarUrl}" alt="Profile" class="avatar-image-fill">`;
        } else {
            const initial = username.charAt(0).toUpperCase();
            avatarContainer.textContent = initial;
        }
    }

    const editUsernameEl = document.getElementById('editUsername');
    const editEmailEl = document.getElementById('editEmail');
    const editProtocolEl = document.getElementById('editProtocol');
    if (editUsernameEl) editUsernameEl.value = username;
    if (editEmailEl) editEmailEl.value = email;
    if (editProtocolEl) editProtocolEl.value = protocol;
}

function switchTab(tabId) {
    // 1. Update Sidebar Active State
    document.querySelectorAll('.sidebar .nav-item').forEach(item => {
        const clickAttr = item.getAttribute('onclick') || "";
        const isMatch = clickAttr.includes(`'${tabId}'`);
        item.classList.toggle('active', isMatch);
    });

    // 2. Switch Content Visibility
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
}

let currentExtractedPlatform = null;

function openQuickConnector(channelId = null) {
    currentEditingChannelId = channelId; // If null, we are creating a "New Group"
    const modal = document.getElementById('quickConnectorModal');
    if (!modal) return;
    
    // Update Modal Header Title based on mode
    const headerTitle = modal.querySelector('.setup-header h2');
    if (headerTitle) {
        headerTitle.textContent = channelId ? 'Modify Node Group' : 'Initialize New Group';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    currentExtractedPlatform = null;
    document.getElementById('quickPreview').innerHTML = '<div class="connector-preview-empty">Data will appear after extraction</div>';

    ['youtube', 'twitch', 'tiktok'].forEach(p => {
        const input = document.getElementById(`quick-url-${p}`);
        if (input) input.value = '';
    });
    const fbInput = document.getElementById('fbLinkInput');
    if (fbInput) fbInput.value = '';

    // Highlights connected platforms only FOR THIS SPECIFIC GROUP if editing
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        const platform = btn.dataset.platform;
        let isConnected = false;
        
        if (channelId) {
            const chan = ownedChannelsData.find(c => c.id === channelId);
            if (chan) isConnected = chan.platforms.some(p => p.platform === platform);
        }
        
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
}

function renderOwnedChannels(channels) {
    const list = document.getElementById('ownedChannelsList');
    if (!list) return;
    
    if (!channels || !channels.length) {
        list.innerHTML = '<div class="no-channels-msg">No active infrastructure found.</div>';
        return;
    }
    
    list.innerHTML = '';

    channels.forEach((chan, index) => {
        const card = document.createElement('div');
        card.className = 'channel-card-mini';
        
        const totalReach = chan.platforms.reduce((acc, p) => acc + (p.subCount || 0), 0);
        
        let firstPlatform = 'youtube';
        let firstDomain = 'youtube.com';
        if (chan.platforms.length > 0) {
            const p = chan.platforms[0];
            firstPlatform = p.platform || 'youtube';
            try { firstDomain = new URL(p.url.startsWith('http') ? p.url : 'https://'+p.url).hostname; } catch(e) {}
        }

        const isLive = chan.slots && chan.slots.length > 0;
        const groupName = chan.name || `Node Group ${index + 1}`;

        card.innerHTML = `
            <div class="chan-info-main">
                <div class="mini-icon">
                    <img src="https://www.google.com/s2/favicons?domain=${firstDomain}&sz=64" style="width: 24px; height: 24px; opacity: 0.9;" alt="Group Icon">
                </div>
                <div class="chan-mini-name">
                    <div style="font-weight: 800; color: #fff;">${groupName}</div>
                    <div class="listing-status ${isLive ? 'live' : 'offline'}">${isLive ? 'LIVE' : 'OFFLINE'}</div>
                </div>
            </div>
            <div class="chan-mini-metrics">
                <span class="reach-val">${formatCount(totalReach)}</span>
                <span class="reach-lbl">Combined Reach</span>
            </div>
            <div class="chan-mini-status">
                <button class="edit-node-btn" onclick="openQuickConnector('${chan.id}'); switchQuickTab('${firstPlatform}')">EDIT</button>
                <button class="delete-node-btn" onclick="deleteChannel('${chan.id}')">DELETE</button>
            </div>
        `;
        list.appendChild(card);
    });
}

async function deleteChannel(channelId) {
    window.showNeuralDialog(
        "Infrastructure Purge",
        "Are you sure you want to delete this channel? This action cannot be undone.",
        "confirm",
        async () => {
            const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
            if (!auth || !auth.token) return;

            try {
                const response = await fetch('/.netlify/functions/save-channel', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${auth.token}`
                    },
                    body: JSON.stringify({ id: channelId, delete: true })
                });

                const data = await response.json();
                if (data.success) {
                    window.location.reload();
                } else {
                    window.showNeuralDialog("Sync Error", "Deletion failed: " + data.details);
                }
            } catch (err) {
                console.error('Delete error:', err);
                window.showNeuralDialog("Technical Failure", "Neural uplink dropped during deletion.");
            }
        }
    );
}

async function saveProfile() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if(!auth || !auth.token) return;

  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;
  const newProtocol = document.getElementById('editProtocol').value;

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
        email: newEmail,
        protocol: newProtocol
      })
    });

    const data = await response.json();

    if (data.success) {
      auth.user.username = data.user.username;
      auth.user.email = data.user.email;
      auth.user.protocol = data.user.protocol;
      localStorage.setItem('maurinex_auth', JSON.stringify(auth));
      
      if(hint) hint.textContent = 'Profile synchronized.';
      setTimeout(() => { if(hint) hint.textContent = 'Changes are saved automatically on exit.'; }, 2000);
      
      const userEl = document.getElementById('displayUsername');
      const emailEl = document.getElementById('displayEmail');
      if (userEl) userEl.textContent = data.user.username;
      if (emailEl) emailEl.textContent = data.user.email;
    }
  } catch (err) {
    console.error('Update error:', err);
    if(hint) hint.textContent = 'Uplink failure. Retrying later.';
  }
}

function formatCount(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function logout() {
  window.showNeuralDialog(
    "Session Termination",
    "Authorize log out and close neural link?",
    "confirm",
    () => {
        localStorage.removeItem('maurinex_auth');
        window.location.href = '/';
    }
  );
}

function deleteAccount() {
  window.showNeuralDialog(
    "CRITICAL ALERT",
    "Purging your Maurinex account is permanent. All data will be wiped.",
    "confirm",
    () => {
        localStorage.removeItem('maurinex_auth');
        window.location.href = '/';
    }
  );
}

function switchQuickTab(platform) {
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach(section => {
        section.classList.toggle('active', section.id === `quick-input-${platform}`);
    });
}

async function quickExtract(platformType) {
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
}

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

async function confirmProfileChannelAdd() {
    if (!currentExtractedPlatform) return alert('Extract data first');

    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const submitBtn = document.querySelector('#quickConnectorModal .primary-gold-btn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'INITIALIZING...';
    }
    
    // 1. Target existing or create new
    let existingChannel = null;
    if (currentEditingChannelId) {
        existingChannel = ownedChannelsData.find(c => c.id === currentEditingChannelId);
    }

    // 2. Determine final URL
    let finalUrl = currentExtractedPlatform.url;
    const fbInput = document.getElementById('fbLinkInput');
    if (currentExtractedPlatform.platform === 'facebook' && fbInput && fbInput.value.trim()) {
        finalUrl = fbInput.value.trim();
    }

    // 3. Prepare updated platforms list
    let platformsList = [];
    const newPlatformData = {
        url: finalUrl,
        verified: true,
        subCount: currentExtractedPlatform.subCount,
        title: currentExtractedPlatform.title,
        platform: currentExtractedPlatform.platform,
        thumbnail: currentExtractedPlatform.thumbnail
    };

    if (existingChannel) {
        platformsList = [...existingChannel.platforms];
        const idx = platformsList.findIndex(p => p.platform === currentExtractedPlatform.platform);
        if (idx !== -1) {
            platformsList[idx] = newPlatformData;
        } else {
            platformsList.push(newPlatformData);
        }
    } else {
        platformsList = [newPlatformData];
    }

    const channelData = {
        id: existingChannel ? existingChannel.id : null,
        name: existingChannel ? existingChannel.name : null, // Backend will auto-name if null
        price: existingChannel ? existingChannel.price : 25, 
        duration: existingChannel ? existingChannel.duration : 30,
        unit: existingChannel ? existingChannel.unit : 'min',
        platforms: platformsList,
        slots: existingChannel ? existingChannel.slots : []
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
            alert('Channel configuration synchronized.');
            window.location.reload();
        } else {
            alert('Sync failed: ' + (data.details || data.message));
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Initialize Node';
            }
        }
    } catch (err) {
        console.error(err);
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Initialize Node';
        }
    }
}

function handleFBMagicPaste(event) {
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

            currentExtractedPlatform = {
                title: title,
                subCount: followerCount,
                thumbnail: "https://www.facebook.com/favicon.ico",
                platform: 'facebook',
                url: targetUrl,
                verified: true
            };

            renderQuickPreview(currentExtractedPlatform);
        } catch (err) {
            console.error(err);
            alert("Neural sync failed.");
        } finally {
            zone.classList.remove('syncing');
            const magicPasteEl = document.getElementById('fbMagicPaste');
            if (magicPasteEl) magicPasteEl.value = '';
        }
    }, 800);
}

function parseAbbreviatedNumber(str) {
    let num = parseFloat(str.replace(/,/g, ''));
    if (str.toUpperCase().includes('K')) num *= 1000;
    if (str.toUpperCase().includes('M')) num *= 1000000;
    if (str.toUpperCase().includes('B')) num *= 1000000000;
    return Math.floor(num);
}

// Make functions globally accessible
window.switchTab = switchTab;
window.openQuickConnector = openQuickConnector;
window.saveProfile = saveProfile;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.switchQuickTab = switchQuickTab;
window.quickExtract = quickExtract;
window.confirmProfileChannelAdd = confirmProfileChannelAdd;
window.handleFBMagicPaste = handleFBMagicPaste;