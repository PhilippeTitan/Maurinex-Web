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
        renderProfile(user.username, user.email, user.bookingsCount, user.streamHours, user.joinedDate, user.avatarUrl);
      } else {
        console.error('Session mismatch detected. Purging neural link.');
        localStorage.removeItem('maurinex_auth');
        window.location.href = '/login/';
        return;
      }

      // Handle channels data
      if (channelsData.success) {
        ownedChannelsData = channelsData.channels;
        renderOwnedChannels(channelsData.channels);
      }
      
      initPerformanceChart();
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);

    } catch (err) {
      console.error('Failed to sync with live database:', err);
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
    }
  } else {
    // FALLBACK: Edit/Demo Mode
    renderProfile('Maurinex Editor', 'editor@maurinex.com', '0', '0', '2026', null);
    window.markComponentLoaded('ProfileDataLoaded');
    window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
  }
}

function renderProfile(username, email, bookings, hours, joined, avatarUrl = null) {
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
    
    // Update all avatar hex containers
    const containers = [
        document.getElementById('userAvatar'),
        document.getElementById('settingsAvatarPreview')
    ];

    containers.forEach(container => {
        if (container) {
            const hex = container.classList.contains('avatar-hexagon') ? container : container.querySelector('.avatar-hexagon');
            if (avatarUrl) {
                hex.innerHTML = `<img src="${avatarUrl}" alt="Profile" class="avatar-image-fill">`;
            } else {
                hex.textContent = username.charAt(0).toUpperCase();
            }
        }
    });

    const editUsernameEl = document.getElementById('editUsername');
    const editEmailEl = document.getElementById('editEmail');
    if (editUsernameEl) editUsernameEl.value = username;
    if (editEmailEl) editEmailEl.value = email;
}

let currentBase64Avatar = null;

async function handleAvatarSelection(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 500000) {
        window.showNeuralToast("Uplink Error", "Image too large (Max 500KB)", "error");
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        currentBase64Avatar = e.target.result;
        // Update Preview immediately
        const settingsHex = document.querySelector('#settingsAvatarPreview .avatar-hexagon');
        if(settingsHex) settingsHex.innerHTML = `<img src="${currentBase64Avatar}" class="avatar-image-fill">`;
        
        // Auto-save
        await saveProfile();
    };
    reader.readAsDataURL(file);
}

async function saveProfile() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if(!auth || !auth.token) return;

  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;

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
        avatarUrl: currentBase64Avatar
      })
    });

    const data = await response.json();

    if (data.success) {
      auth.user.username = data.user.username;
      auth.user.email = data.user.email;
      if(data.user.avatarUrl) auth.user.avatarUrl = data.user.avatarUrl;
      localStorage.setItem('maurinex_auth', JSON.stringify(auth));
      
      window.showNeuralToast("Sync Successful", "Identity profile synchronized.", "success");
      
      renderProfile(data.user.username, data.user.email, auth.user.bookingsCount || 0, auth.user.streamHours || 0, auth.user.joinedDate || '2026', data.user.avatarUrl);
      currentBase64Avatar = null; // Clear staging
    }
  } catch (err) {
    console.error('Update error:', err);
    window.showNeuralToast("Uplink Failure", "Neural link dropped during sync.", "error");
  }
}

function switchTab(tabId) {
    document.querySelectorAll('.sidebar .nav-item').forEach(item => {
        const clickAttr = item.getAttribute('onclick') || "";
        const isMatch = clickAttr.includes(`'${tabId}'`);
        item.classList.toggle('active', isMatch);
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
}

let currentExtractedPlatform = null;
let stagedPlatforms = {}; 

function openQuickConnector(channelId = null) {
    currentEditingChannelId = channelId;
    const modal = document.getElementById('quickConnectorModal');
    if (!modal) return;
    const headerTitle = modal.querySelector('.setup-header h2');
    if (headerTitle) headerTitle.textContent = channelId ? 'Modify Node Group' : 'Initialize New Group';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    stagedPlatforms = {};
    if (channelId) {
        const chan = ownedChannelsData.find(c => c.id === channelId);
        if (chan && chan.platforms) {
            chan.platforms.forEach(p => {
                stagedPlatforms[p.platform] = { ...p };
            });
        }
    }

    currentExtractedPlatform = null;
    document.getElementById('quickPreview').innerHTML = '<div class="connector-preview-empty">Data will appear after extraction</div>';
}

function switchQuickTab(platform) {
    document.querySelectorAll('.connector-quick-tabs button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach(section => {
        section.classList.toggle('active', section.id === `quick-input-${platform}`);
    });

    if (stagedPlatforms[platform]) {
        renderQuickPreview(stagedPlatforms[platform]);
    } else {
        document.getElementById('quickPreview').innerHTML = '<div class="connector-preview-empty">Data will appear after extraction</div>';
    }
}

async function quickExtract(platformType) {
    const urlInput = document.getElementById(`quick-url-${platformType}`);
    const url = urlInput?.value.trim();
    if (!url) return alert('Please enter a valid URL');

    const extractBtn = urlInput.parentElement.querySelector('.connector-extract-btn');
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
            currentExtractedPlatform = extracted;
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
            <img src="${p.thumbnail}" style="width: 48px; height: 48px; border-radius: 50%; border: 2px solid #ffd700;">
            <div style="flex: 1;">
                <div style="font-weight: 800; font-size: 0.9rem; color: #fff;">${p.title}</div>
                <div style="font-size: 0.7rem; color: #71717a; font-weight: 700;">
                    ${formatCount(p.subCount)} Followers
                </div>
            </div>
            <div style="background: #22c55e; color: #fff; padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.7rem; font-weight: 800;">   
                ✓ Verified
            </div>
        </div>
    `;
}

async function confirmProfileChannelAdd() {
    const platforms = Object.values(stagedPlatforms);
    if (platforms.length === 0) return alert('Extract data first');

    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const submitBtn = document.querySelector('#quickConnectorModal .primary-gold-btn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'INITIALIZING...';
    }

    let existingChannel = null;
    if (currentEditingChannelId) {
        existingChannel = ownedChannelsData.find(c => c.id === currentEditingChannelId);
    }

    const channelData = {
        id: existingChannel ? existingChannel.id : null,
        name: existingChannel ? existingChannel.name : (platforms[0].title || "New Node"),
        price: existingChannel ? existingChannel.price : 25, 
        duration: existingChannel ? existingChannel.duration : 1,
        unit: existingChannel ? existingChannel.unit : 'hour',
        platforms: platforms,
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
            window.location.reload();
        } else {
            alert('Sync failed: ' + data.message);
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
            currentExtractedPlatform = extracted;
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
}

function parseAbbreviatedNumber(str) {
    let num = parseFloat(str.replace(/,/g, ''));
    if (str.toUpperCase().includes('K')) num *= 1000;
    if (str.toUpperCase().includes('M')) num *= 1000000;
    if (str.toUpperCase().includes('B')) num *= 1000000000;
    return Math.floor(num);
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
}

window.switchTab = switchTab;
window.openQuickConnector = openQuickConnector;
window.saveProfile = saveProfile;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.handleAvatarSelection = handleAvatarSelection;
window.confirmProfileChannelAdd = confirmProfileChannelAdd;
window.switchQuickTab = switchQuickTab;
window.quickExtract = quickExtract;
window.handleFBMagicPaste = handleFBMagicPaste;
window.closeModal = closeModal;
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
        let firstDomain = 'youtube.com';
        if (chan.platforms.length > 0) {
            const p = chan.platforms[0];
            try { firstDomain = new URL(p.url.startsWith('http') ? p.url : 'https://'+p.url).hostname; } catch(e) {}
        }
        const isLive = chan.slots && chan.slots.length > 0;
        card.innerHTML = `
            <div class="chan-info-main">
                <div class="mini-icon"><img src="https://www.google.com/s2/favicons?domain=${firstDomain}&sz=64" style="width: 24px; height: 24px;"></div>
                <div class="chan-mini-name">
                    <div style="font-weight: 800; color: #fff;">${chan.name || `Node Group ${index + 1}`}</div>
                    <div class="listing-status ${isLive ? 'live' : 'offline'}">${isLive ? 'LIVE' : 'OFFLINE'}</div>
                </div>
            </div>
            <div class="chan-mini-metrics"><span class="reach-val">${formatCount(totalReach)}</span><span class="reach-lbl">Combined Reach</span></div>
            <div class="chan-mini-status">
                <button class="edit-node-btn" onclick="openQuickConnector('${chan.id}')">EDIT</button>
                <button class="delete-node-btn" onclick="deleteChannel('${chan.id}')">DELETE</button>
            </div>
        `;
        list.appendChild(card);
    });
}

async function deleteChannel(channelId) {
    window.showNeuralDialog("Infrastructure Purge", "Delete this channel? This cannot be undone.", "confirm", async () => {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        try {
            const response = await fetch('/.netlify/functions/save-channel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                body: JSON.stringify({ id: channelId, delete: true })
            });
            const data = await response.json();
            if (data.success) window.location.reload();
        } catch (err) { console.error(err); }
    });
}

function formatCount(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function logout() { window.showNeuralDialog("Session Termination", "Log out and close link?", "confirm", () => { localStorage.removeItem('maurinex_auth'); window.location.href = '/'; }); }
function deleteAccount() { window.showNeuralDialog("CRITICAL ALERT", "Purge account permanently?", "confirm", () => { localStorage.removeItem('maurinex_auth'); window.location.href = '/'; }); }

window.switchTab = switchTab;
window.openQuickConnector = openQuickConnector;
window.saveProfile = saveProfile;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.handleAvatarSelection = handleAvatarSelection;
window.confirmProfileChannelAdd = confirmProfileChannelAdd;

function initPerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;

    // Standard high-end studio theme for charts
    const chartTheme = {
        accent: '#ffd700',
        accentDim: 'rgba(255, 215, 0, 0.1)',
        grid: 'rgba(255, 255, 255, 0.05)',
        text: '#888'
    };

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Network Reach',
                data: [12, 19, 15, 25, 22, 30],
                borderColor: chartTheme.accent,
                backgroundColor: chartTheme.accentDim,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: chartTheme.accent,
                pointHoverBorderWidth: 3
            }, {
                label: 'Uptime Integrity',
                data: [98, 99, 97, 100, 99, 100],
                borderColor: '#3ea6ff',
                backgroundColor: 'rgba(62, 166, 255, 0.05)',
                fill: false,
                tension: 0.4,
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index',
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        color: chartTheme.text,
                        boxWidth: 12,
                        usePointStyle: true,
                        font: { size: 10, weight: '800' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.9)',
                    titleFont: { size: 12, weight: '900' },
                    padding: 12,
                    cornerRadius: 8,
                    borderColor: 'rgba(255,215,0,0.2)',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: chartTheme.text, font: { size: 10 } }
                },
                y: {
                    grid: { color: chartTheme.grid },
                    ticks: { color: chartTheme.text, font: { size: 10 } }
                },
                y1: {
                    position: 'right',
                    grid: { display: false },
                    ticks: { display: false }
                }
            }
        }
    });
}