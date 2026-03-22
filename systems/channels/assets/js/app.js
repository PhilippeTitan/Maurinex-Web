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

  function updateLeadDots(el){
    if (!el) return;
    if (window.wrapWordsIfNeeded) window.wrapWordsIfNeeded(el);
    const existingDots = Array.from(el.querySelectorAll('.lead-dot'));
    existingDots.forEach(dot => dot.remove());
    const words = Array.from(el.querySelectorAll('.word'));
    if (words.length < 2) return;
    words.forEach((word, idx) => {
      if (idx === words.length - 1) return;
      const dot = document.createElement('span');
      dot.className = 'lead-dot';
      word.insertAdjacentElement('afterend', dot);
    });
  }

  async function applyLang(lang, options = {}){
    console.log(`[app.js] applyLang: ${lang}`);

    const activeLang = document.documentElement.lang || getSavedLang() || 'fr';
    if (!options || options.force !== true) {
      if (activeLang === lang) return;
    }

    const translations = window.MaurinexTranslations.translations[lang];
    document.querySelectorAll('[data-i18n]').forEach(el=>{
        const key = el.getAttribute('data-i18n');
        if (!(translations && translations[key])) return;
        const translatedText = translations[key];
        if (key === 'contact.email' && el.tagName === 'A') el.href = `mailto:${translatedText}`;
        else if (key === 'contact.whatsapp' && el.tagName === 'A') el.href = `https://wa.me/${translatedText.replace(/\s+/g, '').replace(/^\+/, '')}`;
        else if (key === 'main.lead' || key === 'about.lead') {
            el.textContent = translatedText;
            if (key === 'main.lead') updateLeadDots(el);
        }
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
    if (options && options.reloadPage === true) {
      location.reload();
      return;
    }

    const utilityMenu = document.getElementById('desktopUtilityMenu');
    const utilityToggle = document.getElementById('desktopMenuToggle');
    const shouldKeepUtilityOpen = !!(utilityMenu && (utilityMenu.classList.contains('is-open') || (utilityMenu.matches && utilityMenu.matches(':hover'))));

    try{ window.applyPageSpecificTranslations(lang, translations); }catch(e){}
    if (window.populateNavigation) window.populateNavigation();

    if (utilityMenu && shouldKeepUtilityOpen) {
      utilityMenu.classList.add('is-open');
      if (utilityToggle) utilityToggle.setAttribute('aria-expanded', 'true');
      setTimeout(() => {
        utilityMenu.classList.add('is-open');
        if (utilityToggle) utilityToggle.setAttribute('aria-expanded', 'true');
      }, 0);
    }
    if (window.syncAuthState) window.syncAuthState();
    if (window.injectAccountDropdown) window.injectAccountDropdown();
    try{ window.dispatchEvent(new Event('redrawNavCanvas')); }catch(e){}
  }

  const TRANSLATIONS_CACHE_KEY = 'maurinex_translations_cache';
  const TRANSLATIONS_URL = '/core-assets/translations/all.json';

  async function loadTranslations() {
    if (window.MaurinexTranslations) return window.MaurinexTranslations;
    if (window.__maurinexTranslationsPromise) return window.__maurinexTranslationsPromise;

    window.__maurinexTranslationsPromise = (async () => {
      let cached = null;
      try {
        cached = localStorage.getItem(TRANSLATIONS_CACHE_KEY);
      } catch (e) {}

      if (cached) {
        try {
          window.MaurinexTranslations = JSON.parse(cached);
          fetch(TRANSLATIONS_URL, { cache: 'no-cache' })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
              if (!data) return;
              window.MaurinexTranslations = data;
              try {
                localStorage.setItem(TRANSLATIONS_CACHE_KEY, JSON.stringify(data));
              } catch (e) {}
            })
            .catch(() => {});
          return window.MaurinexTranslations;
        } catch (e) {}
      }

      const res = await fetch(TRANSLATIONS_URL, { cache: 'default' });
      if (!res.ok) throw new Error(`Translations fetch failed: ${res.status}`);
      const data = await res.json();

      window.MaurinexTranslations = data;
      try {
        localStorage.setItem(TRANSLATIONS_CACHE_KEY, JSON.stringify(data));
      } catch (e) {}
      return data;
    })();

    return window.__maurinexTranslationsPromise;
  }

  // Warm the translations fetch as early as possible.
  loadTranslations();

  document.addEventListener('DOMContentLoaded', ()=>{
    const initialLang = getSavedLang() || document.documentElement.lang || 'fr';
    loadTranslations().then(() => applyLang(initialLang, { force: true })).catch((e) => {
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
                    <button class="inbox-close-btn" onclick="window.closeMobileInbox()">?</button>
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
                    <button class="chat-back-btn" onclick="window.closeMobileChat()">?</button>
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
                        <div class="item-avatar">??</div>
                        <div class="item-info"><div class="item-title">My Studio Profile</div><div class="item-meta">Settings & Identity</div></div>
                    </div>
                    
                    <div class="dropdown-divider" style="height:1px; background:rgba(255,255,255,0.05); margin:0.5rem 0;"></div>
                    
                    <div class="dropdown-item" onclick="window.location.href='/social-assistance/Streamer/'">
                        <div class="item-avatar">??</div>
                        <div class="item-info"><div class="item-title">Streamer Portal</div><div class="item-meta">Open now</div></div>
                    </div>
                    <div class="dropdown-item" onclick="window.location.href='/social-assistance/Hoster/'">
                        <div class="item-avatar">??</div>
                        <div class="item-info"><div class="item-title">Hoster Portal</div><div class="item-meta">Open now</div></div>
                    </div>
            `;
        } else {
            content = `
                <div class="dropdown-header"><h4>Welcome</h4></div>
                <div class="dropdown-list">
                    <div class="dropdown-item" onclick="window.location.href='/login/'">
                        <div class="item-avatar">??</div>
                        <div class="item-info"><div class="item-title" data-i18n="auth.login_btn">Login</div><div class="item-meta">Access your dashboard</div></div>
                    </div>
                    <div class="dropdown-item" onclick="window.location.href='/login/'">
                        <div class="item-avatar">?</div>
                        <div class="item-info"><div class="item-title" data-i18n="auth.signup_btn">Sign Up</div><div class="item-meta">Create a new account</div></div>
                    </div>
            `;
        }

        const currentLang = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
        const langOrder = ['fr', 'en', 'es'];
        const langLabels = { fr: 'FR', en: 'EN', es: 'ES' };
        const langButtons = langOrder
            .filter(l => l !== currentLang)
            .map(l => `<button class="lang-pill" type="button" data-lang="${l}">${langLabels[l]}</button>`)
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

    
    function bindLangPillDelegation() {
        if (window.__maurinexLangPillBound) return;
        window.__maurinexLangPillBound = true;
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.lang-pill');
            if (!btn) return;
            const lang = btn.getAttribute('data-lang');
            if (!lang) return;
            e.preventDefault();
            e.stopPropagation();
            if (window.applyLang) window.applyLang(lang);
        });
    }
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
        bindLangPillDelegation();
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
  const palette = ['#ffe26a', '#ef4444', '#ffd84d', '#ffcf33', '#ef4444', '#ffc61e', '#ffd84d', '#ff9f1a'];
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
        span.style.textShadow = `rgba(0,0,0,0.42) 0 8px 22px, ${color} 0 0 14px`;
        if (color === '#ef4444' || color === '#ff9f1a' || color === '#ffb400') span.classList.add('tone-amber');
        else span.classList.add('tone-gold');
        logo.appendChild(span);
      });
    });
  }
  document.addEventListener('DOMContentLoaded', ()=> applyLogoChars(document));
  window.applyLogoChars = applyLogoChars;
})();

// --- Activity Feed (Enhanced Messaging Dropdown) [Lazy Loaded] ---
(function(){
  let inboxLoadPromise = null;
  function loadInboxActivityScript(){
    if (window.__maurinexInboxActivityLoaded) return Promise.resolve();
    if (inboxLoadPromise) return inboxLoadPromise;
    inboxLoadPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = '/core-assets/js/inbox-activity.js?v=20260224a';
      s.defer = true;
      s.onload = () => {
        window.__maurinexInboxActivityLoaded = true;
        resolve();
      };
      s.onerror = () => reject(new Error('Failed to load inbox activity module'));
      document.head.appendChild(s);
    });
    return inboxLoadPromise;
  }

  window.__loadInboxActivityModule = loadInboxActivityScript;

  const toggleMessagesDropdownLoader = async function(e){
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    await loadInboxActivityScript();
    if (typeof window.toggleMessagesDropdown === 'function' && window.toggleMessagesDropdown !== toggleMessagesDropdownLoader) {
      return window.toggleMessagesDropdown(e);
    }
  };
  window.toggleMessagesDropdown = toggleMessagesDropdownLoader;

  const openMobileInboxLoader = async function(){
    await loadInboxActivityScript();
    if (typeof window.openMobileInbox === 'function' && window.openMobileInbox !== openMobileInboxLoader) {
      return window.openMobileInbox();
    }
  };
  window.openMobileInbox = openMobileInboxLoader;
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
      brandContainer.innerHTML = `<img src="/core-assets/img/brand/logo.webp" class="logo-img" alt="Maurinex Logo" onclick="window.location.href='/'">`;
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
      else accountToggle.innerHTML = `<div class="account-avatar">??</div>`;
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




























