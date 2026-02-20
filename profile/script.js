// Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  if (!auth.isLoggedIn) {
    window.location.href = '/login/';
    return;
  }

  loadUserData();
  console.log('Profile Studio Online.');
  window.markComponentLoaded('ProfileInit');
  
  // Bind Actions
  const editBtn = document.getElementById('editProfileBtn');
  if(editBtn) editBtn.onclick = () => openEditProfileModal();

  // Bind Stats Click
  const statBookings = document.getElementById('instaStatBookings');
  if(statBookings) statBookings.parentElement.onclick = () => openBookingsModal();

  const statMissions = document.getElementById('instaStatMissions');
  if(statMissions) statMissions.parentElement.onclick = () => openMissionsModal();

  const statChannels = document.getElementById('instaStatChannels');
  if(statChannels) statChannels.parentElement.onclick = () => openChannelsModal();
});

let ownedChannelsData = []; 
let currentEditingChannelId = null;
let stagedPlatforms = {};
let currentBase64Avatar = null;
let isLoadingUserData = false;
const PROFILE_CACHE_TTL_MS = 5 * 60 * 1000;

function profileCacheKey(auth) {
  const userId = auth && auth.user && auth.user.id ? String(auth.user.id) : 'guest';
  return `maurinex_profile_cache_${userId}`;
}

function readProfileCache(auth) {
  try {
    const raw = localStorage.getItem(profileCacheKey(auth));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function writeProfileCache(auth, payload) {
  try {
    localStorage.setItem(profileCacheKey(auth), JSON.stringify({
      ts: Date.now(),
      profileData: payload.profileData || null,
      channelsData: payload.channelsData || null,
      missionsData: payload.missionsData || null
    }));
  } catch (_) {}
}

function applyProfilePayload(auth, profileData, channelsData, missionsData) {
  if (channelsData && channelsData.success) {
    ownedChannelsData = channelsData.channels || [];
    renderOwnedChannels(ownedChannelsData);
  }

  if (profileData && profileData.success) {
    const user = profileData.user;
    renderProfile(user.username, user.email, user.bookingsCount, user.streamHours, user.joinedDate, user.avatarUrl);
  }

  if (missionsData && missionsData.success) {
    const missions = missionsData.missions || [];
    const contractMissions = missions.filter(m => String(m.category || '').toUpperCase() !== 'ONBOARDING');
    const missionsEl = document.getElementById('instaStatMissions');
    if (missionsEl) missionsEl.textContent = contractMissions.filter(m => m.status === 'APPROVED').length;
    renderSchedule(contractMissions);
    renderPartners(contractMissions);
  }
}

async function loadUserData() {
  if (isLoadingUserData) return;
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  
  if (auth.isLoggedIn && auth.token && auth.user) {
    // Paint immediately from local cache if available.
    const cached = readProfileCache(auth);
    if (cached) {
      applyProfilePayload(auth, cached.profileData, cached.channelsData, cached.missionsData);
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
      const cacheAge = Date.now() - Number(cached.ts || 0);
      if (cacheAge > 0 && cacheAge < PROFILE_CACHE_TTL_MS) return;
    }

    isLoadingUserData = true;
    try {
      const [profileRes, channelsRes, missionsRes] = await Promise.all([
        fetch('/.netlify/functions/get-profile', { headers: { 'Authorization': `Bearer ${auth.token}` } }),
        fetch('/.netlify/functions/get-my-channels', { headers: { 'Authorization': `Bearer ${auth.token}` } }),
        fetch('/.netlify/functions/get-my-missions', { headers: { 'Authorization': `Bearer ${auth.token}` } })
      ]);

      // Handle Authentication Failure / Missing Profile Data
      if (
        profileRes.status === 401 || profileRes.status === 404 ||
        channelsRes.status === 401 || channelsRes.status === 404 ||
        missionsRes.status === 401 || missionsRes.status === 404
      ) {
          console.error('Session expired. Purging neural link.');
          localStorage.removeItem('maurinex_auth');
          window.location.href = '/login/';
          return;
      }

      const profileData = await profileRes.json();
      const channelsData = await channelsRes.json();
      const missionsData = await missionsRes.json();
      applyProfilePayload(auth, profileData, channelsData, missionsData);
      writeProfileCache(auth, { profileData, channelsData, missionsData });
      
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);

    } catch (err) {
      console.error('Failed to sync:', err);
      window.markComponentLoaded('ProfileDataLoaded');
      window.markPageReady(['ProfileInit', 'ProfileDataLoaded']);
    } finally {
      isLoadingUserData = false;
    }
  } else {
    window.location.href = '/login/';
  }
}

function renderProfile(username, email, bookings, hours, joined, avatarUrl = null) {
    const usernameEl = document.getElementById('displayUsername');
    const emailEl = document.getElementById('displayEmail');
    
    const instaUsernameEl = document.getElementById('instaUsername');
    const instaHandleEl = document.getElementById('instaHandle');
    const instaBookingsEl = document.getElementById('instaStatBookings');
    const instaChannelsEl = document.getElementById('instaStatChannels');

    if (usernameEl) usernameEl.textContent = username;
    if (emailEl) emailEl.textContent = email;
    
    if (instaUsernameEl) instaUsernameEl.textContent = username;
    if (instaHandleEl) instaHandleEl.textContent = `@${username.toLowerCase().replace(/\s+/g, '_')}`;
    if (instaBookingsEl) instaBookingsEl.textContent = bookings || '0';
    
    if (instaChannelsEl) {
        instaChannelsEl.textContent = ownedChannelsData.length;
    }
    
    const containers = [
        document.getElementById('userAvatar'),
        document.getElementById('headerUserAvatar'),
        document.getElementById('settingsAvatarPreview')
    ];

    containers.forEach(container => {
        if (container) {
            const hex = container.classList.contains('avatar-hexagon') ? container : container.querySelector('.avatar-hexagon');
            if (avatarUrl) {
                hex.innerHTML = `<img src="${avatarUrl}" alt="Profile" class="avatar-image-fill">`;
            } else {
                hex.textContent = (username||'M').charAt(0).toUpperCase();
            }
        }
    });

    const editUsernameEl = document.getElementById('editUsername');
    const editEmailEl = document.getElementById('editEmail');
    if (editUsernameEl) editUsernameEl.value = username;
    if (editEmailEl) editEmailEl.value = email;
}

function renderSchedule(missions) {
    const container = document.getElementById('scheduleContainer');
    if (!container) return;

    const approvedMissions = missions.filter(m => m.status === 'APPROVED');
    if (approvedMissions.length === 0) {
        container.innerHTML = '<div style="padding: 3rem; text-align: center; color: #444;">No active technical windows scheduled.</div>';
        return;
    }

    let html = '<div class="schedule-mini-grid">';
    approvedMissions.forEach(m => {
        const slots = m.slots || [];
        slots.forEach(s => {
            html += `
                <div class="schedule-item-row">
                    <div class="sch-day">${s.day}</div>
                    <div class="sch-time">${s.start} - ${s.end}</div>
                    <div class="sch-target">@${m.streamer} ↔ @${m.hoster}</div>
                </div>
            `;
        });
    });
    html += '</div>';
    container.innerHTML = html;
}

function renderPartners(missions) {
    const container = document.getElementById('modalPartnerList');
    if (!container) return;

    const partners = new Set();
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    const myName = auth?.user?.username;

    missions.forEach(m => {
        if (m.streamer !== myName) partners.add(m.streamer);
        if (m.hoster !== myName) partners.add(m.hoster);
    });

    if (partners.size === 0) {
        container.innerHTML = '<div class="no-channels-msg" style="padding: 2rem;">No active partners linked.</div>';
        return;
    }

    container.innerHTML = '';
    partners.forEach(p => {
        const div = document.createElement('div');
        div.className = 'partner-row';
        div.onclick = () => window.showUserDossier(p);
        div.innerHTML = `
            <div class="partner-pfp">
                <img src="https://ui-avatars.com/api/?name=${p}&background=000&color=ffd700" alt="${p}">
            </div>
            <div class="partner-name">@${p}</div>
            <div class="partner-link">View Intel →</div>
        `;
        container.appendChild(div);
    });
}

function openBookingsModal() { document.getElementById('bookingsModal').classList.add('active'); }
function openMissionsModal() { document.getElementById('missionsModal').classList.add('active'); }
function openEditProfileModal() { 
    document.getElementById('editProfileModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}
function openChannelsModal() { 
    document.getElementById('channelsModal').classList.add('active');
    const modalList = document.getElementById('modalChannelsList');
    const mainList = document.getElementById('ownedChannelsList');
    if (modalList && mainList) modalList.innerHTML = mainList.innerHTML;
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
            await fetch('/.netlify/functions/save-channel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                body: JSON.stringify({ id: channelId, delete: true })
            });
            window.location.reload();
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

async function handleAvatarSelection(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 500000) return window.showNeuralToast("Error", "Image too large", "error");
    const reader = new FileReader();
    reader.onload = async (e) => {
        currentBase64Avatar = e.target.result;
        await saveProfile();
    };
    reader.readAsDataURL(file);
}

async function saveProfile() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;
  try {
    const response = await fetch('/.netlify/functions/update-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
      body: JSON.stringify({ username: newName, email: newEmail, avatarUrl: currentBase64Avatar })
    });
    const data = await response.json();
    if (data.success) {
      auth.user = data.user;
      localStorage.setItem('maurinex_auth', JSON.stringify(auth));
      closeModal('editProfileModal');
      window.location.reload();
    }
  } catch (err) { console.error(err); }
}

function switchTab(tabId) {
    document.querySelectorAll('.sidebar .nav-item').forEach(item => {
        const clickAttr = item.getAttribute('onclick') || "";
        item.classList.toggle('active', clickAttr.includes(`'${tabId}'`));
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
    document.body.style.overflow = '';
}

function getChannelById(channelId) {
    return ownedChannelsData.find(c => String(c.id) === String(channelId)) || null;
}

function openQuickConnector(channelId = null) {
    const modal = document.getElementById('quickConnectorModal');
    if (!modal) return;

    if (!ownedChannelsData.length) {
        if (window.showNeuralToast) window.showNeuralToast('No Nodes', 'Create a channel first.', 'error');
        return;
    }

    const fallbackId = currentEditingChannelId || ownedChannelsData[0].id;
    currentEditingChannelId = channelId || fallbackId;

    const selected = getChannelById(currentEditingChannelId);
    if (!selected) return;

    stagedPlatforms = {};
    (selected.platforms || []).forEach((p) => {
        if (!p || !p.platform) return;
        stagedPlatforms[p.platform] = { ...p };
    });

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    switchQuickTab('youtube');
}

function switchQuickTab(platform) {
    document.querySelectorAll('.connector-quick-tabs button').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.platform === platform);
    });
    document.querySelectorAll('.connector-input-section').forEach((section) => {
        section.classList.toggle('active', section.id === `quick-input-${platform}`);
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
    const url = urlInput ? urlInput.value.trim() : '';

    if (platformType !== 'facebook' && !url) {
        if (window.showNeuralToast) window.showNeuralToast('Missing URL', 'Paste a valid profile URL first.', 'error');
        return;
    }

    const extractBtn = urlInput ? urlInput.parentElement.querySelector('button') : null;
    if (extractBtn) {
        extractBtn.disabled = true;
        extractBtn.textContent = '...';
    }

    try {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
        const res = await fetch('/.netlify/functions/extract-social-info', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify({ url, platform: platformType })
        });
        const data = await res.json();
        if (!data.success || !data.channel) {
            throw new Error(data.message || 'Extraction failed');
        }

        const extracted = { ...data.channel, platform: platformType, url, verified: true };
        stagedPlatforms[platformType] = extracted;
        renderQuickPreview(extracted);
    } catch (err) {
        console.error(err);
        if (window.showNeuralToast) window.showNeuralToast('Extraction Failed', err.message || 'Unable to scan profile', 'error');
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
    const thumbnail = p.thumbnail || p.thumbnail_url || 'https://www.google.com/s2/favicons?domain=google.com&sz=64';
    preview.innerHTML = `
        <div style="display:flex; align-items:center; gap:1rem; width:100%;">
            <img src="${thumbnail}" style="width:40px; height:40px; border-radius:50%; border:2px solid #ffd700;" alt="${p.title || 'Channel'}">
            <div style="flex:1; text-align:left;">
                <div style="font-weight:800; font-size:0.85rem; color:#fff;">${p.title || 'Linked Channel'}</div>
                <div style="font-size:0.7rem; color:#71717a;">${formatCount(p.subCount || 0)} Followers</div>
            </div>
            <div style="color:#22c55e; font-weight:900; font-size:0.7rem;">STAGED</div>
        </div>
    `;
}

async function confirmProfileChannelAdd() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    const selected = getChannelById(currentEditingChannelId || (ownedChannelsData[0] && ownedChannelsData[0].id));
    if (!selected) {
        if (window.showNeuralToast) window.showNeuralToast('No Channel', 'Select a channel before saving.', 'error');
        return;
    }

    const payload = {
        id: selected.id,
        name: selected.name,
        icon: selected.icon || '',
        price: selected.price || 25,
        duration: selected.duration || 30,
        unit: selected.unit || 'min',
        tags: Array.isArray(selected.tags) ? selected.tags : [],
        platforms: Object.values(stagedPlatforms),
        slots: Array.isArray(selected.slots) ? selected.slots : []
    };

    try {
        const res = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Failed to save channel');
        closeModal('quickConnectorModal');
        await loadUserData();
        if (window.showNeuralToast) window.showNeuralToast('Saved', 'Channel updated successfully.', 'success');
    } catch (err) {
        console.error(err);
        if (window.showNeuralToast) window.showNeuralToast('Save Failed', err.message || 'Unable to save channel.', 'error');
    }
}

function parseAbbreviatedNumber(str) {
    if (!str) return 0;
    let num = parseFloat(String(str).replace(/,/g, ''));
    if (Number.isNaN(num)) return 0;
    if (String(str).toUpperCase().includes('K')) num *= 1000;
    if (String(str).toUpperCase().includes('M')) num *= 1000000;
    if (String(str).toUpperCase().includes('B')) num *= 1000000000;
    return Math.floor(num);
}

window.handleFBMagicPaste = (event) => {
    const text = (event.clipboardData || window.clipboardData).getData('text') || '';
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const followIdx = lines.findIndex((l) => /([0-9.,KMB]+)\s+(followers|suivis|abonnes|abonnes)/i.test(l));
    let followerCount = 0;
    let title = 'Facebook User';
    if (followIdx !== -1) {
        const match = lines[followIdx].match(/([0-9.,KMB]+)/i);
        followerCount = match ? parseAbbreviatedNumber(match[1]) : 0;
        if (followIdx > 0) title = lines[followIdx - 1];
    }
    const fbLinkInput = document.getElementById('fbLinkInput');
    const targetUrl = (fbLinkInput && fbLinkInput.value.trim()) || 'https://facebook.com';
    stagedPlatforms.facebook = {
        title,
        subCount: followerCount,
        thumbnail: 'https://www.facebook.com/favicon.ico',
        platform: 'facebook',
        url: targetUrl,
        verified: true
    };
    renderQuickPreview(stagedPlatforms.facebook);
};

window.switchTab = switchTab;
window.openQuickConnector = openQuickConnector;
window.switchQuickTab = switchQuickTab;
window.quickExtract = quickExtract;
window.confirmProfileChannelAdd = confirmProfileChannelAdd;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.handleAvatarSelection = handleAvatarSelection;
window.closeModal = closeModal;
