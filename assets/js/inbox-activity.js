// --- Activity Feed (Enhanced Messaging Dropdown) ---
(function(){
    function t(key, fallback) {
        try {
            const lang = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
            const dict = window.MaurinexTranslations && window.MaurinexTranslations.translations && window.MaurinexTranslations.translations[lang];
            if (dict && typeof dict[key] === 'string' && dict[key].length) return dict[key];
        } catch (e) {}
        return fallback;
    }

    function missionPeerName(m, auth) {
        const me = auth && auth.user && auth.user.username ? String(auth.user.username).toLowerCase() : '';
        const hoster = m && m.hoster ? String(m.hoster).toLowerCase() : '';
        const isHoster = !!(me && hoster && me === hoster);
        return isHoster ? m.streamer : m.hoster;
    }

    function missionPeerAvatarUrl(m, auth) {
        const me = auth && auth.user && auth.user.username ? String(auth.user.username).toLowerCase() : '';
        const hoster = m && m.hoster ? String(m.hoster).toLowerCase() : '';
        const isHoster = !!(me && hoster && me === hoster);
        return isHoster ? m.streamerAvatarUrl : m.hosterAvatarUrl;
    }

    function missionPeerAvatarMarkup(m, auth) {
        const name = missionPeerName(m, auth) || m.channelName || 'User';
        const avatarUrl = missionPeerAvatarUrl(m, auth);
        const initial = ((name.charAt(0) || '?')).toUpperCase();
        if (avatarUrl) {
            return `<img src="${avatarUrl}" alt="${name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
        }
        return `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#111; color:var(--studio-accent); font-weight:900;">${initial}</div>`;
    }

    function isInboxMission(m) {
        const cat = String(
            (m && (m.category || m.missionCategory || m.mission_category)) || ''
        ).toUpperCase();
        const title = String((m && m.title) || '').toUpperCase();
        if (cat === 'ONBOARDING' || cat === 'DIRECT_INBOX' || cat === 'WELCOME_THREAD') return true;
        if (title.includes('WELCOME THREAD')) return true;
        return false;
    }

    function isContractMission(m) {
        return !isInboxMission(m);
    }

    let mobileInboxTab = 'inbox';
    let mobileInboxMissions = [];
    let mobileInboxAuth = null;
    let mobileActiveMissionId = null;
    let mobileActiveThread = null;
    let desktopInboxTab = 'inbox';
    let desktopInboxMissions = [];
    let desktopInboxAuth = null;
    let desktopActiveMissionId = null;
    let desktopInboxView = 'list';
    let desktopInboxTimerId = null;
    let desktopInboxInitialized = false;
    function getDesktopInboxPollMs() {
        const panel = document.getElementById('desktopInboxPanel');
        const isOpen = !!(panel && panel.classList.contains('active'));
        const isProfile = document.body.classList.contains('page-profile');
        if (isOpen) return isProfile ? 900 : 1400;
        return isProfile ? 2500 : 5000;
    }
    const seenMissionStoragePrefix = 'maurinex_seen_missions_';
    const missionCacheStoragePrefix = 'maurinex_mission_cache_';

    function readAuthState() {
        try {
            return JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
        } catch (e) {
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
        } catch (e) {
            return [];
        }
    }

    function writeMissionCache(auth, missions) {
        try {
            localStorage.setItem(missionCacheStorageKey(auth), JSON.stringify(Array.isArray(missions) ? missions : []));
        } catch (e) {}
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
        } catch (e) {
            return {};
        }
    }

    function saveSeenMissionMap(auth, map) {
        try {
            localStorage.setItem(seenMissionStorageKey(auth), JSON.stringify(map || {}));
        } catch (e) {}
    }

    function getSeenMissionAt(missionId, auth) {
        if (!missionId) return 0;
        const seen = getSeenMissionMap(auth || desktopInboxAuth);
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

    function missionUnreadCount(mission, auth) {
        return isMissionUnread(mission, auth) ? 1 : 0;
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function missionPreviewText(mission) {
        const raw = mission && (mission.lastMessage || mission.last_message || '');
        const clean = String(raw || '').trim();
        if (!clean) return t('inbox.no_messages', 'No messages yet');
        return clean;
    }

    function markMissionSeen(missionId, auth) {
        if (!missionId) return;
        const seen = getSeenMissionMap(auth || desktopInboxAuth);
        seen[String(missionId)] = Date.now();
        saveSeenMissionMap(auth || desktopInboxAuth, seen);
        try {
            window.dispatchEvent(new CustomEvent('maurinex:mission-seen', { detail: { missionId: String(missionId) } }));
        } catch (e) {}
    }

    function ensureDesktopInboxUI() {
        if (document.body && document.body.classList.contains('page-login')) return;

        // Remove legacy dropdown menus so the desktop inbox panel is the only source of truth.
        const legacyDropdown = document.getElementById('messagesDropdown');
        if (legacyDropdown) legacyDropdown.remove();

        if (!document.getElementById('messagesSelector')) {
            const dock = document.createElement('div');
            dock.className = 'desktop-message-dock';
            dock.innerHTML = `
                <div class="messages-selector desktop-messages-selector" id="messagesSelector">
                    <button id="messagesToggle" onclick="toggleMessagesDropdown(event)" aria-label="${t('inbox.view_aria', 'View Inbox')}" aria-expanded="false">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
                        </svg>
                        <div id="headerMissionBadge" class="header-badge hidden">0</div>
                    </button>
                </div>
            `;
            document.body.appendChild(dock);
        }
        const existingToggle = document.getElementById('messagesToggle');
        if (existingToggle) {
            existingToggle.setAttribute('aria-expanded', 'false');
            existingToggle.setAttribute('onclick', 'toggleMessagesDropdown(event)');
            if (!document.getElementById('headerMissionBadge')) {
                const badge = document.createElement('div');
                badge.id = 'headerMissionBadge';
                badge.className = 'header-badge hidden';
                badge.textContent = '0';
                existingToggle.appendChild(badge);
            }
        }

        // Fallback: if a page misses desktop panel CSS, force expected desktop docking.
        if (window.matchMedia('(min-width: 1025px)').matches) {
            const isHeaderLayout =
                document.body.classList.contains('page-profile') ||
                document.body.classList.contains('page-hoster') ||
                document.body.classList.contains('page-streamer');
            const dock = document.querySelector('.desktop-message-dock');
            if (dock && window.getComputedStyle(dock).position !== 'fixed') {
                Object.assign(dock.style, {
                    position: 'fixed',
                    bottom: '18px',
                    right: '18px',
                    zIndex: '5200',
                    display: isHeaderLayout ? 'none' : 'block'
                });
            }
            const panel = document.getElementById('desktopInboxPanel');
            if (panel && window.getComputedStyle(panel).position !== 'fixed') {
                Object.assign(panel.style, {
                    position: 'fixed',
                    top: isHeaderLayout ? '66px' : '',
                    bottom: isHeaderLayout ? '' : '76px',
                    right: '18px',
                    width: 'min(360px, calc(100vw - 36px))',
                    maxHeight: 'min(72vh, 620px)',
                    zIndex: '5200',
                    display: 'flex',
                    flexDirection: 'column'
                });
            }
        }

        if (!document.getElementById('desktopInboxPanel')) {
            const panel = document.createElement('aside');
            panel.className = 'desktop-inbox-panel';
            panel.id = 'desktopInboxPanel';
            panel.setAttribute('aria-label', t('inbox.desktop_aria', 'Desktop Inbox'));
            panel.innerHTML = `
                <div class="desktop-inbox-header">
                    <h4>${t('inbox.desktop_header', 'Inbox')}</h4>
                    <span id="desktopInboxBadge" class="desktop-inbox-badge">0</span>
                </div>
                <div class="desktop-inbox-tabs" role="tablist" aria-label="${t('inbox.desktop_filters_aria', 'Desktop inbox filters')}">
                    <button class="desktop-inbox-tab is-active" id="desktopInboxTabInbox" type="button" role="tab" aria-selected="true" onclick="window.switchDesktopInboxTab('inbox')">${t('inbox.tab_inbox', 'Inbox')}</button>
                    <button class="desktop-inbox-tab" id="desktopInboxTabContracts" type="button" role="tab" aria-selected="false" onclick="window.switchDesktopInboxTab('contracts')">${t('inbox.tab_contracts', 'Contracts')}</button>
                </div>
                <div class="desktop-inbox-list" id="desktopInboxList">
                    <div class="desktop-inbox-empty">${t('inbox.syncing', 'Syncing telemetry...')}</div>
                </div>
                <div class="desktop-inbox-chat" id="desktopInboxChat" style="display:none;">
                    <div class="desktop-inbox-chat-header">
                        <button class="desktop-inbox-chat-back" type="button" onclick="window.closeDesktopActiveChat()" aria-label="${t('inbox.back_to_inbox', 'Back to inbox')}">←</button>
                        <div class="desktop-inbox-chat-title" id="desktopInboxChatTitle">${t('inbox.thread', 'Thread')}</div>
                    </div>
                    <div class="desktop-inbox-chat-stream" id="desktopInboxChatStream">
                        <div class="desktop-inbox-empty">${t('inbox.select_conversation', 'Select a conversation')}</div>
                    </div>
                    <div class="desktop-inbox-chat-compose">
                        <input id="desktopInboxChatInput" type="text" placeholder="${t('inbox.type_message_placeholder', 'Type a message...')}" aria-label="${t('inbox.type_message_placeholder', 'Type a message...')}">
                        <button type="button" onclick="window.sendDesktopActiveMessage()">${t('common.send', 'Send')}</button>
                    </div>
                </div>
            `;
            document.body.appendChild(panel);
        }

        const existingPanel = document.getElementById('desktopInboxPanel');
        if (existingPanel && !document.getElementById('desktopInboxChat')) {
            const chat = document.createElement('div');
            chat.className = 'desktop-inbox-chat';
            chat.id = 'desktopInboxChat';
            chat.style.display = 'none';
            chat.innerHTML = `
                <div class="desktop-inbox-chat-header">
                    <button class="desktop-inbox-chat-back" type="button" onclick="window.closeDesktopActiveChat()" aria-label="${t('inbox.back_to_inbox', 'Back to inbox')}">←</button>
                    <div class="desktop-inbox-chat-title" id="desktopInboxChatTitle">${t('inbox.thread', 'Thread')}</div>
                </div>
                <div class="desktop-inbox-chat-stream" id="desktopInboxChatStream">
                    <div class="desktop-inbox-empty">${t('inbox.select_conversation', 'Select a conversation')}</div>
                </div>
                <div class="desktop-inbox-chat-compose">
                    <input id="desktopInboxChatInput" type="text" placeholder="${t('inbox.type_message_placeholder', 'Type a message...')}" aria-label="${t('inbox.type_message_placeholder', 'Type a message...')}">
                    <button type="button" onclick="window.sendDesktopActiveMessage()">${t('common.send', 'Send')}</button>
                </div>
            `;
            existingPanel.appendChild(chat);
        }
        const inboxChatInput = document.getElementById('desktopInboxChatInput');
        if (inboxChatInput && !inboxChatInput.dataset.boundEnter) {
            inboxChatInput.dataset.boundEnter = '1';
            inboxChatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    window.sendDesktopActiveMessage();
                }
            });
        }
    }

    function setMobileInboxTabUI() {
        const inboxBtn = document.getElementById('inboxTabInbox');
        const contractsBtn = document.getElementById('inboxTabContracts');
        const title = document.getElementById('mobileInboxSectionTitle');
        if (inboxBtn) {
            inboxBtn.classList.toggle('is-active', mobileInboxTab === 'inbox');
            inboxBtn.setAttribute('aria-selected', mobileInboxTab === 'inbox' ? 'true' : 'false');
        }
        if (contractsBtn) {
            contractsBtn.classList.toggle('is-active', mobileInboxTab === 'contracts');
            contractsBtn.setAttribute('aria-selected', mobileInboxTab === 'contracts' ? 'true' : 'false');
        }
        if (title) title.textContent = mobileInboxTab === 'contracts' ? t('inbox.tab_contracts', 'Contracts') : t('inbox.tab_inbox', 'Inbox');
    }

    function renderMobileInboxList() {
        const list = document.getElementById('mobileInboxList');
        if (!list) return;
        const src = Array.isArray(mobileInboxMissions) ? mobileInboxMissions : [];
        let filtered = mobileInboxTab === 'contracts'
            ? src.filter(isContractMission)
            : src.filter(isInboxMission);

        if (mobileInboxTab === 'inbox' && !filtered.length && src.length) {
            const contracts = src.filter(isContractMission);
            if (contracts.length) {
                mobileInboxTab = 'contracts';
                setMobileInboxTabUI();
                filtered = contracts;
            }
        }

        if (!filtered.length) {
            list.innerHTML = mobileInboxTab === 'contracts'
                ? `<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">${t('inbox.no_contract_threads', 'No contract threads')}</div>`
                : `<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">${t('inbox.no_inbox_activity', 'No inbox activity')}</div>`;
            return;
        }

        list.innerHTML = filtered.map(m => `
            <div class="mobile-chat-row" onclick="window.openMobileChat('${m.id}')">
                <div class="row-pfp">
                    ${missionPeerAvatarMarkup(m, mobileInboxAuth)}
                </div>
                <div class="row-info">
                    <span class="row-name">${escapeHtml(missionPeerName(m, mobileInboxAuth) || m.channelName)}</span>
                    <span class="row-msg">${escapeHtml(missionPreviewText(m))}</span>
                </div>
                ${missionUnreadCount(m, mobileInboxAuth) > 0 ? `<span class="row-unread-badge">${missionUnreadCount(m, mobileInboxAuth)}</span>` : ''}
            </div>
        `).join('');
    }

    window.switchMobileInboxTab = function(tab) {
        mobileInboxTab = (tab === 'contracts') ? 'contracts' : 'inbox';
        setMobileInboxTabUI();
        renderMobileInboxList();
    };

    window.toggleMessagesDropdown = async function(e) {
        if (e) e.stopPropagation();
        
        if (window.innerWidth <= 768) {
            window.openMobileInbox();
            return;
        }
        const panel = document.getElementById('desktopInboxPanel');
        const toggle = document.getElementById('messagesToggle');
        if (!panel) return;
        const shouldOpen = !panel.classList.contains('active');
        window.closeAllHeaderDropdowns();
        if (!shouldOpen) return;
        panel.classList.add('active');
        setDesktopInboxView('list');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
        await initializeDesktopInbox();
        if (desktopInboxMissions && desktopInboxMissions.length) {
            setDesktopInboxTabUI();
            renderDesktopInboxList();
        }
        if (!desktopInboxMissions || !desktopInboxMissions.length) {
            await refreshDesktopInboxFeed(true);
        }
    };

    window.openMobileInbox = async function() {
        if (!document.getElementById('mobileInboxHub')) window.injectGlobalInbox();
        
        document.body.classList.add('mobile-inbox-active');
        if (window.lockMobilePageScroll) window.lockMobilePageScroll();
        const list = document.getElementById('mobileInboxList');
        
        if (!list) return;

        list.innerHTML = `<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">${t('inbox.no_inbox_activity', 'No inbox activity')}</div>`;
        mobileInboxTab = 'inbox';
        mobileInboxMissions = [];
        mobileInboxAuth = null;
        setMobileInboxTabUI();

        const auth = readAuthState();
        const token = getAuthToken(auth);
        if (!auth || !auth.isLoggedIn) return window.location.href='/login/';
        const cachedEarly = readMissionCache(auth);
        if (cachedEarly.length) {
            mobileInboxMissions = Array.isArray(cachedEarly) ? cachedEarly : [];
            mobileInboxAuth = auth;
            const inboxCountEarly = mobileInboxMissions.filter(isInboxMission).length;
            const contractsCountEarly = mobileInboxMissions.filter(isContractMission).length;
            if (mobileInboxTab === 'inbox' && inboxCountEarly === 0 && contractsCountEarly > 0) {
                mobileInboxTab = 'contracts';
            }
            setMobileInboxTabUI();
            renderMobileInboxList();
        }
        if (!token) {
            if (cachedEarly.length) return;
            list.innerHTML = `<div style="padding:2rem; text-align:center; color:#888; font-size:0.8rem;">${t('inbox.session_unavailable', 'Session unavailable. Reconnect.')}</div>`;
            return;
        }

        try {
            const res = await fetch('/.netlify/functions/get-my-missions', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success && data.missions) {
                mobileInboxMissions = Array.isArray(data.missions) ? data.missions : [];
                mobileInboxAuth = auth;
                const inboxCount = mobileInboxMissions.filter(isInboxMission).length;
                const contractsCount = mobileInboxMissions.filter(isContractMission).length;
                if (mobileInboxTab === 'inbox' && inboxCount === 0 && contractsCount > 0) {
                    mobileInboxTab = 'contracts';
                }
                writeMissionCache(auth, data.missions);
                setMobileInboxTabUI();
                renderMobileInboxList();
                try { window.dispatchEvent(new CustomEvent('maurinex:inbox-refresh')); } catch (_) {}
            }
        } catch (err) {
            console.error(err);
            const cached = readMissionCache(auth);
            if (cached.length) {
                mobileInboxMissions = Array.isArray(cached) ? cached : [];
                mobileInboxAuth = auth;
                const inboxCount = mobileInboxMissions.filter(isInboxMission).length;
                const contractsCount = mobileInboxMissions.filter(isContractMission).length;
                if (mobileInboxTab === 'inbox' && inboxCount === 0 && contractsCount > 0) {
                    mobileInboxTab = 'contracts';
                }
                setMobileInboxTabUI();
                renderMobileInboxList();
            } else {
                mobileInboxMissions = [];
                list.innerHTML = `<div style="padding:2rem; text-align:center; color:#888; font-size:0.8rem;">${t('inbox.unable_load_inbox', 'Unable to load inbox')}</div>`;
            }
        }
    };

    window.openMobileChat = async function(missionId) {
        const overlay = document.getElementById('mobileActiveChat');
        if (!overlay) return;
        if (window.lockMobilePageScroll) window.lockMobilePageScroll();
        overlay.style.display = 'block';
        const chatFooter = overlay.querySelector('.chat-input-footer');
        if (chatFooter) chatFooter.style.display = 'flex';
        
        const auth = readAuthState();
        const token = getAuthToken(auth);
        mobileActiveMissionId = missionId;
        mobileActiveThread = (mobileInboxMissions || []).find(m => String(m.id) === String(missionId)) || null;
        const peerName = mobileActiveThread ? (missionPeerName(mobileActiveThread, mobileInboxAuth || auth) || mobileActiveThread.channelName) : null;
        const headerName = document.getElementById('chatHeaderName');
        const headerPfp = document.getElementById('chatHeaderPfp');
        if (headerName) headerName.textContent = peerName || 'Maurinex';
        if (headerPfp) {
            headerPfp.innerHTML = mobileActiveThread
                ? missionPeerAvatarMarkup(mobileActiveThread, mobileInboxAuth || auth)
                : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#111;color:var(--studio-accent);font-weight:900;">M</div>`;
        }
        markMissionSeen(missionId, auth);
        if (!token) return;
        try {
            const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${missionId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                renderMobileMessages(data.messages, false);
            }
        } catch (err) { console.error(err); }
    };

    window.closeMobileChat = () => {
        document.getElementById('mobileActiveChat').style.display = 'none';
        mobileActiveMissionId = null;
        mobileActiveThread = null;
    };

    window.sendMobileMessage = async function() {
        const input = document.getElementById('mobileChatInput');
        const content = input.value.trim();
        if (!content) return;
        if (!mobileActiveMissionId) return;
        const auth = readAuthState();
        const token = getAuthToken(auth);
        input.value = '';
        if (!token) return;
        try {
            const sendRes = await fetch('/.netlify/functions/send-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ missionId: mobileActiveMissionId, content, type: 'text' })
            });
            const sendData = await sendRes.json();
            if (!sendRes.ok || !sendData.success) throw new Error(sendData.message || 'Unable to send');

            const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${mobileActiveMissionId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                renderMobileMessages(data.messages, true);
                try { window.dispatchEvent(new CustomEvent('maurinex:inbox-refresh')); } catch (_) {}
            }
        } catch (err) {
            console.error(err);
            if (window.showNeuralToast) {
                window.showNeuralToast(t('message.error_title', 'Message Error'), err.message || t('message.unable_send', 'Unable to send message.'), 'error');
            }
        }
    };

    function resolveMessageIsMe(msg, auth) {
        if (!msg) return false;
        if (msg.isMe === true) return true;
        if (msg.isMe === false) return false;
        const authId = auth && auth.user && auth.user.id;
        const senderId = msg.senderId ?? msg.sender_id ?? msg.senderID;
        if (authId == null || senderId == null) return false;
        return Number(senderId) === Number(authId) || String(senderId) === String(authId);
    }

    function resolveMessageContent(msg) {
        if (!msg) return '';
        return msg.content ?? msg.message ?? msg.body ?? '';
    }

    function renderMobileMessages(messages, stickBottom = false) {
        const container = document.getElementById('mobileMessageStream');
        if (!container) return;
        const thread = mobileActiveThread;
        const auth = mobileInboxAuth || readAuthState();
        const peerName = thread ? (missionPeerName(thread, auth) || thread.channelName || 'Maurinex') : 'Maurinex';
        const peerAvatar = thread
            ? missionPeerAvatarMarkup(thread, auth)
            : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#111;color:var(--studio-accent);font-weight:900;">M</div>`;
        const intro = `
            <div class="chat-intro-card">
                <div class="chat-intro-avatar">${peerAvatar}</div>
                <div class="chat-intro-name">${peerName}</div>
            </div>
        `;
        const items = (Array.isArray(messages) ? messages : []).map(msg => {
            const isMe = resolveMessageIsMe(msg, auth);
            const content = escapeHtml(resolveMessageContent(msg));
            return `
                <div class="msg-bubble ${isMe ? 'sent' : 'received'}" style="align-self: ${isMe ? 'flex-end' : 'flex-start'}; background: ${isMe ? 'var(--studio-accent)' : '#1a1a1a'}; color: ${isMe ? '#000' : '#fff'}; padding: 0.75rem 1rem; border-radius: 15px; max-width: 80%; font-size: 0.85rem;">
                    ${content}
                </div>
            `;
        }).join('');
        container.innerHTML = `${intro}${items || `<div class="desktop-inbox-empty">${t('inbox.no_messages', 'No messages yet')}</div>`}`;
        container.scrollTop = stickBottom ? container.scrollHeight : 0;
    }

    async function fetchActivityFeedData() {
        const auth = readAuthState();
        const token = getAuthToken(auth);
        if (!auth || !token) {
            return { auth: null, missions: null, error: null };
        }

        try {
            const res = await fetch('/.netlify/functions/get-my-missions', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success && Array.isArray(data.missions)) {
                writeMissionCache(auth, data.missions);
                return { auth, missions: Array.isArray(data.missions) ? data.missions : [], error: null };
            }
            return { auth, missions: [], error: null };
        } catch (err) {
            console.error('Feed error:', err);
            const cached = readMissionCache(auth);
            return { auth, missions: Array.isArray(cached) ? cached : [], error: err };
        }
    }

    function setDesktopInboxTabUI() {
        const inboxBtn = document.getElementById('desktopInboxTabInbox');
        const contractsBtn = document.getElementById('desktopInboxTabContracts');
        if (inboxBtn) {
            inboxBtn.classList.toggle('is-active', desktopInboxTab === 'inbox');
            inboxBtn.setAttribute('aria-selected', desktopInboxTab === 'inbox' ? 'true' : 'false');
        }
        if (contractsBtn) {
            contractsBtn.classList.toggle('is-active', desktopInboxTab === 'contracts');
            contractsBtn.setAttribute('aria-selected', desktopInboxTab === 'contracts' ? 'true' : 'false');
        }
    }

    function setDesktopInboxView(view) {
        desktopInboxView = view === 'chat' ? 'chat' : 'list';
        const tabs = document.querySelector('#desktopInboxPanel .desktop-inbox-tabs');
        const list = document.getElementById('desktopInboxList');
        const chat = document.getElementById('desktopInboxChat');
        if (tabs) tabs.style.display = desktopInboxView === 'chat' ? 'none' : '';
        if (list) list.style.display = desktopInboxView === 'chat' ? 'none' : '';
        if (chat) chat.style.display = desktopInboxView === 'chat' ? 'flex' : 'none';
    }

    function renderDesktopInboxList() {
        const list = document.getElementById('desktopInboxList');
        const badge = document.getElementById('desktopInboxBadge');
        const iconBadge = document.getElementById('headerMissionBadge');
        if (!list) return;
        const src = Array.isArray(desktopInboxMissions) ? desktopInboxMissions : [];
        const filtered = desktopInboxTab === 'contracts'
            ? src.filter(isContractMission)
            : src.filter(isInboxMission);
        const unseenTotal = src.filter((m) => isMissionUnread(m, desktopInboxAuth)).length;

        if (badge) {
            const contractsCount = src.filter((m) => isContractMission(m) && isMissionUnread(m, desktopInboxAuth)).length;
            const inboxCount = src.filter((m) => isInboxMission(m) && isMissionUnread(m, desktopInboxAuth)).length;
            const value = desktopInboxTab === 'contracts' ? contractsCount : inboxCount;
            badge.textContent = String(value);
            badge.style.visibility = value > 0 ? 'visible' : 'hidden';
        }

        if (iconBadge) {
            if (unseenTotal > 0) {
                iconBadge.textContent = String(unseenTotal > 99 ? '99+' : unseenTotal);
                iconBadge.style.display = 'inline-flex';
                iconBadge.classList.remove('hidden');
            } else {
                iconBadge.textContent = '0';
                iconBadge.style.display = 'none';
                iconBadge.classList.add('hidden');
            }
        }

        if (!desktopInboxAuth || !desktopInboxAuth.token) {
            list.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.login_to_view', 'Login to view inbox')}</div>`;
            return;
        }

        if (!filtered.length) {
            list.innerHTML = desktopInboxTab === 'contracts'
                ? `<div class="desktop-inbox-empty">${t('inbox.no_contract_threads', 'No contract threads')}</div>`
                : `<div class="desktop-inbox-empty">${t('inbox.no_inbox_activity', 'No inbox activity')}</div>`;
            return;
        }

        list.innerHTML = filtered.slice(0, 14).map((m) => {
            const isHoster = m.hoster === desktopInboxAuth.user.username;
            const peerName = missionPeerName(m, desktopInboxAuth) || (isHoster ? m.streamer : m.hoster) || m.channelName || 'User';
            const peerAvatar = missionPeerAvatarMarkup(m, desktopInboxAuth);
            const unread = missionUnreadCount(m, desktopInboxAuth);
            const preview = missionPreviewText(m);
            return `
                <button class="desktop-inbox-row" type="button" onclick="window.openDesktopActiveChat('${m.id}', event)">
                    <div class="desktop-inbox-avatar">${peerAvatar}</div>
                    <div class="desktop-inbox-row-main">
                        <span class="desktop-inbox-row-name">${escapeHtml(peerName)}</span>
                        <span class="desktop-inbox-row-meta">${escapeHtml(preview)}</span>
                    </div>
                    ${unread > 0 ? `<span class="desktop-inbox-row-badge">${unread}</span>` : ''}
                </button>
            `;
        }).join('');
    }

    function hydrateDesktopInboxFromCache() {
        const auth = readAuthState();
        if (!auth || !auth.isLoggedIn) return false;
        const cached = readMissionCache(auth);
        if (!cached.length) return false;
        desktopInboxAuth = auth;
        desktopInboxMissions = Array.isArray(cached) ? cached : [];
        setDesktopInboxTabUI();
        renderDesktopInboxList();
        return true;
    }

    function renderDesktopActiveMessages(messages) {
        const stream = document.getElementById('desktopInboxChatStream');
        if (!stream) return;
        const items = Array.isArray(messages) ? messages : [];
        if (!items.length) {
            stream.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.no_messages', 'No messages yet')}</div>`;
            return;
        }
        const auth = desktopInboxAuth || readAuthState();
        stream.innerHTML = items.map((msg) => {
            const isMe = resolveMessageIsMe(msg, auth);
            const content = escapeHtml(resolveMessageContent(msg));
            return `
                <div class="desktop-inbox-chat-msg ${isMe ? 'is-me' : 'is-peer'}">
                    <span>${content}</span>
                </div>
            `;
        }).join('');
        stream.scrollTop = stream.scrollHeight;
    }

    window.openDesktopActiveChat = async function(missionId, evt) {
        if (evt) {
            evt.preventDefault();
            evt.stopPropagation();
        }
        const panel = document.getElementById('desktopInboxPanel');
        if (!panel) return;
        const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
        if (!auth || !auth.token) {
            window.location.href = '/login/';
            return;
        }

        desktopActiveMissionId = missionId;
        markMissionSeen(missionId, auth);
        panel.classList.add('active');
        setDesktopInboxView('chat');
        const compose = document.querySelector('#desktopInboxPanel .desktop-inbox-chat-compose');
        if (compose) compose.style.display = 'grid';
        // Delay list refresh so the click that opened the chat can't close the panel via global click handlers.
        setTimeout(() => renderDesktopInboxList(), 0);
        const thread = (desktopInboxMissions || []).find(m => String(m.id) === String(missionId));
        const peerName = thread ? (missionPeerName(thread, desktopInboxAuth || auth) || thread.channelName) : null;
        const title = document.getElementById('desktopInboxChatTitle');
        if (title) title.textContent = peerName || t('inbox.thread', 'Thread');
        const stream = document.getElementById('desktopInboxChatStream');
        if (stream) stream.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.loading_thread', 'Loading thread...')}</div>`;
        try {
            const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${missionId}`, {
                headers: { 'Authorization': `Bearer ${auth.token}` }
            });
            const data = await res.json();
            if (data && data.success) renderDesktopActiveMessages(data.messages);
            else renderDesktopActiveMessages([]);
        } catch (err) {
            console.error(err);
            if (stream) stream.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.unable_load_thread', 'Unable to load thread')}</div>`;
        }
    };

    window.closeDesktopActiveChat = function() {
        setDesktopInboxView('list');
        desktopActiveMissionId = null;
    };

    window.sendDesktopActiveMessage = async function() {
        if (!desktopActiveMissionId) return;
        const input = document.getElementById('desktopInboxChatInput');
        const content = input ? input.value.trim() : '';
        if (!content) return;
        const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
        if (!auth || !auth.token) {
            window.location.href = '/login/';
            return;
        }

        if (input) input.value = '';
        try {
            const res = await fetch('/.netlify/functions/send-message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${auth.token}` },
                body: JSON.stringify({ missionId: desktopActiveMissionId, content, type: 'text' })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message || 'Unable to send');
            await window.openDesktopActiveChat(desktopActiveMissionId);
            refreshDesktopInboxFeed();
            try { window.dispatchEvent(new CustomEvent('maurinex:inbox-refresh')); } catch (_) {}
        } catch (err) {
            console.error(err);
            if (window.showNeuralToast) {
                window.showNeuralToast(t('message.error_title', 'Message Error'), err.message || t('message.unable_send', 'Unable to send message.'), 'error');
            }
        }
    };

    async function refreshDesktopInboxFeed(silent = false) {
        const list = document.getElementById('desktopInboxList');
        if (!list) return;
        const hasExistingRows = !!list.querySelector('.desktop-inbox-row');
        const hasExistingEmpty = !!list.querySelector('.desktop-inbox-empty');
        const hydratedFromCache = hydrateDesktopInboxFromCache();
        if (!silent && !hydratedFromCache && !hasExistingRows && !hasExistingEmpty) {
            list.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.syncing', 'Syncing telemetry...')}</div>`;
        }
        const { auth, missions, error } = await fetchActivityFeedData();
        desktopInboxAuth = auth;
        desktopInboxMissions = Array.isArray(missions) ? missions : [];
        setDesktopInboxTabUI();
        renderDesktopInboxList();
        if (error && desktopInboxAuth) {
            list.innerHTML = `<div class="desktop-inbox-empty">${t('inbox.unable_load_inbox', 'Unable to load inbox')}</div>`;
        }
    }

    window.switchDesktopInboxTab = function(tab) {
        desktopInboxTab = (tab === 'contracts') ? 'contracts' : 'inbox';
        setDesktopInboxView('list');
        setDesktopInboxTabUI();
        renderDesktopInboxList();
    };

    function armDesktopInboxRefresh() {
        if (document.body.classList.contains('page-profile')) return;
        if (desktopInboxTimerId) return;
        const tick = async () => {
            if (document.hidden) return;
            if (!document.body.classList.contains('page-login') && document.getElementById('desktopInboxPanel')) {
                await refreshDesktopInboxFeed(true);
            }
        };
        const loop = async () => {
            await tick();
            desktopInboxTimerId = window.setTimeout(loop, getDesktopInboxPollMs());
        };
        loop();
    }

    async function initializeDesktopInbox() {
        if (desktopInboxInitialized) return;
        desktopInboxInitialized = true;
        if (document.body.classList.contains('page-login')) return;
        if (!document.getElementById('desktopInboxPanel')) return;
        desktopInboxTab = 'inbox';
        setDesktopInboxTabUI();
        hydrateDesktopInboxFromCache();
        await refreshDesktopInboxFeed(true);
        armDesktopInboxRefresh();
    }

    window.refreshInboxTranslationUI = function() {
        const search = document.getElementById('inboxSearch');
        if (search) search.placeholder = t('inbox.search_placeholder', 'Search operators...');

        const mobileTabs = document.querySelector('#mobileInboxHub .inbox-tabs');
        if (mobileTabs) mobileTabs.setAttribute('aria-label', t('inbox.filters_aria', 'Inbox filters'));

        const mobileInput = document.getElementById('mobileChatInput');
        if (mobileInput) mobileInput.placeholder = t('inbox.message_placeholder', 'Message...');

        const mobileSend = document.querySelector('#mobileActiveChat .chat-input-footer button');
        if (mobileSend) mobileSend.textContent = t('common.send', 'Send');

        setMobileInboxTabUI();

        const msgToggle = document.getElementById('messagesToggle');
        if (msgToggle) msgToggle.setAttribute('aria-label', t('inbox.view_aria', 'View Inbox'));

        const panel = document.getElementById('desktopInboxPanel');
        if (panel) panel.setAttribute('aria-label', t('inbox.desktop_aria', 'Desktop Inbox'));

        const panelTitle = document.querySelector('#desktopInboxPanel .desktop-inbox-header h4');
        if (panelTitle) panelTitle.textContent = t('inbox.desktop_header', 'Inbox');

        const desktopTabs = document.querySelector('#desktopInboxPanel .desktop-inbox-tabs');
        if (desktopTabs) desktopTabs.setAttribute('aria-label', t('inbox.desktop_filters_aria', 'Desktop inbox filters'));

        const tabInbox = document.getElementById('desktopInboxTabInbox');
        if (tabInbox) tabInbox.textContent = t('inbox.tab_inbox', 'Inbox');

        const tabContracts = document.getElementById('desktopInboxTabContracts');
        if (tabContracts) tabContracts.textContent = t('inbox.tab_contracts', 'Contracts');

        const desktopInput = document.getElementById('desktopInboxChatInput');
        if (desktopInput) {
            const label = t('inbox.type_message_placeholder', 'Type a message...');
            desktopInput.placeholder = label;
            desktopInput.setAttribute('aria-label', label);
        }

        const desktopSend = document.querySelector('#desktopInboxPanel .desktop-inbox-chat-compose button');
        if (desktopSend) desktopSend.textContent = t('common.send', 'Send');
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            ensureDesktopInboxUI();
            if (window.refreshInboxTranslationUI) window.refreshInboxTranslationUI();
        });
    } else {
        ensureDesktopInboxUI();
        if (window.refreshInboxTranslationUI) window.refreshInboxTranslationUI();
    }

    window.addEventListener('focus', () => {
        if (document.body.classList.contains('page-profile')) return;
        const panel = document.getElementById('desktopInboxPanel');
        if (!panel || document.body.classList.contains('page-login')) return;
        if (desktopInboxInitialized) refreshDesktopInboxFeed(true);
    });
})();
