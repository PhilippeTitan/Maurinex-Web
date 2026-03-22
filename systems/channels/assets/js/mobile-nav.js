// --- Bottom Nav Injection (Awareness Enabled) ---
(function(){
  let badgeTimerId = null;
  function getBadgePollMs() {
    const isProfile = document.body.classList.contains('page-profile');
    const inboxOpen = document.body.classList.contains('mobile-inbox-active');
    if (inboxOpen) return isProfile ? 900 : 1400;
    return isProfile ? 2500 : 5000;
  }
  const seenMissionStoragePrefix = 'maurinex_seen_missions_';
  const missionCacheStoragePrefix = 'maurinex_mission_cache_';

  function readAuthState() {
    try {
      return JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    } catch (_) {
      return { isLoggedIn: false };
    }
  }

  function getAuthToken(auth) {
    if (!auth || typeof auth !== 'object') return '';
    return auth.token || auth.accessToken || auth.jwt || auth.idToken || '';
  }

  function missionCacheStorageKey(auth) {
    const username = auth && auth.user && auth.user.username ? String(auth.user.username).toLowerCase() : 'guest';
    return `${missionCacheStoragePrefix}${username}`;
  }

  function readMissionCache(auth) {
    try {
      const raw = localStorage.getItem(missionCacheStorageKey(auth));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function seenMissionStorageKey(auth) {
    const username = auth && auth.user && auth.user.username ? String(auth.user.username).toLowerCase() : 'guest';
    return `${seenMissionStoragePrefix}${username}`;
  }

  function getSeenMissionMap(auth) {
    try {
      const raw = localStorage.getItem(seenMissionStorageKey(auth));
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function getSeenMissionAt(missionId, auth) {
    if (!missionId) return 0;
    const seen = getSeenMissionMap(auth);
    const value = Number(seen[String(missionId)] || 0);
    return Number.isFinite(value) ? value : 0;
  }

  function missionActivityAt(mission) {
    if (!mission || typeof mission !== 'object') return 0;
    const raw = mission.lastMessageAt || mission.updatedAt || mission.updated_at || null;
    if (!raw) return 0;
    const ts = Date.parse(raw);
    return Number.isFinite(ts) ? ts : 0;
  }

  function isMissionUnread(mission, auth) {
    if (!mission || !mission.id) return false;
    if (mission.isSystemThread) return false;
    const seenAt = getSeenMissionAt(mission.id, auth);
    const activityAt = missionActivityAt(mission);
    const userId = Number(auth && auth.user && auth.user.id);
    const senderId = Number(mission.lastMessageSenderId || mission.last_message_sender_id || 0);
    if (userId && senderId && senderId === userId) return false;
    if (!activityAt) return !seenAt;
    return activityAt > seenAt;
  }

  const icons = {
    inbox: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 6L12 13L2 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    stream: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 6L3 3H21L22 6" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M2 6C2 7.1 2.9 8 4 8C5.1 8 6 7.1 6 6M6 6C6 7.1 6.9 8 8 8C9.1 8 10 7.1 10 6M10 6C10 7.1 10.9 8 12 8C13.1 8 14 7.1 14 6M14 6C14 7.1 14.9 8 16 8C17.1 8 18 7.1 18 6M18 6C18 7.1 18.9 8 20 8C21.1 8 22 7.1 22 6" stroke="currentColor" stroke-width="1.8"/>
    <path d="M2 6V22H22V6" stroke="currentColor" stroke-width="1.8"/>
    <rect x="4" y="10" width="7" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/>
    <rect x="13" y="10" width="7" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/>
    <rect x="4" y="16.5" width="7" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/>
    <rect x="13" y="16.5" width="7" height="5" rx="1" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="7.5" cy="11.8" r="1.2" fill="currentColor"/>
    <circle cx="16.5" cy="11.8" r="1.2" fill="currentColor"/>
    <circle cx="7.5" cy="18.3" r="1.2" fill="currentColor"/>
    <circle cx="16.5" cy="18.3" r="1.2" fill="currentColor"/>
    <rect x="5.2" y="13.8" width="4.6" height="0.8" rx="0.4" fill="currentColor" opacity="0.5"/>
    <rect x="14.2" y="13.8" width="4.6" height="0.8" rx="0.4" fill="currentColor" opacity="0.5"/>
    <rect x="5.2" y="20.3" width="4.6" height="0.8" rx="0.4" fill="currentColor" opacity="0.5"/>
    <rect x="14.2" y="20.3" width="4.6" height="0.8" rx="0.4" fill="currentColor" opacity="0.5"/>
</svg>`,
    core: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
    host: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
    <path d="M3 10H21" stroke="currentColor" stroke-width="2"/>
    <path d="M8 2V6M16 2V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <rect x="6" y="13" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.6"/>
    <rect x="10.5" y="13" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.6"/>
    <rect x="15" y="13" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.6"/>
    <rect x="6" y="17" width="3" height="2" rx="0.5" fill="currentColor" opacity="0.6"/>
    <circle cx="19" cy="6" r="2.5" fill="#000" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="19" cy="6" r="1" fill="currentColor"/>
    <circle cx="19" cy="20" r="2.5" fill="#000" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="19" cy="20" r="1" fill="currentColor"/>
    <circle cx="5" cy="20" r="2.5" fill="#000" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="5" cy="20" r="1" fill="currentColor"/>
</svg>`,
    profile: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
  };

  window.switchMobileNav = function(set = 'home') {
    const nav = document.querySelector('.mobile-bottom-nav');
    if (!nav) return;

    const navItems = [
        { icon: icons.inbox, label: 'Inbox', action: "window.toggleMessagesDropdown()", id: 'nav-messages-hexa' },
        { icon: icons.stream, label: 'Stream', action: "if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/';" },
        { icon: icons.core, label: 'Core', action: "window.location.href='/social-assistance/Manager/'", id: 'nav-manager-shield', isCenter: true },
        { icon: icons.host, label: 'Host', action: "window.location.href='/social-assistance/Hoster/'" },
        { icon: icons.profile, label: 'You', action: "window.location.href='/profile/'" }
    ];

    nav.innerHTML = '';
    navItems.forEach(item => {
        const btn = document.createElement('a');
        btn.className = 'mobile-nav-item' + (item.isCenter ? ' mobile-nav-center' : '');
        if (item.id) btn.id = item.id;
        btn.href = '#';
        btn.setAttribute('aria-label', item.label);
        btn.onclick = (e) => { 
            e.preventDefault(); 
            // Mark active visually
            document.querySelectorAll('.mobile-nav-item').forEach(i => i.classList.remove('active'));
            btn.classList.add('active');
            eval(item.action); 
        };
        btn.innerHTML = `<span class="mobile-nav-icon">${item.icon}</span>`;
        nav.appendChild(btn);
    });

    ensureMobileInboxBadge();
    refreshMobileInboxBadge();
  };

  function ensureMobileInboxBadge() {
    const inboxBtn = document.getElementById('nav-messages-hexa');
    if (!inboxBtn) return null;
    let badge = inboxBtn.querySelector('.mobile-nav-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'mobile-nav-badge hidden';
      badge.textContent = '0';
      inboxBtn.appendChild(badge);
    }
    return badge;
  }

  async function refreshMobileInboxBadge() {
    const badge = ensureMobileInboxBadge();
    if (!badge) return;
    const auth = readAuthState();
    const token = getAuthToken(auth);
    if (!auth || !auth.isLoggedIn) {
      badge.classList.add('hidden');
      return;
    }

    const applyCount = (count) => {
      if (count > 0) {
        badge.textContent = String(Math.min(count, 99));
        badge.classList.remove('hidden');
      } else {
        badge.textContent = '0';
        badge.classList.add('hidden');
      }
    };

    // Fast-first paint from local cache
    const cachedMissions = readMissionCache(auth);
    if (cachedMissions.length) {
      const unseenCached = cachedMissions.filter((m) => isMissionUnread(m, auth)).length;
      applyCount(unseenCached);
    }
    if (!token) return;

    try {
      const res = await fetch('/.netlify/functions/get-my-missions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const missions = (data && data.success && Array.isArray(data.missions)) ? data.missions : [];
      try {
        localStorage.setItem(missionCacheStorageKey(auth), JSON.stringify(missions));
      } catch (_) {}
      const unseenCount = missions.filter((m) => isMissionUnread(m, auth)).length;
      applyCount(unseenCount);
    } catch (_) {
      // Keep previously rendered value from cache if network fails.
    }
  }

  function armInboxBadgeRefresh() {
    if (document.body.classList.contains('page-profile')) {
      window.addEventListener('focus', refreshMobileInboxBadge);
      window.addEventListener('maurinex:mission-seen', refreshMobileInboxBadge);
      window.addEventListener('maurinex:inbox-refresh', refreshMobileInboxBadge);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refreshMobileInboxBadge();
      });
      window.addEventListener('storage', (e) => {
        if (e.key === 'maurinex_auth') refreshMobileInboxBadge();
      });
      return;
    }
    if (badgeTimerId) return;
    const loop = async () => {
      if (!document.hidden) await refreshMobileInboxBadge();
      badgeTimerId = window.setTimeout(loop, getBadgePollMs());
    };
    loop();
    window.addEventListener('focus', refreshMobileInboxBadge);
    window.addEventListener('maurinex:mission-seen', refreshMobileInboxBadge);
    window.addEventListener('maurinex:inbox-refresh', refreshMobileInboxBadge);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshMobileInboxBadge();
    });
    window.addEventListener('storage', (e) => {
      if (e.key === 'maurinex_auth') refreshMobileInboxBadge();
    });
  }

  function injectMobileBottomNav() {
    if (window.innerWidth > 768) return;
    const body = document.body;

    const isPortal = body.classList.contains('page-index') || 
                     body.classList.contains('page-streamer') || 
                     body.classList.contains('page-hoster') || 
                     body.classList.contains('page-profile') || 
                     body.classList.contains('page-contact') || 
                     body.classList.contains('page-services') || 
                     body.classList.contains('page-login');

    if (isPortal) {
        if (!document.querySelector('.mobile-bottom-nav')) {
            const nav = document.createElement('div');
            nav.className = 'mobile-bottom-nav';
            document.body.prepend(nav); 
            window.switchMobileNav('marketplace');
        }
        armInboxBadgeRefresh();
        refreshMobileInboxBadge();
    }
  }

  document.addEventListener('DOMContentLoaded', injectMobileBottomNav);
})();
