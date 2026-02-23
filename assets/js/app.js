// --- Common Utility Functions ---
(function(){
  window.showPortalLocked = function(role) {
    const labelMap = {
      hoster: 'Hoster',
      streamer: 'Streamer',
      manager: 'Core',
      core: 'Core'
    };
    const label = labelMap[String(role || '').toLowerCase()] || 'This section';
    const msg = `${label} is temporarily disabled while we finalize it.`;
    if (window.showNeuralDialog) {
      window.showNeuralDialog('Coming Soon', msg, 'alert');
      return;
    }
    if (window.showNeuralToast) {
      window.showNeuralToast('Coming Soon', msg, 'info');
      return;
    }
    alert(msg);
  };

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
    const isInitialLoadAfterLangChange = sessionStorage.getItem('reloadingForLangChange');
    if (isInitialLoadAfterLangChange) sessionStorage.removeItem('reloadingForLangChange');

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
    
    if (!isInitialLoadAfterLangChange) {
      sessionStorage.setItem('reloadingForLangChange', 'true');
      location.reload();
      return;
    }

    try{ window.applyPageSpecificTranslations(lang, translations); }catch(e){}
    if (window.populateNavigation) window.populateNavigation();
    if (window.syncAuthState) window.syncAuthState(); 
    try{ window.dispatchEvent(new Event('redrawNavCanvas')); }catch(e){}
  }

  const TRANSLATIONS_CACHE_KEY = 'maurinex_translations_cache';
  const TRANSLATIONS_VALIDATOR_KEY = 'maurinex_translations_validator';
  const TRANSLATIONS_URL = '/assets/translations/all.json';

  async function getRemoteTranslationsValidator() {
    const headResponse = await fetch(TRANSLATIONS_URL, { method: 'HEAD', cache: 'no-store' });
    if (!headResponse.ok) throw new Error(`Translations HEAD failed: ${headResponse.status}`);
    return headResponse.headers.get('etag') || headResponse.headers.get('last-modified') || '';
  }

  async function loadTranslations() {
    if (window.MaurinexTranslations) return window.MaurinexTranslations;
    if (window.__maurinexTranslationsPromise) return window.__maurinexTranslationsPromise;

    window.__maurinexTranslationsPromise = (async () => {
      let cached = null;
      let cachedValidator = null;
      try {
        cached = localStorage.getItem(TRANSLATIONS_CACHE_KEY);
        cachedValidator = localStorage.getItem(TRANSLATIONS_VALIDATOR_KEY);
      } catch (e) {}

      let remoteValidator = '';
      try {
        remoteValidator = await getRemoteTranslationsValidator();
      } catch (e) {}

      if (cached && remoteValidator && cachedValidator === remoteValidator) {
        window.MaurinexTranslations = JSON.parse(cached);
        return window.MaurinexTranslations;
      }

      const res = await fetch(TRANSLATIONS_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Translations fetch failed: ${res.status}`);
      const data = await res.json();

      window.MaurinexTranslations = data;
      try {
        const validatorFromGet = res.headers.get('etag') || res.headers.get('last-modified') || remoteValidator || '';
        localStorage.setItem(TRANSLATIONS_CACHE_KEY, JSON.stringify(data));
        localStorage.setItem(TRANSLATIONS_VALIDATOR_KEY, validatorFromGet);
      } catch (e) {}
      return data;
    })();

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
    if (window.disableGlobalLoader || document.body.classList.contains('page-checkout') || document.body.classList.contains('page-profile')) return;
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
        const existingHub = document.getElementById('mobileInboxHub');
        const existingChat = document.getElementById('mobileActiveChat');
        const hasRequiredStructure = !!(
            existingHub &&
            existingHub.querySelector('#mobileInboxList') &&
            existingHub.querySelector('#inboxTabInbox') &&
            existingHub.querySelector('#inboxTabContracts') &&
            existingChat &&
            existingChat.querySelector('#mobileMessageStream') &&
            existingChat.querySelector('#mobileChatInput') &&
            existingChat.querySelector('.chat-input-footer')
        );
        if (hasRequiredStructure) return;
        if (existingHub) existingHub.remove();
        if (existingChat) existingChat.remove();
        
        const inboxHtml = `
            <div id="mobileInboxHub" class="mobile-only-view">
                <div class="inbox-search-wrap">
                    <input type="text" placeholder="Search operators..." id="inboxSearch">
                    <button class="inbox-close-btn" onclick="window.closeMobileInbox()">✕</button>
                </div>
                <div class="inbox-tabs" role="tablist" aria-label="Inbox filters">
                    <button class="inbox-tab is-active" id="inboxTabInbox" type="button" role="tab" aria-selected="true" onclick="window.switchMobileInboxTab('inbox')">Inbox</button>
                    <button class="inbox-tab" id="inboxTabContracts" type="button" role="tab" aria-selected="false" onclick="window.switchMobileInboxTab('contracts')">Contracts</button>
                </div>
                <div class="inbox-list-container">
                    <h3 class="inbox-section-title" id="mobileInboxSectionTitle">Inbox</h3>
                    <div id="mobileInboxList" class="mobile-chat-list"></div>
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
                    
                    <div class="dropdown-item" onclick="window.showPortalLocked && window.showPortalLocked('streamer')">
                        <div class="item-avatar">🛒</div>
                        <div class="item-info"><div class="item-title">Streamer Portal</div><div class="item-meta">Coming soon</div></div>
                    </div>
                    <div class="dropdown-item" onclick="window.showPortalLocked && window.showPortalLocked('hoster')">
                        <div class="item-avatar">📡</div>
                        <div class="item-info"><div class="item-title">Hoster Portal</div><div class="item-meta">Coming soon</div></div>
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

    function lockMobilePageScroll() {
        if (window.innerWidth > 768) return;
        if (document.body.dataset.mobileInboxLocked === '1') return;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        document.body.dataset.mobileInboxLocked = '1';
        document.body.dataset.mobileInboxScrollY = String(scrollY);
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.style.width = '100%';
        document.body.style.overflow = 'hidden';
    }

    function unlockMobilePageScroll() {
        if (document.body.dataset.mobileInboxLocked !== '1') return;
        const saved = parseInt(document.body.dataset.mobileInboxScrollY || '0', 10) || 0;
        delete document.body.dataset.mobileInboxLocked;
        delete document.body.dataset.mobileInboxScrollY;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        window.scrollTo(0, saved);
    }

    window.lockMobilePageScroll = lockMobilePageScroll;
    window.unlockMobilePageScroll = unlockMobilePageScroll;

    window.closeMobileInbox = function() {
        document.body.classList.remove('mobile-inbox-active');
        const overlay = document.getElementById('mobileActiveChat');
        if (overlay) overlay.style.display = 'none';
        if (window.unlockMobilePageScroll) window.unlockMobilePageScroll();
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
      document.documentElement.classList.toggle('is-mobile', isMobile);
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

// --- Mobile Video Guardrail ---
(function(){
  function shouldDisableBackgroundVideo() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const isMobileViewport = window.matchMedia && window.matchMedia('(max-width: 1024px)').matches;
    return prefersReduced || saveData || isMobileViewport;
  }

  function disableBackgroundVideosOnMobile() {
    if (!shouldDisableBackgroundVideo()) return;
    const videos = document.querySelectorAll('video.background-video, #bgVideo');
    videos.forEach((video) => {
      try { video.pause(); } catch (e) {}
      video.removeAttribute('autoplay');
      video.removeAttribute('src');
      video.removeAttribute('data-src-main');
      video.querySelectorAll('source').forEach((s) => s.remove());
      try { video.load(); } catch (e) {}
      video.style.display = 'none';
    });
    document.querySelectorAll('.background-fallback').forEach((fallback) => {
      fallback.style.opacity = '1';
      fallback.style.display = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', disableBackgroundVideosOnMobile);
  else disableBackgroundVideosOnMobile();
  window.addEventListener('pageshow', disableBackgroundVideosOnMobile);
  window.addEventListener('resize', disableBackgroundVideosOnMobile, { passive: true });
  window.addEventListener('orientationchange', disableBackgroundVideosOnMobile, { passive: true });
  window.disableBackgroundVideosOnMobile = disableBackgroundVideosOnMobile;
})();

// --- Logo Animation ---
(function(){
  const palette = ['#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ffd700'];
  function applyLogoChars(root){
    const logos = (root||document).querySelectorAll('.site-header .logo, .avatar, .h1-brand, .desktop-brand-text');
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
        if (!clean) return 'No messages yet';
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
                    <button id="messagesToggle" onclick="toggleMessagesDropdown(event)" aria-label="View Inbox" aria-expanded="false">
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
            panel.setAttribute('aria-label', 'Desktop Inbox');
            panel.innerHTML = `
                <div class="desktop-inbox-header">
                    <h4>Inbox</h4>
                    <span id="desktopInboxBadge" class="desktop-inbox-badge">0</span>
                </div>
                <div class="desktop-inbox-tabs" role="tablist" aria-label="Desktop inbox filters">
                    <button class="desktop-inbox-tab is-active" id="desktopInboxTabInbox" type="button" role="tab" aria-selected="true" onclick="window.switchDesktopInboxTab('inbox')">Inbox</button>
                    <button class="desktop-inbox-tab" id="desktopInboxTabContracts" type="button" role="tab" aria-selected="false" onclick="window.switchDesktopInboxTab('contracts')">Contracts</button>
                </div>
                <div class="desktop-inbox-list" id="desktopInboxList">
                    <div class="desktop-inbox-empty">Syncing telemetry...</div>
                </div>
                <div class="desktop-inbox-chat" id="desktopInboxChat" style="display:none;">
                    <div class="desktop-inbox-chat-header">
                        <button class="desktop-inbox-chat-back" type="button" onclick="window.closeDesktopActiveChat()" aria-label="Back to inbox">←</button>
                        <div class="desktop-inbox-chat-title" id="desktopInboxChatTitle">Thread</div>
                    </div>
                    <div class="desktop-inbox-chat-stream" id="desktopInboxChatStream">
                        <div class="desktop-inbox-empty">Select a conversation</div>
                    </div>
                    <div class="desktop-inbox-chat-compose">
                        <input id="desktopInboxChatInput" type="text" placeholder="Type a message..." aria-label="Type a message">
                        <button type="button" onclick="window.sendDesktopActiveMessage()">Send</button>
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
                    <button class="desktop-inbox-chat-back" type="button" onclick="window.closeDesktopActiveChat()" aria-label="Back to inbox">←</button>
                    <div class="desktop-inbox-chat-title" id="desktopInboxChatTitle">Thread</div>
                </div>
                <div class="desktop-inbox-chat-stream" id="desktopInboxChatStream">
                    <div class="desktop-inbox-empty">Select a conversation</div>
                </div>
                <div class="desktop-inbox-chat-compose">
                    <input id="desktopInboxChatInput" type="text" placeholder="Type a message..." aria-label="Type a message">
                    <button type="button" onclick="window.sendDesktopActiveMessage()">Send</button>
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
        if (title) title.textContent = mobileInboxTab === 'contracts' ? 'Contracts' : 'Inbox';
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
                ? '<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">No contract threads</div>'
                : '<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">No inbox activity</div>';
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
        if (desktopInboxMissions && desktopInboxMissions.length) {
            setDesktopInboxTabUI();
            renderDesktopInboxList();
        }
        await refreshDesktopInboxFeed(true);
    };

    window.openMobileInbox = async function() {
        if (!document.getElementById('mobileInboxHub')) window.injectGlobalInbox();
        
        document.body.classList.add('mobile-inbox-active');
        if (window.lockMobilePageScroll) window.lockMobilePageScroll();
        const list = document.getElementById('mobileInboxList');
        
        if (!list) return;

        list.innerHTML = '<div style="padding:2rem; text-align:center; color:#555; font-size:0.8rem;">No inbox activity</div>';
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
            list.innerHTML = '<div style="padding:2rem; text-align:center; color:#888; font-size:0.8rem;">Session unavailable. Reconnect.</div>';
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
                list.innerHTML = '<div style="padding:2rem; text-align:center; color:#888; font-size:0.8rem;">Unable to load inbox</div>';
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
                window.showNeuralToast('Message Error', err.message || 'Unable to send message.', 'error');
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
        container.innerHTML = `${intro}${items || '<div class="desktop-inbox-empty">No messages yet</div>'}`;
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
            list.innerHTML = '<div class="desktop-inbox-empty">Login to view inbox</div>';
            return;
        }

        if (!filtered.length) {
            list.innerHTML = desktopInboxTab === 'contracts'
                ? '<div class="desktop-inbox-empty">No contract threads</div>'
                : '<div class="desktop-inbox-empty">No inbox activity</div>';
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
            stream.innerHTML = '<div class="desktop-inbox-empty">No messages yet</div>';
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
        if (title) title.textContent = peerName || 'Thread';
        const stream = document.getElementById('desktopInboxChatStream');
        if (stream) stream.innerHTML = '<div class="desktop-inbox-empty">Loading thread...</div>';
        try {
            const res = await fetch(`/.netlify/functions/get-mission-messages?missionId=${missionId}`, {
                headers: { 'Authorization': `Bearer ${auth.token}` }
            });
            const data = await res.json();
            if (data && data.success) renderDesktopActiveMessages(data.messages);
            else renderDesktopActiveMessages([]);
        } catch (err) {
            console.error(err);
            if (stream) stream.innerHTML = '<div class="desktop-inbox-empty">Unable to load thread</div>';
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
                window.showNeuralToast('Message Error', err.message || 'Unable to send message.', 'error');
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
            list.innerHTML = '<div class="desktop-inbox-empty">Syncing telemetry...</div>';
        }
        const { auth, missions, error } = await fetchActivityFeedData();
        desktopInboxAuth = auth;
        desktopInboxMissions = Array.isArray(missions) ? missions : [];
        setDesktopInboxTabUI();
        renderDesktopInboxList();
        if (error && desktopInboxAuth) {
            list.innerHTML = '<div class="desktop-inbox-empty">Unable to load inbox</div>';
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

    document.addEventListener('DOMContentLoaded', () => {
        ensureDesktopInboxUI();
        if (!document.body.classList.contains('page-login') && document.getElementById('desktopInboxPanel')) {
            desktopInboxTab = 'inbox';
            setDesktopInboxTabUI();
            hydrateDesktopInboxFromCache();
            refreshDesktopInboxFeed(true);
            armDesktopInboxRefresh();
        }
    });

    window.addEventListener('focus', () => {
        if (document.body.classList.contains('page-profile')) return;
        if (!document.body.classList.contains('page-login') && document.getElementById('desktopInboxPanel')) refreshDesktopInboxFeed(true);
    });
})();

// --- Auth Sync ---
(function(){
  const PROFILE_GUARD_INTERVAL_MS = 60000;
  let profileGuardInFlight = false;
  let lastProfileGuardAt = 0;

  function readAuthSafe() {
    try {
      return JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    } catch (_) {
      return { isLoggedIn: false };
    }
  }

  function forceLogoutFromMissingProfile() {
    try { localStorage.removeItem('maurinex_auth'); } catch (_) {}
    if (!window.location.pathname.includes('/login/')) {
      window.location.href = '/login/';
    }
  }

  async function verifyProfilePresence(force = false) {
    const auth = readAuthSafe();
    if (!auth || !auth.isLoggedIn || !auth.token) return;
    if (profileGuardInFlight) return;
    const now = Date.now();
    if (!force && (now - lastProfileGuardAt) < PROFILE_GUARD_INTERVAL_MS) return;
    lastProfileGuardAt = now;
    profileGuardInFlight = true;
    try {
      const res = await fetch('/.netlify/functions/get-profile', {
        headers: { 'Authorization': `Bearer ${auth.token}` },
        cache: 'no-store'
      });
      if (res.status === 401 || res.status === 404) {
        forceLogoutFromMissingProfile();
        return;
      }
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (data && data.success === false) {
        const msg = String(data.message || '').toLowerCase();
        if (msg.includes('not found') || msg.includes('invalid') || msg.includes('expired') || msg.includes('unauthorized')) {
          forceLogoutFromMissingProfile();
        }
      }
    } catch (_) {
      // Ignore transient network errors; next guard tick will retry.
    } finally {
      profileGuardInFlight = false;
    }
  }

  function syncAuthState(){
    const auth = readAuthSafe();
    const accountToggle = document.getElementById('accountToggle');
    const isMobileUI = document.body.classList.contains('is-mobile') || window.matchMedia('(max-width: 1024px)').matches;
    
    // Restore Home Brand
    const brandContainer = document.querySelector('.site-header .brand');
    if (brandContainer) {
      brandContainer.innerHTML = `<img src="/assets/img/Maurinex_Logo_optimized.png" class="logo-img" alt="Maurinex Logo" onclick="window.location.href='/'">`;
    }

    if (!accountToggle) return;

    if (isMobileUI) {
      accountToggle.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
      `;
      if (window.injectAccountDropdown) window.injectAccountDropdown();
      return;
    }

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
  document.addEventListener('DOMContentLoaded', () => {
    syncAuthState();
    verifyProfilePresence(true);
    window.setInterval(() => {
      if (!document.hidden) verifyProfilePresence(false);
    }, PROFILE_GUARD_INTERVAL_MS);
  });
  window.addEventListener('focus', () => verifyProfilePresence(true));
  window.addEventListener('pageshow', () => verifyProfilePresence(true));
  window.addEventListener('storage', (evt) => {
    if (evt && evt.key === 'maurinex_auth') verifyProfilePresence(true);
  });
  window.syncAuthState = syncAuthState;
  window.verifyProfilePresence = verifyProfilePresence;
})();

// --- Modal & Dropdown Helpers ---
(function(){
  window.closeAllHeaderDropdowns = () => {
    document.querySelectorAll('.messages-dropdown').forEach(d => d.classList.remove('active'));
    const panel = document.getElementById('desktopInboxPanel');
    const toggle = document.getElementById('messagesToggle');
    if (panel) panel.classList.remove('active');
    if (window.closeDesktopActiveChat) window.closeDesktopActiveChat();
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  };
  document.addEventListener('click', (e) => { 
    if (!e.target.closest('#accountSelector') && !e.target.closest('#messagesSelector') && !e.target.closest('#desktopInboxPanel')) {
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

