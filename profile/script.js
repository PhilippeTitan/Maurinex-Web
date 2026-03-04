// Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  if (!auth.isLoggedIn) {
    window.location.href = '/login/';
    return;
  }

  initNeuralDialog();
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

  const resetBtn = document.getElementById('requestPasswordResetBtn');
  if (resetBtn) resetBtn.onclick = () => requestPasswordReset();
  const deleteBtn = document.getElementById('requestAccountDeleteBtn');
  if (deleteBtn) deleteBtn.onclick = () => requestAccountDelete();

  const ytConnectBtn = document.querySelector('#quick-input-youtube .connector-extract-btn');
  if (ytConnectBtn) ytConnectBtn.addEventListener('click', () => connectPlatform('youtube'));
  const twitchConnectBtn = document.querySelector('#quick-input-twitch .connector-extract-btn');
  if (twitchConnectBtn) twitchConnectBtn.addEventListener('click', () => connectPlatform('twitch'));

  loadOAuthConfig();
  handleOAuthCallback();
});

let ownedChannelsData = []; 
let currentEditingChannelId = null;
let stagedPlatforms = {};
let currentBase64Avatar = null;
let isLoadingUserData = false;
const PROFILE_CACHE_TTL_MS = 5 * 60 * 1000;
let neuralDialogClose = null;
let oauthConfig = { twitchClientId: '', googleClientId: '' };

function initNeuralDialog() {
  if (window.showNeuralDialog) return;
  let overlay = document.getElementById('neuralDialog');
  if (!overlay) {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="neuralDialog" class="modal-overlay neural-overlay">
        <div class="modal-card studio-card neural-dialog-card">
          <div class="dialog-indicator">System</div>
          <h2 id="dialogTitle">System Message</h2>
          <p id="dialogMessage">...</p>
          <div class="dialog-footer">
            <button id="dialogConfirm" class="action-btn-mini gold">Confirm</button>
            <button id="dialogCancel" class="action-btn-mini">Cancel</button>
          </div>
        </div>
      </div>
    `);
    overlay = document.getElementById('neuralDialog');
  }
  const titleEl = document.getElementById('dialogTitle');
  const messageEl = document.getElementById('dialogMessage');
  const confirmBtn = document.getElementById('dialogConfirm');
  const cancelBtn = document.getElementById('dialogCancel');
  if (!overlay || !titleEl || !messageEl || !confirmBtn || !cancelBtn) return;

  neuralDialogClose = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  window.showNeuralDialog = (title, message, mode = 'alert', onConfirm) => {
    titleEl.textContent = title || 'System Message';
    messageEl.textContent = message || '';
    const isConfirm = String(mode).toLowerCase() === 'confirm';

    confirmBtn.textContent = isConfirm ? 'Confirm' : 'OK';
    cancelBtn.style.display = isConfirm ? 'block' : 'none';

    confirmBtn.onclick = () => {
      neuralDialogClose();
      if (typeof onConfirm === 'function') onConfirm();
    };
    cancelBtn.onclick = () => neuralDialogClose();

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
}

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

function invalidateProfileCache(auth) {
  try {
    localStorage.removeItem(profileCacheKey(auth));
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
        const channelId = chan.id || chan._id || chan.channelId || '';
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
                <button class="edit-node-btn" onclick="openQuickConnector('${channelId}')">EDIT</button>
                <button class="delete-node-btn" onclick="deleteChannel('${channelId}')" ${channelId ? '' : 'disabled'}>DELETE</button>
            </div>
        `;
        list.appendChild(card);
    });
}

async function deleteChannel(channelId) {
    if (!channelId) {
        if (window.showNeuralToast) window.showNeuralToast('Delete Failed', 'Missing channel id.', 'error');
        return;
    }
    const confirmDelete = async () => {
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        try {
            const res = await fetch('/.netlify/functions/save-channel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                body: JSON.stringify({ id: channelId, delete: true })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || 'Delete failed');
            invalidateProfileCache(auth);
            await loadUserData();
            if (window.showNeuralToast) window.showNeuralToast('Deleted', 'Channel removed.', 'success');
        } catch (err) { console.error(err); }
    };
    if (!window.showNeuralDialog) initNeuralDialog();
    if (window.showNeuralDialog) {
        window.showNeuralDialog("Infrastructure Purge", "Delete this channel? This cannot be undone.", "confirm", confirmDelete);
    }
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
      invalidateProfileCache(auth);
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

function getOAuthRedirectUri() {
    if (window.location.hostname.includes('netlify.app')) {
        return 'https://maurinex.netlify.app/profile/';
    }
    return `${window.location.origin}/profile/`;
}

async function connectPlatform(platform) {
    await ensureOAuthConfig();
    const redirectUri = getOAuthRedirectUri();
    if (platform === 'twitch') {
        const clientId = oauthConfig.twitchClientId || '';
        if (!clientId) {
            if (window.showNeuralToast) window.showNeuralToast('Missing Config', 'Twitch client ID not set.', 'error');
            else if (window.showNeuralDialog) window.showNeuralDialog('Missing Config', 'Twitch client ID not set.', 'alert');
            return;
        }
        const state = 'twitch';
        const scopes = encodeURIComponent('user:read:email moderator:read:followers');
        const authUrl = `https://id.twitch.tv/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&state=${state}`;
        if (window.showNeuralToast) window.showNeuralToast('Connecting', 'Opening Twitch authorization...', 'success');
        window.location.href = authUrl;
        return;
    }
    if (platform === 'youtube') {
        const clientId = oauthConfig.googleClientId || '';
        if (!clientId) {
            if (window.showNeuralToast) window.showNeuralToast('Missing Config', 'Google client ID not set.', 'error');
            else if (window.showNeuralDialog) window.showNeuralDialog('Missing Config', 'Google client ID not set.', 'alert');
            return;
        }
        const state = 'youtube';
        const scope = encodeURIComponent('https://www.googleapis.com/auth/youtube.readonly');
        const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent&state=${state}`;
        if (window.showNeuralToast) window.showNeuralToast('Connecting', 'Opening Google authorization...', 'success');
        window.location.href = authUrl;
    }
}

async function loadOAuthConfig() {
    try {
        const res = await fetch('/.netlify/functions/oauth_config');
        const data = await res.json();
        if (data && (data.twitchClientId || data.googleClientId)) {
            oauthConfig = {
                twitchClientId: data.twitchClientId || '',
                googleClientId: data.googleClientId || ''
            };
        }
    } catch (_) {}
}

async function ensureOAuthConfig() {
    if (oauthConfig.twitchClientId || oauthConfig.googleClientId) return;
    await loadOAuthConfig();
}

async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');
    if (!code && !error) return;

    const state = params.get('state') || '';
    const isTwitch = state === 'twitch';
    const platform = isTwitch ? 'twitch' : 'youtube';

    if (error) {
        if (window.showNeuralToast) window.showNeuralToast('Authorization Failed', error, 'error');
        else if (window.showNeuralDialog) window.showNeuralDialog('Authorization Failed', error, 'alert');
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
    }

    try {
        await ensureOAuthConfig();
        const res = await fetch(`/.netlify/functions/oauth_${platform}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, redirectUri: getOAuthRedirectUri() })
        });
        let data = {};
        try { data = await res.json(); } catch (_) {}
        if (!res.ok || !data.success || !data.channel) {
            const msg = data.message || `Connection failed (status ${res.status}).`;
            throw new Error(msg);
        }
        stagedPlatforms[platform] = { ...data.channel, platform, verified: true };
        renderQuickPreview(stagedPlatforms[platform]);
        openQuickConnector();
        switchQuickTab(platform);
        if (window.showNeuralToast) window.showNeuralToast('Connected', `${platform} linked.`, 'success');
    } catch (err) {
        console.error('OAuth callback failed:', err);
        if (window.showNeuralToast) window.showNeuralToast('Connection Failed', err.message || 'Unable to link.', 'error');
        else if (window.showNeuralDialog) window.showNeuralDialog('Connection Failed', err.message || 'Unable to link.', 'alert');
    } finally {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

function getChannelById(channelId) {
    return ownedChannelsData.find(c => (
        String(c.id) === String(channelId) ||
        String(c._id) === String(channelId) ||
        String(c.channelId) === String(channelId)
    )) || null;
}

function openQuickConnector(channelId = null) {
    const modal = document.getElementById('quickConnectorModal');
    if (!modal) return;

    const isNewNode = !channelId;
    if (!ownedChannelsData.length && !isNewNode) {
        if (window.showNeuralToast) window.showNeuralToast('No Nodes', 'Create a channel first.', 'error');
        return;
    }

    const fallbackId = (currentEditingChannelId || (ownedChannelsData[0] && (ownedChannelsData[0].id || ownedChannelsData[0]._id || ownedChannelsData[0].channelId)));
    currentEditingChannelId = isNewNode ? null : (channelId || fallbackId);

    stagedPlatforms = {};
    if (!isNewNode) {
        const selected = getChannelById(currentEditingChannelId);
        if (!selected) return;
        (selected.platforms || []).forEach((p) => {
            if (!p || !p.platform) return;
            stagedPlatforms[p.platform] = { ...p };
        });
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    switchQuickTab('youtube');
}

async function requestPasswordReset() {
  if (!window.showNeuralDialog) initNeuralDialog();
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  const email = auth?.user?.email || '';
  if (!email) {
    if (window.showNeuralDialog) window.showNeuralDialog('Password Reset', 'Missing account email.', 'alert');
    return;
  }
  window.showNeuralDialog('Password Reset', `Send a reset link to ${email}?`, 'confirm', async () => {
    try {
      const res = await fetch('/.netlify/functions/request_password_reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Request failed.');
      window.showNeuralDialog('Password Reset', data.message || 'Reset email sent.', 'alert');
    } catch (err) {
      window.showNeuralDialog('Password Reset', err.message || 'Request failed.', 'alert');
    }
  });
}

async function requestAccountDelete() {
  if (!window.showNeuralDialog) initNeuralDialog();
  window.showNeuralDialog('Account Deletion', 'We will email you a confirmation link to finalize deletion. Proceed?', 'confirm', async () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    try {
      const res = await fetch('/.netlify/functions/request_account_delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` }
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Request failed.');
      window.showNeuralDialog('Account Deletion', data.message || 'Confirmation email sent.', 'alert');
    } catch (err) {
      window.showNeuralDialog('Account Deletion', err.message || 'Request failed.', 'alert');
    }
  });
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
    const selected = currentEditingChannelId ? getChannelById(currentEditingChannelId) : null;
    if (!selected && (!stagedPlatforms || !Object.keys(stagedPlatforms).length)) {
        if (window.showNeuralToast) window.showNeuralToast('No Channel', 'Add at least one platform before saving.', 'error');
        return;
    }

    const stagedList = Object.values(stagedPlatforms);
    const stagedName = stagedList.length ? (stagedList[0].title || stagedList[0].name) : null;
    const payload = {
        name: selected ? selected.name : (stagedName || 'New Node'),
        icon: selected ? (selected.icon || '') : '',
        price: selected ? (selected.price || 25) : 25,
        duration: selected ? (selected.duration || 30) : 30,
        unit: selected ? (selected.unit || 'min') : 'min',
        tags: selected && Array.isArray(selected.tags) ? selected.tags : [],
        platforms: stagedList,
        slots: selected && Array.isArray(selected.slots) ? selected.slots : []
    };
    if (selected && selected.id) payload.id = selected.id;

    try {
        const res = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Failed to save channel');
        closeModal('quickConnectorModal');
        invalidateProfileCache(auth);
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
    const clipboard = event.clipboardData || window.clipboardData;
    const text = (clipboard && clipboard.getData && clipboard.getData('text')) || '';
    const html = (clipboard && clipboard.getData && clipboard.getData('text/html')) || '';
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

    let followerCount = 0;
    let title = 'Facebook User';
    let thumbUrl = 'https://www.facebook.com/favicon.ico';

    // Try to extract profile photo from HTML if present
    if (html) {
        try {
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const img = doc.querySelector('img[alt*="Profile photo"]') || doc.querySelector('img');
            if (img && img.src) thumbUrl = img.src;
        } catch (_) {}
    }

    // Attempt to find a line that includes followers count (multiple locales)
    const followerLine = lines.find((l) => /([0-9.,KMB]+)\s*(followers|following|suivis|abonnes|abonnés)/i.test(l));
    if (followerLine) {
        const match = followerLine.match(/([0-9.,KMB]+)/i);
        followerCount = match ? parseAbbreviatedNumber(match[1]) : 0;
    }

    // Try to infer title from "Profile photo of NAME" or nearby lines
    const profilePhotoLine = lines.find((l) => /profile photo of/i.test(l));
    if (profilePhotoLine) {
        title = profilePhotoLine.replace(/profile photo of/i, '').trim() || title;
    } else {
        const followerIdx = lines.findIndex((l) => /followers|following|suivis|abonnes|abonnés/i.test(l));
        if (followerIdx > 0) title = lines[followerIdx - 1] || title;
    }

    // Cleanup title if it looks like UI noise
    if (/search facebook|people you may know|see all|get more out of facebook/i.test(title)) {
        const candidate = lines.find((l) => /^[A-Za-z0-9 _.'-]{2,}$/.test(l) && !/facebook|people you may know|see all/i.test(l));
        if (candidate) title = candidate;
    }

    const fbLinkInput = document.getElementById('fbLinkInput');
    const fbPfpInput = document.getElementById('fbPfpInput');
    const targetUrl = (fbLinkInput && fbLinkInput.value.trim()) || 'https://facebook.com';
    const customThumb = (fbPfpInput && fbPfpInput.value.trim()) || '';
    stagedPlatforms.facebook = {
        title,
        subCount: followerCount,
        thumbnail: customThumb || thumbUrl,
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
window.connectPlatform = connectPlatform;
window.confirmProfileChannelAdd = confirmProfileChannelAdd;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.handleAvatarSelection = handleAvatarSelection;
window.closeModal = closeModal;
