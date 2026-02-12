// --- Common Utility Functions ---
(function(){
  function shouldReduceMotion(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function isElementVisible(el){ if(!el) return false; try{ const s = getComputedStyle(el); if(s.display==='none' || s.visibility==='hidden' || s.opacity==='0') return false; }catch(e){} const r = el.getBoundingClientRect(); return !!(r.width||r.height); }
  function wrapWordsIfNeeded(el){
    if(!el) return;
    try{ if(el.querySelectorAll && el.querySelectorAll('.word') && el.querySelectorAll('.word').length) return; }catch(e){}
    const text=(el.textContent||'').trim();
    if(!text) return;
    const tokens=text.split(/(\s+)/);
    el.innerHTML='';
    tokens.forEach(tok=>{
      if(/^\s+$/.test(tok)){ el.appendChild(document.createTextNode(tok)); return; }
      const sp=document.createElement('span'); sp.className='word'; sp.textContent=tok; el.appendChild(sp);
    });
  }
  function translateWithFlash(el, newText){
    if(!el) return;
    if(document.body.classList.contains('is-mobile') || shouldReduceMotion() || !isElementVisible(el)){
      el.textContent = newText;
      return;
    }
    const existingSpans = Array.from(el.querySelectorAll('.word'));
    const outDuration = 120;
    const stagger = 80;
    const inCleanup = 220;
    if (!existingSpans.length){
      el.textContent = newText;
      wrapWordsIfNeeded(el);
      const newSpans = Array.from(el.querySelectorAll('.word'));
      newSpans.forEach((s,i)=>{ setTimeout(()=>{ s.classList.add('flash-in'); setTimeout(()=> s.classList.remove('flash-in'), inCleanup); }, i*stagger); });
      return;
    }
    existingSpans.forEach((s,i)=> setTimeout(()=> s.classList.add('flash-out'), i*stagger));
    const totalOut = outDuration + stagger * existingSpans.length;
    setTimeout(()=>{
      el.textContent = newText;
      wrapWordsIfNeeded(el);
      const newSpans = Array.from(el.querySelectorAll('.word'));
      newSpans.forEach((s,i)=>{ setTimeout(()=>{ s.classList.add('flash-in'); setTimeout(()=> s.classList.remove('flash-in'), inCleanup); }, i*stagger); });
    }, totalOut + 20);
  }
  window.shouldReduceMotion = shouldReduceMotion;
  window.isElementVisible = isElementVisible;
  window.wrapWordsIfNeeded = wrapWordsIfNeeded;
  window.translateWithFlash = translateWithFlash;
})();

// --- Translation System Setup ---
(function(){
  function setSavedLang(lang){ try{ localStorage.setItem('siteLang', lang); }catch(e){} try{ document.cookie = 'siteLang=' + lang + '; path=/; max-age=31536000'; }catch(e){} }
  function getSavedLang(){ try{ const ls = localStorage.getItem('siteLang'); if (ls) return ls; }catch(e){} const m = document.cookie.match(/(?:^|; )siteLang=([^;]+)/); return m ? m[1] : null; }

  window.applyPageSpecificTranslations = (lang, translations) => {};

  async function applyLang(lang){
    console.log(`[app.js] applyLang: ${lang}`);
    const isMobileView = window.matchMedia('(max-width: 600px)').matches || document.body.classList.contains('is-mobile');
    const isInitialLoadAfterLangChange = sessionStorage.getItem('reloadingForLangChange');

    if (isMobileView && isInitialLoadAfterLangChange) {
      sessionStorage.removeItem('reloadingForLangChange');
    }

    const translations = window.MaurinexTranslations.translations[lang];
    document.querySelectorAll('[data-i18n]').forEach(el=>{
        const key = el.getAttribute('data-i18n');
        if (!(translations && translations[key])) return;
        const translatedText = translations[key];
        if (key === 'contact.email' && el.tagName === 'A') el.href = `mailto:${translatedText}`;
        else if (key === 'contact.whatsapp' && el.tagName === 'A') el.href = `https://wa.me/${translatedText.replace(/\s+/g, '').replace(/^\+/, '')}`;
        else if (key === 'main.lead' || key === 'about.lead') el.textContent = translatedText;
        else if (key === 'nav.brand' || key === 'main.brand_html') {
            if(key === 'main.brand_html') el.innerHTML = translatedText; else el.textContent = translatedText;
            if (window.applyLogoChars) window.applyLogoChars(el.parentElement);
        } else {
            try{ window.translateWithFlash(el, translatedText); }catch(e){ el.textContent = translatedText; }
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations && translations[key]) el.placeholder = translations[key];
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach(el=>{
        const key = el.getAttribute('data-i18n-aria-label');
        if (translations && translations[key]) el.setAttribute('aria-label', translations[key]);
    });

    document.documentElement.lang = lang;
    setSavedLang(lang);
    const btn = document.getElementById('langToggle'); if (btn) { const s = btn.querySelector('span'); if (s) s.textContent = lang.toUpperCase(); }
    
    if (isMobileView && !isInitialLoadAfterLangChange) {
      sessionStorage.setItem('reloadingForLangChange', 'true');
      location.reload();
      return;
    }

    try{ window.applyPageSpecificTranslations(lang, translations); }catch(e){}
    if (window.populateNavigation) window.populateNavigation();
    if (window.syncAuthState) window.syncAuthState(); 
    try{ window.dispatchEvent(new Event('redrawNavCanvas')); }catch(e){}
  }

  const TRANSLATIONS_VERSION = '2026-02-12';
  const TRANSLATIONS_CACHE_KEY = 'maurinex_translations_cache';
  const TRANSLATIONS_VERSION_KEY = 'maurinex_translations_version';

  async function loadTranslations() {
    if (window.MaurinexTranslations) return window.MaurinexTranslations;
    if (window.__maurinexTranslationsPromise) return window.__maurinexTranslationsPromise;

    try {
      const cachedVersion = localStorage.getItem(TRANSLATIONS_VERSION_KEY);
      const cached = localStorage.getItem(TRANSLATIONS_CACHE_KEY);
      if (cached && cachedVersion === TRANSLATIONS_VERSION) {
        window.MaurinexTranslations = JSON.parse(cached);
        return window.MaurinexTranslations;
      }
    } catch (e) {}

    window.__maurinexTranslationsPromise = fetch('/assets/translations/all.json', { cache: 'force-cache' })
      .then(res => {
        if (!res.ok) throw new Error(`Translations fetch failed: ${res.status}`);
        return res.json();
      })
      .then(data => {
        window.MaurinexTranslations = data;
        try {
          localStorage.setItem(TRANSLATIONS_CACHE_KEY, JSON.stringify(data));
          localStorage.setItem(TRANSLATIONS_VERSION_KEY, TRANSLATIONS_VERSION);
        } catch (e) {}
        return data;
      })
      .catch(async (err) => {
        console.warn('[app.js] JSON translations failed, falling back to JS file.', err);
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = '/assets/translations/all.js';
          s.defer = true;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('Fallback translations script failed to load'));
          document.head.appendChild(s);
        });
        if (!window.MaurinexTranslations) throw err;
        return window.MaurinexTranslations;
      });

    return window.__maurinexTranslationsPromise;
  }

  // Warm the translations fetch as early as possible.
  loadTranslations();

  document.addEventListener('DOMContentLoaded', ()=>{
    const initialLang = getSavedLang() || 'fr';
    loadTranslations().then(() => applyLang(initialLang)).catch((e) => {
      console.error('[app.js] Failed to load translations.', e);
    });
  });

  window.setSavedLang = setSavedLang;
  window.getSavedLang = getSavedLang;
  window.applyLang = applyLang;
  window.loadTranslations = loadTranslations;
})();

// --- Global Loading System ---
(function(){
  const loadingStates = {};
  const globalRequiredComponents = new Set();
  let pageReadyCallback = null;
  let pageReadyTimeout = null;
  const maxWaitTime = 8000; 

  window.injectGlobalLoader = function() {
    if (window.disableGlobalLoader || document.body.classList.contains('page-checkout')) return;
    if (document.getElementById('loadingOverlay')) return;
    const loader = document.createElement('div');
    loader.id = 'loadingOverlay';
    loader.className = 'loading-overlay';
    loader.innerHTML = `<div class="spinner-1"></div><div class="text">Synchronizing...</div>`;
    document.body.prepend(loader);
    pageReadyTimeout = setTimeout(() => { window.hideGlobalLoader(); }, maxWaitTime);
  };

  window.markComponentLoaded = function(name) {
    loadingStates[name] = true;
    if (pageReadyCallback) pageReadyCallback();
  };

  window.markPageReady = function(required = []) {
    required.forEach(comp => globalRequiredComponents.add(comp));
    const check = () => {
      const all = Array.from(globalRequiredComponents).every(c => loadingStates[c]);
      if (all) { setTimeout(() => window.hideGlobalLoader(), 500); }
      else { pageReadyCallback = check; }
    };
    check();
  };

  window.hideGlobalLoader = function() {
    const loader = document.getElementById('loadingOverlay');
    if (loader && !loader.classList.contains('fade-out')) {
        loader.classList.add('fade-out');
        clearTimeout(pageReadyTimeout);
        setTimeout(() => { if(loader.parentNode) loader.remove(); }, 800); 
    }
  };

  document.addEventListener('DOMContentLoaded', window.injectGlobalLoader);
})();

// --- Global UI Injection (Inbox & Account) ---
(function(){
    window.injectGlobalInbox = function() {
        if (document.getElementById('mobileInboxHub')) return;
        
        const inboxHtml = `
            <div id="mobileInboxHub" class="mobile-only-view">
                <div class="inbox-search-wrap">
                    <input type="text" placeholder="Search operators..." id="inboxSearch">
                    <button class="inbox-close-btn" onclick="window.closeMobileInbox()">✕</button>
                </div>
                <div class="inbox-stories-bar">
                    <div id="inboxHexagonGrid" class="hex-stories-scroll"></div>
                </div>
                <div class="inbox-list-container">
                    <h3 class="inbox-section-title">Messages</h3>
                    <div id="mobileChatList" class="mobile-chat-list"></div>
                </div>
            </div>
            <div id="mobileActiveChat" class="mobile-only-view chat-overlay">
                <header class="chat-header">
                    <button class="chat-back-btn" onclick="window.closeMobileChat()">←</button>
                    <div class="chat-user-info">
                        <div class="chat-pfp-mini" id="chatHeaderPfp"></div>
                        <div class="chat-header-text">
                            <span id="chatHeaderName">Operator</span>
                            <small id="chatHeaderStatus">Online</small>
                        </div>
                    </div>
                </header>
                <div id="mobileMessageStream" class="message-stream"></div>
                <div class="chat-input-footer">
                    <input type="text" id="mobileChatInput" placeholder="Message...">
                    <button onclick="window.sendMobileMessage()">Send</button>
                </div>
            </div>
        `;
        const div = document.createElement('div');
        div.innerHTML = inboxHtml;
        while (div.firstChild) {
            document.body.appendChild(div.firstChild);
        }
    };

    window.injectAccountDropdown = function() {
        // Force re-inject to handle auth state changes
        const existing = document.getElementById('accountDropdown');
        if (existing) existing.remove();

        const container = document.getElementById('accountSelector');
        if (!container) return;

        const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
        const isLoggedIn = auth.isLoggedIn;

        const dd = document.createElement('div');
        dd.id = 'accountDropdown';
        dd.className = 'messages-dropdown account-dropdown';
        
        let content = '';
        
        if (isLoggedIn) {
            content = `
                <div class="dropdown-header"><h4>Command Center</h4></div>
                <div class="dropdown-list">
                    <div class="dropdown-item" onclick="window.location.href='/profile/'">
                        <div class="item-avatar">👤</div>
                        <div class="item-info"><div class="item-title">My Studio Profile</div><div class="item-meta">Settings & Identity</div></div>
                    </div>
                    
                    <div class="dropdown-divider" style="height:1px; background:rgba(255,255,255,0.05); margin:0.5rem 0;"></div>
                    
                    <div class="dropdown-item" onclick="window.location.href='/social-assistance/Streamer/'">
                        <div class="item-avatar">🛒</div>
                        <div class="item-info"><div class="item-title">Streamer Portal</div><div class="item-meta">Manage missions</div></div>
                    </div>
                    <div class="dropdown-item" onclick="window.location.href='/social-assistance/Hoster/'">
                        <div class="item-avatar">📡</div>
                        <div class="item-info"><div class="item-title">Hoster Portal</div><div class="item-meta">Manage nodes</div></div>
                    </div>
            `;
        } else {
            content = `
                <div class="dropdown-header"><h4>Welcome</h4></div>
                <div class="dropdown-list">
                    <div class="dropdown-item" onclick="window.location.href='/login/'">
                        <div class="item-avatar">🔑</div>
                        <div class="item-info"><div class="item-title" data-i18n="auth.login_btn">Login</div><div class="item-meta">Access your dashboard</div></div>
                    </div>
                    <div class="dropdown-item" onclick="window.location.href='/login/'">
                        <div class="item-avatar">✨</div>
                        <div class="item-info"><div class="item-title" data-i18n="auth.signup_btn">Sign Up</div><div class="item-meta">Create a new account</div></div>
                    </div>
            `;
        }

        const currentLang = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
        const langOrder = ['fr', 'en', 'es'];
        const langLabels = { fr: 'FR', en: 'EN', es: 'ES' };
        const langButtons = langOrder
            .filter(l => l !== currentLang)
            .map(l => `<button class="lang-pill" onclick="window.applyLang('${l}')">${langLabels[l]}</button>`)
            .join('');

        // Shared footer (Language Switcher)
        content += `
                <div class="dropdown-divider" style="height:1px; background:rgba(255,255,255,0.05); margin:0.5rem 0;"></div>
                <div class="dropdown-item" style="cursor: default; pointer-events: none;">
                    <div class="item-info"><div class="item-title" style="font-size:0.7rem; opacity:0.5; text-transform:uppercase;">Select Language</div></div>
                </div>
                <div class="dropdown-item lang-switch-row" style="padding-top:0; display:flex; gap:0.5rem; justify-content:center;">
                    ${langButtons}
                </div>
            </div>
        `;

        if (isLoggedIn) {
            content += `
                <div class="dropdown-footer">
                    <button onclick="localStorage.removeItem('maurinex_auth'); window.location.href='/';">Terminate Session</button>
                </div>
            `;
        }

        dd.innerHTML = content;
        container.appendChild(dd);
    };

    window.closeMobileInbox = function() {
        document.body.classList.remove('mobile-inbox-active');
    };

    document.addEventListener('DOMContentLoaded', () => {
        window.injectGlobalInbox();
        window.injectAccountDropdown();
    });
})();

// --- Site Visuals & Device Tracking ---
(function(){
  let starfieldScheduled = false;

  function initStarfield() {
    if (document.getElementById('starfield')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'starfield';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d', { alpha: false });
    let w, h;
    const gridSize = 100;
    const palette = ['#000000', '#0d0d0d', '#1a1a1a', '#1a0f00', '#2d1a00', '#402600', '#d4af37'];
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    let frame = 0;
    const center = gridSize / 2;
    function animate() {
      const cellW = w / gridSize, cellH = h / gridSize;
      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          let offset = (row < center ? center - row : row - center) + (col < center ? center - col : col - center) + frame;
          ctx.fillStyle = palette[Math.floor(Math.abs(offset)) % palette.length];
          ctx.fillRect(col * cellW, row * cellH, cellW + 1, cellH + 1);
        }
      }
      frame += 0.3;
      requestAnimationFrame(animate);
    }
    window.addEventListener('resize', resize);
    resize(); animate();
  }

  function scheduleStarfield() {
    if (starfieldScheduled) return;
    starfieldScheduled = true;
    const run = () => { starfieldScheduled = false; initStarfield(); };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(run, { timeout: 2000 });
    } else {
      setTimeout(run, 1500);
    }
  }

  function updateDeviceClass(){
    const isMobile = window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
    if (document.body) {
      document.body.classList.toggle('is-mobile', isMobile);
      let segments = window.location.pathname.split('/').filter(Boolean);
      let pageName = (segments.length > 0) ? segments[segments.length - 1].replace('.html', '') : 'index';
      document.body.classList.add('page-' + pageName.toLowerCase());
    }
    if (!isMobile) scheduleStarfield();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateDeviceClass);
  else updateDeviceClass();
  window.addEventListener('resize', updateDeviceClass);
  window.updateDeviceClass = updateDeviceClass;
})();

// --- Logo Animation ---
(function(){
  const palette = ['#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ffd700'];
  function applyLogoChars(root){
    const logos = (root||document).querySelectorAll('.site-header .logo, .avatar, .h1-brand');
    logos.forEach(logo=>{
      if (logo.classList.contains('no-animate') || logo.querySelector('.char') || logo.querySelector('img')) return;
      const txt = logo.textContent.trim();
      if (!txt) return;
      logo.innerHTML = '';
      Array.from(txt).forEach((ch,i)=>{
        const span = document.createElement('span');
        span.className = 'char char-' + i;
        span.textContent = ch;
        const color = palette[i % palette.length];
        span.style.color = color;
        span.style.textShadow = `${color} 0 0 12px, rgba(0,0,0,0.25) 0 6px 22px`;
        logo.appendChild(span);
      });
    });
  }
  document.addEventListener('DOMContentLoaded', ()=> applyLogoChars(document));
  window.applyLogoChars = applyLogoChars;
})();

// --- Activity Feed (Enhanced Messaging Dropdown) ---
(function(){
    window.toggleMessagesDropdown = async function(e) {
        if (e) e.stopPropagation();
        
        if (window.innerWidth <= 768) {
            window.openMobileInbox();
            return;
        }

        const dd = document.getElementById('messagesDropdown');
        if (!dd) return;
        
        const isActive = dd.classList.contains('active');
        window.closeAllHeaderDropdowns();
        
        if (!isActive) {
            dd.classList.add('active');
            await refreshActivityFeed();
        }
    };

    window.openMobileInbox = async function() {
        if (!document.getElementById('mobileInboxHub')) window.injectGlobalInbox();
        
        document.body.classList.add('mobile-inbox-active');
        const grid = document.getElementById('inboxHexagonGrid');
        const list = document.getElementById('mobileChatList');
        
        if (!grid || !list) return;

        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        if (!auth || !auth.token) return window.location.href='/login/';

        try {
            const res = await fetch('/.netlify/functions/get-my-missions', {
                headers: { 'Authorization': `Bearer ${auth.token}` }
            });
            const data = await res.json();
            if (data.success && data.missions) {
                grid.innerHTML = data.missions.slice(0, 8).map(m => `
                    <div class="story-hex-wrap" onclick="window.openMobileChat('${m.id}')">
                        <div class="story-hex">
                            <div style="font-weight:900; color:#fff;">${m.channelName.charAt(0)}</div>
                        </div>
                        <span class="story-name">${m.channelName.split(' ')[0]}</span>
                    </div>
                `).join('');

                list.innerHTML = data.missions.map(m => `
                    <div class="mobile-chat-row" onclick="window.openMobileChat('${m.id}')">
                        <div class="row-pfp">
                            <div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#111; color:var(--studio-accent); font-weight:900;">${m.channelName.charAt(0)}</div>
                        </div>
                        <div class="row-info">
                            <span class="row-name">${m.channelName}</span>
                            <span class="row-msg">${m.status}: ${m.title}</span>
                        </div>
                    </div>
                `).join('');
            }
        } catch (err) { console.error(err); }
    };

    window.openMobileChat = async function(missionId) {
        const overlay = document.getElementById('mobileActiveChat');
        if (!overlay) return;
        overlay.style.display = 'block';
        
        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        try {
            const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${missionId}`, {
                headers: { 'Authorization': `Bearer ${auth.token}` }
            });
            const data = await res.json();
            if (data.success) {
                renderMobileMessages(data.messages);
                document.getElementById('chatHeaderName').textContent = missionId.substring(0,8).toUpperCase();
            }
        } catch (err) { console.error(err); }
    };

    window.closeMobileChat = () => {
        document.getElementById('mobileActiveChat').style.display = 'none';
    };

    window.sendMobileMessage = async function() {
        const input = document.getElementById('mobileChatInput');
        const content = input.value.trim();
        if (!content) return;
        console.log('Sending message:', content);
        input.value = '';
        const container = document.getElementById('mobileMessageStream');
        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble sent';
        bubble.style.cssText = 'align-self: flex-end; background: var(--studio-accent); color: #000; padding: 0.75rem 1rem; border-radius: 15px; max-width: 80%; font-size: 0.85rem;';
        bubble.textContent = content;
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    };

    function renderMobileMessages(messages) {
        const container = document.getElementById('mobileMessageStream');
        if (!container) return;
        container.innerHTML = messages.map(msg => `
            <div class="msg-bubble ${msg.isMe ? 'sent' : 'received'}" style="align-self: ${msg.isMe ? 'flex-end' : 'flex-start'}; background: ${msg.isMe ? 'var(--studio-accent)' : '#1a1a1a'}; color: ${msg.isMe ? '#000' : '#fff'}; padding: 0.75rem 1rem; border-radius: 15px; max-width: 80%; font-size: 0.85rem;">
                ${msg.content}
            </div>
        `).join('');
        container.scrollTop = container.scrollHeight;
    }

    async function refreshActivityFeed() {
        const list = document.getElementById('headerMissionsList');
        if (!list) return;

        const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
        if (!auth || !auth.token) return;

        try {
            const res = await fetch('/.netlify/functions/get-my-missions', {
                headers: { 'Authorization': `Bearer ${auth.token}` }
            });
            const data = await res.json();
            if (data.success && data.missions) {
                if (data.missions.length === 0) {
                    list.innerHTML = '<div style="padding:2rem; text-align:center; font-size:0.7rem; color:#555;">No recent network activity</div>';
                    return;
                }
                list.innerHTML = '';
                data.missions.slice(0, 5).forEach(m => {
                    const item = document.createElement('div');
                    item.className = 'dropdown-item';
                    const isHoster = m.hoster === auth.user.username;
                    const portalUrl = isHoster ? '/social-assistance/Hoster/' : '/social-assistance/Streamer/';
                    item.onclick = () => window.location.href = `${portalUrl}?missionId=${m.id}`;
                    const statusColor = m.status === 'APPROVED' ? '#2ecc71' : (m.status === 'PENDING' ? '#ffd700' : '#888');
                    item.innerHTML = `
                        <div class="item-avatar" style="border-color:${statusColor}">${m.channelName.charAt(0)}</div>
                        <div class="item-info">
                            <div class="item-title">${m.title}</div>
                            <div class="item-meta">${m.status} ΓÇó @${isHoster ? m.streamer : m.hoster}</div>
                        </div>
                    `;
                    list.appendChild(item);
                });
            }
        } catch (err) { console.error('Feed error:', err); }
    }
})();

// --- Auth Sync ---
(function(){
  function syncAuthState(){
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    const accountToggle = document.getElementById('accountToggle');
    
    // Restore Home Button (Brand Hex)
    const brandContainer = document.querySelector('.site-header .brand');
    if (brandContainer) brandContainer.innerHTML = `<div class="brand-hex" onclick="window.location.href='/'"></div>`;

    if (!accountToggle) return;

    if (auth.isLoggedIn) {
      const user = auth.user || {};
      if (user.avatarUrl) accountToggle.innerHTML = `<img src="${user.avatarUrl}" alt="Profile" class="account-avatar">`;
      else if (user.username) accountToggle.innerHTML = `<div class="account-avatar user-initial-avatar">${user.username.charAt(0).toUpperCase()}</div>`;
      else accountToggle.innerHTML = `<div class="account-avatar">👤</div>`;
    } else {
      // Default Logged Out Icon
      accountToggle.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:20px; height:20px; color:#ff8c00; filter:drop-shadow(0 0 5px rgba(255,140,0,0.4));">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
      `;
    }
    
    // Refresh dropdown content if it exists
    if (window.injectAccountDropdown) window.injectAccountDropdown();
  }
  document.addEventListener('DOMContentLoaded', syncAuthState);
  window.syncAuthState = syncAuthState;
})();

// --- Modal & Dropdown Helpers ---
(function(){
  window.closeAllHeaderDropdowns = () => document.querySelectorAll('.messages-dropdown').forEach(d => d.classList.remove('active'));
  document.addEventListener('click', (e) => { 
    if (!e.target.closest('#accountSelector') && !e.target.closest('#messagesSelector')) {
        window.closeAllHeaderDropdowns(); 
    }
  });
  window.handleAccountNavigation = (e) => { 
    if (e) e.stopPropagation(); 
    const dd = document.getElementById('accountDropdown');
    if (!dd) return;
    const isActive = dd.classList.contains('active');
    window.closeAllHeaderDropdowns();
    if (!isActive) dd.classList.add('active');
  };
})();

// --- Global Modal Logic ---
(function(){
  window.closeModal = function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    
    if (id === 'detailPanel' && typeof window.closeDetail === 'function') {
        window.closeDetail();
        return;
    }
    if (id === 'priceModal' && typeof window.closePriceModal === 'function') {
        window.closePriceModal();
        return;
    }

    el.classList.remove('active');
    const backdropId = id + 'Backdrop';
    const backdrop = document.getElementById(backdropId);
    if (backdrop) backdrop.classList.remove('active');
    
    if (id === 'detailPanel') {
        const db = document.getElementById('detailBackdrop');
        if (db) db.classList.remove('active');
    }
    if (id === 'priceModal') {
        const pb = document.getElementById('priceModalBackdrop');
        if (pb) pb.classList.remove('active');
    }
    
    setTimeout(() => {
        if (!document.querySelector('.modal-overlay.active')) {
            document.body.style.overflow = '';
        }
    }, 100);
  };

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      const modalId = e.target.id;
      if (modalId) {
          window.closeModal(modalId);
      } else {
          const activeOverlay = document.querySelector('.modal-overlay.active');
          if (activeOverlay) window.closeModal(activeOverlay.id);
      }
    }
  });
})();
