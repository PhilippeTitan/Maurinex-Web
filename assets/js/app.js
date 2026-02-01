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
    // Respect explicit mobile class, reduced-motion preference, and hidden elements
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

  // persistence helpers: localStorage + cookie
  function setSavedLang(lang){ try{ localStorage.setItem('siteLang', lang); }catch(e){} try{ document.cookie = 'siteLang=' + lang + '; path=/; max-age=31536000'; }catch(e){} }
  function getSavedLang(){ try{ const ls = localStorage.getItem('siteLang'); if (ls) return ls; }catch(e){} const m = document.cookie.match(/(?:^|; )siteLang=([^;]+)/); return m ? m[1] : null; }

  // Default no-op for page-specific translations. Pages can override this.
  window.applyPageSpecificTranslations = (lang, translations) => {};

        async function applyLang(lang){
          console.log(`[app.js] applyLang started for ${lang}`);
  
          const isMobileView = window.matchMedia && window.matchMedia('(max-width: 600px)').matches || document.body.classList.contains('is-mobile');
          const isInitialLoadAfterLangChange = sessionStorage.getItem('reloadingForLangChange');
  
          // If this is a reload due to a previous language change on mobile, clear the flag and proceed with applying translations
          if (isMobileView && isInitialLoadAfterLangChange) {
            sessionStorage.removeItem('reloadingForLangChange');
            console.log("[app.js] Reloaded after language change on mobile. Flag cleared.");
          }
  
          const translations = window.MaurinexTranslations.translations[lang];
          document.querySelectorAll('[data-i18n]').forEach(el=>{
              const key = el.getAttribute('data-i18n');
              if (!(translations && translations[key])) return;
              
              const translatedText = translations[key];

              // Custom logic for contact links
              if (key === 'contact.email' && el.tagName === 'A') {
                  el.href = `mailto:${translatedText}`;
              } else if (key === 'contact.whatsapp' && el.tagName === 'A') {
                  const cleanNum = translatedText.replace(/\s+/g, '').replace(/^\+/, '');
                  el.href = `https://wa.me/${cleanNum}`;
              }

              // Special case: main.lead should always be updated even if visibility check is tricky on landing
              if (key === 'main.lead') {
                  el.textContent = translatedText;
                  return;
              }

              // Special case: nav.brand (Maurinex logo text)
              if (key === 'nav.brand') {
                  el.textContent = translatedText;
                  // Re-apply character styling logic
                  if (window.applyLogoChars) window.applyLogoChars(el.parentElement);
                  return;
              }

              // Special case: main.brand_html uses innerHTML to support color-coded spans
              if (key === 'main.brand_html') {
                  el.innerHTML = translatedText;
                  // CRITICAL: Re-apply color logic after translation
                  if (window.applyLogoChars) window.applyLogoChars(el.parentElement);
                  return;
              }

              try{ window.translateWithFlash(el, translatedText); }catch(e){ el.textContent = translatedText; }
            });

          document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
              const key = el.getAttribute('data-i18n-placeholder');
              if (translations && translations[key]) {
                  el.placeholder = translations[key];
              }
          });

          document.querySelectorAll('[data-i18n-aria-label]').forEach(el=>{
              const key = el.getAttribute('data-i18n-aria-label');
              if (translations && translations[key]) {
                  el.setAttribute('aria-label', translations[key]);
              }
          });

            setSavedLang(lang); // New language is saved here BEFORE potential reload
          const btn = document.getElementById('langToggle'); if (btn) { const s = btn.querySelector('span'); if (s) s.textContent = (lang==='fr' ? 'FR' : (lang === 'es' ? 'ES' : 'EN')); }
          
          // Now, if it's a mobile view and not an initial load after lang change, trigger reload
          if (isMobileView && !isInitialLoadAfterLangChange) {
            sessionStorage.setItem('reloadingForLangChange', 'true'); // Set flag before reloading
            console.log("[app.js] Mobile view detected on language change, triggering page reload for visual consistency.");
            location.reload(); // This will cause a full page reload AFTER the new lang is saved
            return; // Exit here as the page will reload
          }

          // Call the page-specific translation hook
          console.log(`[app.js] Calling applyPageSpecificTranslations for ${lang}`);
          try{ window.applyPageSpecificTranslations(lang, translations); }catch(e){ console.warn("Error in applyPageSpecificTranslations hook:", e); }
          console.log(`[app.js] Finished calling applyPageSpecificTranslations for ${lang}`);
  
          // Refresh Navigation to ensure translated text and filtered items
          if (window.populateNavigation) window.populateNavigation();
          if (window.syncAuthState) window.syncAuthState(); // UPDATE ICON HERE TOO

          try{ window.dispatchEvent(new Event('redrawNavCanvas')); }catch(e){}
        }

  document.addEventListener('DOMContentLoaded', ()=>{
    const btn = document.getElementById('langToggle');
    const dd = document.getElementById('langDropdown');
    const availableLangs = ['fr', 'en', 'es']; // Define available languages

    if (btn && dd){
      function closeDropdown(){
        try{ if (dd.contains(document.activeElement)) btn.focus(); }catch(e){}
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded','false');
        if ('inert' in HTMLElement.prototype) dd.inert = true;
        dd.setAttribute('aria-hidden','true');
      }

      function openDropdown(){
        dd.classList.add('open');
        btn.setAttribute('aria-expanded','true');
        if ('inert' in HTMLElement.prototype) dd.inert = false;
        dd.setAttribute('aria-hidden','false');
        const first = dd.querySelector('button[data-lang]');
        if (first) first.focus();
      }

      function renderLangDropdown(currentLang){
        dd.innerHTML = ''; // Clear existing buttons
        availableLangs.forEach(lang => {
          if (lang !== currentLang) {
            const button = document.createElement('button');
            button.setAttribute('data-lang', lang);
            const span = document.createElement('span');
            span.textContent = lang.toUpperCase();
            button.appendChild(span);
            dd.appendChild(button);
          }
        });
      }

      btn.addEventListener('click', ()=>{
        const isOpen = dd.classList.toggle('open');
        if (isOpen) openDropdown();
        else closeDropdown();
      });

      dd.addEventListener('click', (e)=>{
        const t = e.target.closest('button[data-lang]');
        if (!t) return;
        const newLang = t.getAttribute('data-lang');
        applyLang(newLang); // Call applyLang with the new language
        try{ t.blur(); }catch(e){}
        try{ btn.focus(); }catch(e){}
        if ('inert' in HTMLElement.prototype) dd.inert = true;
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded','false');
        dd.setAttribute('aria-hidden','true');
        renderLangDropdown(newLang); // Re-render dropdown after selection
      });

      dd.addEventListener('keydown', (e)=>{
        if (e.key === 'Escape' || e.key === 'Esc'){
          e.preventDefault();
          closeDropdown();
        }
      });

      document.addEventListener('click', (e)=>{
        if (!dd.classList.contains('open')) return;
        if (e.target === btn || dd.contains(e.target)) return;
        closeDropdown();
      });

      // Initial render of dropdown
      const initialLang = window.getSavedLang() || 'fr';
      if (window.MaurinexTranslations) { // Ensure translations are loaded before applying
        applyLang(initialLang); 
      } else {
        // Fallback or retry if translations not immediately available
        let retryCount = 0;
        const maxRetries = 10;
        const checkTranslations = setInterval(() => {
          if (window.MaurinexTranslations) {
            applyLang(initialLang);
            renderLangDropdown(initialLang);
            clearInterval(checkTranslations);
          } else if (retryCount > maxRetries) {
            console.error("Translations not loaded after multiple retries.");
            clearInterval(checkTranslations);
          }
          retryCount++;
        }, 100);
      }
      renderLangDropdown(initialLang); // Render dropdown based on initial language
    }
  });

  window.setSavedLang = setSavedLang;
  window.getSavedLang = getSavedLang;
  window.applyLang = applyLang;
})();

// --- Neural Toast System (Global Notifications) ---
(function(){
    let container = null;

    function initContainer() {
        if (container) return;
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    window.showNeuralToast = function(title, message, type = 'info') {
        initContainer();
        
        const toast = document.createElement('div');
        toast.className = `neural-toast ${type}`;
        
        const icons = {
            'success': '✓',
            'error': '✕',
            'info': 'ℹ'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || 'ℹ'}</div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">✕</button>
        `;

        container.appendChild(toast);

        // Animate in
        setTimeout(() => toast.classList.add('active'), 10);

        // Auto-remove
        const timer = setTimeout(() => removeToast(toast), 5000);

        toast.querySelector('.toast-close').onclick = () => {
            clearTimeout(timer);
            removeToast(toast);
        };
    };

    function removeToast(toast) {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 500);
    }
})();

// --- Site Brand Name & Logo Character Animation ---
(function(){
  window.siteBrandName = window.siteBrandName || 'Maurinex';
  document.addEventListener('DOMContentLoaded', function(){ 
    try { 
      const b = document.querySelector('.site-header .logo'); 
      if(b && !document.querySelector('.logo-img')) {
        b.textContent = window.siteBrandName;
        // Make logo clickable for home
        b.style.cursor = 'pointer';
        b.onclick = () => window.location.href = '/';
      }
    } catch(e){} 
  });

  const palette = ['#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ffd700'];
  function applyLogoChars(root){
    const logos = (root||document).querySelectorAll('.site-header .logo, .avatar, .h1-brand');
    logos.forEach(logo=>{
      if (logo.classList.contains('no-animate')) return;
      const txt = (logo.textContent||'').trim();
      if (!txt) return;
      // avoid double-wrapping
      if (logo.querySelector('.char')) return;
      if (logo.querySelector('img')) return; // Skip if it contains an image
      logo.innerHTML = '';
      Array.from(txt).forEach((ch,i)=>{
        const span = document.createElement('span');
        span.className = 'char char-' + i;
        span.textContent = ch;
        const color = palette[i % palette.length] || '#ffd700';
        span.style.color = color;
        span.style.textShadow = color + ' 0 0 12px, rgba(0,0,0,0.25) 0 6px 22px';
        logo.appendChild(span);
      });
    });
  }
  document.addEventListener('DOMContentLoaded', ()=> applyLogoChars(document));
  window.addEventListener('redrawLogoChars', ()=> applyLogoChars(document));
  window.applyLogoChars = applyLogoChars; // Expose globally
})();


// --- Page Entrance Animations ---
    (function(){
      function liveAnimateIn(){
        const logo = document.querySelector('.brand .logo');
        const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
        const hero = document.querySelector('h1');
        const mainText = Array.from(document.querySelectorAll('main > *'));
        
    // Remove pre-animate setup for logo to ensure visibility for LCP
    [hero].forEach(el => { if (el) el.classList.add('pre-animate'); });
    navLinks.forEach(l => l.classList.add('pre-animate'));
    mainText.forEach(n => n.classList.add('pre-animate'));

    // Trigger animations
    navLinks.forEach((l,i)=> setTimeout(()=> l.classList.add('animate-in'), 140 + i*70));
    setTimeout(()=>{ if (hero) hero.classList.add('animate-in'); }, 320);
    mainText.forEach((n,i)=> setTimeout(()=> n.classList.add('animate-in'), 420 + i*80));

        // Add class to body to trigger fade-in after other animations start
        setTimeout(() => {
          document.body.classList.add('page-loaded');
        }, 100); // A small delay to allow initial setup
      }
      document.addEventListener('DOMContentLoaded', liveAnimateIn);
      window.liveAnimateIn = liveAnimateIn; // Expose globally
    })();
// --- Navigation Logic ---
(function(){
  const navItems = [
    // Contact removed
  ];

  function getCurrentPath() {
    let path = window.location.pathname;
    if (path.endsWith('index.html')) path = path.replace('index.html', '');
    if (!path.endsWith('/')) path += '/';
    return path;
  }

  function populateNavigation() {
    const containers = document.querySelectorAll('.site-nav');
    const currentPath = getCurrentPath();
    
    // Safety check: if no nav items, don't wipe the container (preserves centered logo)
    if (navItems.length === 0) return;

    containers.forEach(container => {
      if (!container) return;
      container.innerHTML = ''; // Clear existing

      navItems.forEach(item => {
        // Skip current page
        if (item.href === currentPath) return;

        const link = document.createElement('a');
        link.setAttribute('href', item.href);
        link.setAttribute('data-i18n', item.key);
        link.textContent = (translations && translations[item.key]) || item.key;
        container.appendChild(link);
      });
    });

    // Re-sync auth icons after clearing containers
    if (window.syncAuthState) window.syncAuthState();
  }

  window.populateNavigation = populateNavigation; // Expose globally

  document.addEventListener('DOMContentLoaded', () => {
    populateNavigation();
  });

  // Add to mobile menu system
  document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const menuDropdown = document.getElementById('menuDropdown');
    if(!menuToggle || !menuDropdown) return;

    function openMenu(){
      menuDropdown.classList.add('open');
      menuDropdown.setAttribute('aria-hidden','false');
      if ('inert' in HTMLElement.prototype) menuDropdown.inert = false;
      menuToggle.setAttribute('aria-expanded','true');
      const first = menuDropdown.querySelector('a'); if(first) first.focus();
    }
    function closeMenu(){
      menuDropdown.classList.remove('open');
      menuDropdown.setAttribute('aria-hidden','true');
      if ('inert' in HTMLElement.prototype) menuDropdown.inert = true;
      menuToggle.setAttribute('aria-expanded','false');
      try{ menuToggle.focus(); }catch(e){}
    }

    menuToggle.addEventListener('click', ()=>{ if(menuDropdown.classList.contains('open')) closeMenu(); else openMenu(); });
    menuDropdown.addEventListener('click', (e)=>{
      const a = e.target.closest('a[href]');
      if(!a) return;
      const href = a.getAttribute('href');
      if(href) location.href = href;
    });
    document.addEventListener('click', (e)=>{ if(menuDropdown.classList.contains('open') && e.target !== menuToggle && !menuDropdown.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && menuDropdown.classList.contains('open')) closeMenu(); });
  });
})();

// --- Animation Control System ---
(function(){
  window.isAnimationEnabled = () => {
    return localStorage.getItem('maurinex_anim') !== 'off';
  };

  window.toggleAnimations = () => {
    const currentState = window.isAnimationEnabled();
    const newState = !currentState;
    localStorage.setItem('maurinex_anim', newState ? 'on' : 'off');
    
    // Immediate Effect: Liquid Canvas
    const c1 = document.getElementById('liquid-canvas');
    const c2 = document.getElementById('liquid-canvas-2');
    
    if (newState) {
        // Re-init or Show
        if (!c1) window.initLiquidBackground();
        else {
            c1.style.display = 'block';
            c2.style.display = 'block';
        }
    } else {
        // Hide
        if (c1) {
            c1.style.display = 'none';
            c2.style.display = 'none';
        }
    }
    
    return newState;
  };
})();

// --- Global Loading System ---
(function(){
  // Tracks the loading state of various components
  const loadingStates = {};
  const globalRequiredComponents = new Set();
  let pageReadyCallback = null;
  let pageReadyTimeout = null;
  const initialDelay = 500; // Minimum display time for the loader
  const maxWaitTime = 10000; // Maximum time to wait for pageReady to be called

  window.injectGlobalLoader = function() {
    if (document.getElementById('loadingOverlay')) return;
    const loader = document.createElement('div');
    loader.id = 'loadingOverlay';
    loader.className = 'loading-overlay';
    loader.innerHTML = `
      <div class="hex-grid-loader"></div>
      <div class="loader-scanline"></div>
      <div class="loader-particles" id="loaderParticles"></div>
      <div class="loader-container">
          <div class="loader-rings">
              <div class="energy-rays">
                  <div class="ray" style="animation-delay:0s"></div>
                  <div class="ray" style="animation-delay:-0.5s"></div>
                  <div class="ray" style="animation-delay:-1s"></div>
                  <div class="ray" style="animation-delay:-1.5s"></div>
                  <div class="ray" style="animation-delay:-2s"></div>
                  <div class="ray" style="animation-delay:-2.5s"></div>
                  <div class="ray" style="animation-delay:-3s"></div>
                  <div class="ray" style="animation-delay:-3.5s"></div>
              </div>
              <div class="loader-ring ring-1"></div>
              <div class="loader-ring ring-2"></div>
              <div class="loader-ring ring-3"></div>
              <div class="loader-ring ring-4"></div>
              <div class="loader-ring ring-5"></div>
              <div class="center-orb"></div>
          </div>
          <div class="reconfig-text" id="loaderStatusText">INITIALIZING NEURAL LINK...</div>
          <div class="loader-data-stream" id="loaderDataStream"></div>
      </div>
    `;
    document.body.prepend(loader);

    // Dynamic Data Stream Effect
    const stream = loader.querySelector('#loaderDataStream');
    if (stream) {
        setInterval(() => {
            const code = Math.random().toString(16).substring(2, 8).toUpperCase();
            const bit = document.createElement('div');
            bit.textContent = `0x${code} CONFIG_SYNC... OK`;
            stream.prepend(bit);
            if(stream.children.length > 5) stream.lastChild.remove();
        }, 150);
    }

    const statusText = loader.querySelector('#loaderStatusText');
    const statusMessages = ["RECONFIGURING HARDWARE...", "STABILIZING UPLINK...", "CALIBRATING MATRIX...", "SYNCING IDENTITY..."];
    let msgIdx = 0;
    setInterval(() => {
        if(statusText) statusText.textContent = statusMessages[msgIdx % statusMessages.length];
        msgIdx++;
    }, 1500);

    // Particle Generation
    const pContainer = loader.querySelector('#loaderParticles');
    if (pContainer) {
        for (let i = 0; i < 60; i++) {
            const p = document.createElement('div');
            p.className = 'loader-particle';
            const size = Math.random() * 3 + 1;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = (Math.random() * 80 + 10) + '%'; // Constrain to safe inner width
            p.style.setProperty('--drift', (Math.random() - 0.5) * 50 + 'px'); // Reduce drift to 25px max
            p.style.animationDelay = Math.random() * 5 + 's';
            p.style.animationDuration = (Math.random() * 3 + 2) + 's';
            pContainer.appendChild(p);
        }
    }

    // Set a timeout to force hide if pageReady is never called
    // This acts as the new safety timeout, but much longer
    pageReadyTimeout = setTimeout(() => {
        console.warn('Loader: Forcing hide due to maxWaitTime exceeding.');
        window.hideGlobalLoader();
    }, maxWaitTime);
  };

  window.markComponentLoaded = function(componentName) {
    loadingStates[componentName] = true;
    // console.log(`[Loader] Component loaded: ${componentName}`, loadingStates);
    // If a page ready callback is set, check if all components are loaded
    if (pageReadyCallback) {
      pageReadyCallback();
    }
  };

  window.markPageReady = function(requiredComponents = []) {
    // Clear the force hide timeout as pageReady is now managing it
    clearTimeout(pageReadyTimeout);

    // Add new requirements to the global set
    requiredComponents.forEach(comp => globalRequiredComponents.add(comp));

    const checkReadiness = () => {
      const allComponentsLoaded = Array.from(globalRequiredComponents).every(comp => loadingStates[comp]);
      if (allComponentsLoaded) {
        // console.log('[Loader] All required components reported loaded. Hiding loader.');
        setTimeout(() => {
          window.hideGlobalLoader();
        }, initialDelay); // Ensure minimum display time
      } else {
        // If not all components are loaded, re-check later
        // console.log('[Loader] Waiting for components:', Array.from(globalRequiredComponents).filter(comp => !loadingStates[comp]));
        pageReadyCallback = checkReadiness; // Store callback for when components load
      }
    };
    checkReadiness();
  };

  window.hideGlobalLoader = function() {
    const loader = document.getElementById('loadingOverlay');
    if (loader) {
        if (loader.classList.contains('fade-out')) return; // Already hiding
        loader.classList.add('fade-out');
        clearTimeout(pageReadyTimeout); // Clear any pending timeouts
        setTimeout(() => { if(loader.parentNode) loader.remove(); }, 600); 
    } else {
        // If called before injection, we wait and try once more
        setTimeout(() => {
            const retry = document.getElementById('loadingOverlay');
            if (retry) {
                retry.classList.add('fade-out');
                clearTimeout(pageReadyTimeout); // Clear any pending timeouts
                setTimeout(() => { if(retry.parentNode) retry.remove(); }, 600);
            }
        }, 100);
    }
  };

  window.toggleSettingsDropdown = () => {
    const dd = document.getElementById('settingsDropdown');
    const btn = document.getElementById('settingsToggle');
    const isOpen = dd.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
    
    // Set checkbox state on open
    if (isOpen) {
        const checkbox = document.getElementById('animToggle');
        if (checkbox) checkbox.checked = window.isAnimationEnabled();
    }
  };

  window.handleAnimToggle = (checkbox) => {
    const currentState = window.isAnimationEnabled();
    localStorage.setItem('maurinex_anim', !currentState ? 'on' : 'off');
    // Immediate reload
    location.reload();
  };

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    const dd = document.getElementById('settingsDropdown');
    const btn = document.getElementById('settingsToggle');
    if (dd && btn && !dd.contains(e.target) && !btn.contains(e.target)) {
        dd.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
    }
  });

  // Auto-inject on all pages
  document.addEventListener('DOMContentLoaded', () => {
    window.injectGlobalLoader();
    // No auto-hide here anymore, page scripts will call markPageReady

    // --- Neural Heartbeat (Polling) ---
    // Polls for new data every 10 seconds if in a Studio view
    setInterval(() => {
        if (document.body.classList.contains('page-hoster') && typeof window.loadMissions === 'function') {
            window.loadMissions(true); // silent update
        }
        if (document.body.classList.contains('page-streamer') && typeof window.loadMyMissions === 'function') {
            window.loadMyMissions(true); // silent update
        }
        if (document.body.classList.contains('page-manager') && typeof window.loadMissions === 'function') {
            window.loadMissions(true); // silent update
        }
    }, 10000);
  });
})();

// --- Device Class & Page Tracking Helper (Common) ---
(function(){
  function initGenerativeArt() {
    if (document.getElementById('generative-canvas')) return;
    console.log('--- GENERATIVE ART SYSTEM INITIALIZING ---');
    
    const canvas = document.createElement('canvas');
    canvas.id = 'generative-canvas';
    document.body.prepend(canvas);
    
    const App = {
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      particles: [],
      grid: [],
      stepCount: 0,
      maxPop: 400,
      lifespan: 800,
      gridSize: 10,
      
      setup() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
        this.xC = this.width / 2;
        this.yC = this.height / 2;
        
        // Define a safe grid range
        const range = 800; 
        this.grid = [];
        this.cols = Math.floor((range * 2) / this.gridSize);
        this.rows = this.cols;
        
        let i = 0;
        for (let ix = 0; ix < this.cols; ix++) {
          for (let iy = 0; iy < this.rows; iy++) {
            const xx = -range + ix * this.gridSize;
            const yy = -range + iy * this.gridSize;
            const r = Math.sqrt(xx*xx + yy*yy);
            const r0 = 150;
            let field = (r < r0) ? (255 / r0 * r) : (255 - Math.min(255, (r - r0)/2));
            
            this.grid.push({
              x: xx, y: yy, 
              busyAge: 0, 
              field: field,
              ix: ix, iy: iy
            });
          }
        }
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.width, this.height);
        console.log(`Grid initialized with ${this.grid.length} nodes.`);
      },

      birth() {
        const idx = Math.floor(Math.random() * this.grid.length);
        const spot = this.grid[idx];
        this.particles.push({
          x: spot.x, y: spot.y, xLast: spot.x, yLast: spot.y,
          xSpeed: 0, ySpeed: 0, age: 0, ageSinceStuck: 0,
          gridIdx: idx,
          hue: 40 + Math.random() * 10,
          lum: 50 + Math.random() * 20
        });
      },

      move() {
        for(let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.xLast = p.x; p.yLast = p.y;
          
          const spot = this.grid[p.gridIdx];
          
          if (Math.random() < 0.5) {
            // Find neighbors safely
            const nIdx = [p.gridIdx - 1, p.gridIdx + 1, p.gridIdx - this.rows, p.gridIdx + this.rows];
            const chaos = 25;
            let best = spot;
            let bestVal = spot.field + Math.random() * chaos;

            nIdx.forEach(ni => {
                if (this.grid[ni]) {
                    const val = this.grid[ni].field + Math.random() * chaos;
                    if (val > bestVal && (this.grid[ni].busyAge === 0 || this.grid[ni].busyAge > 10)) {
                        best = this.grid[ni];
                        bestVal = val;
                    }
                }
            });

            if (best !== spot) {
                p.gridIdx = this.grid.indexOf(best);
                p.ageSinceStuck = 0;
                best.busyAge = 1;
            } else {
                p.ageSinceStuck++;
            }
          }

          const dx = p.x - spot.x, dy = p.y - spot.y;
          p.xSpeed = (p.xSpeed - 8 * dx) * 0.35;
          p.ySpeed = (p.ySpeed - 8 * dy) * 0.35;
          p.x += 0.15 * p.xSpeed; p.y += 0.15 * p.ySpeed;
          p.age++;

          if (p.age > this.lifespan || p.ageSinceStuck > 20) {
            this.particles.splice(i, 1);
          }
        }
      },

      draw() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.lineWidth = 1.5;
        this.particles.forEach(p => {
          this.ctx.beginPath();
          this.ctx.strokeStyle = `hsla(${p.hue}, 90%, ${p.lum}%, 0.8)`;
          this.ctx.moveTo(this.xC + p.xLast, this.yC + p.yLast);
          this.ctx.lineTo(this.xC + p.x, this.yC + p.y);
          this.ctx.stroke();
        });
      },

      evolve() {
        this.stepCount++;
        this.grid.forEach(g => { if(g.busyAge > 0) g.busyAge++; });
        if (this.particles.length < this.maxPop) this.birth();
        this.move();
        this.draw();
      }
    };

    App.setup();
    // Big Bang: Start with many particles
    for(let b=0; b<100; b++) App.birth();

    window.addEventListener('resize', () => App.setup());
    const loop = () => { App.evolve(); requestAnimationFrame(loop); };
    loop();
  }

  async function initLiquidBackground() {
    if (document.getElementById('liquid-canvas')) return;
    if (!window.isAnimationEnabled()) return; // SKIP if user turned off animations
    
    // Create 2 Layer Canvases
    const c1 = document.createElement('canvas'); c1.id = 'liquid-canvas';
    const c2 = document.createElement('canvas'); c2.id = 'liquid-canvas-2';
    document.body.prepend(c2);
    document.body.prepend(c1);

    try {
        const module = await import('https://cdn.jsdelivr.net/npm/threejs-components@0.0.27/build/backgrounds/liquid1.min.js');
        const LiquidBackground = module.default;
        
        const setupLayer = (canvas) => {
            const app = LiquidBackground(canvas);
            app.loadImage('/assets/img/download (6).jpg');
            app.liquidPlane.material.metalness = 0.4; 
            app.liquidPlane.material.roughness = 0.2; 
            app.liquidPlane.material.transparent = true;
            app.liquidPlane.material.opacity = 0.5;
            app.liquidPlane.uniforms.displacementScale.value = 10;
            app.setRain(false);
        };

        setupLayer(c1);
        setupLayer(c2);
    } catch (err) {
        console.error('Failed to load Liquid Background:', err);
    }
  }

  function initStarfield() {
    if (document.getElementById('starfield')) return;
    
    const canvas = document.createElement('canvas');
    canvas.id = 'starfield';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    
    let w, h, fires = [];
    const count = 60; // Increased count for better visibility

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      if (w === 0 || h === 0) { // Retry if called too early
          setTimeout(resize, 100);
          return;
      }
    }

    class Firefly {
      constructor() {
        this.reset();
      }
      reset(fromBottom = false) {
        this.x = Math.random() * w;
        this.y = fromBottom ? h + 50 : Math.random() * h;
        this.size = Math.random() * 3 + 2; // Larger, more visible orbs
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = -0.4 - Math.random() * 0.8; // Faster rising speed
        this.opacity = 0.2 + Math.random() * 0.5;
        this.pulse = 0.005 + Math.random() * 0.015;
        this.color = Math.random() > 0.5 ? '#ffd700' : '#ffffff'; // Mix of Gold and White
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.y < -50 || this.x < -50 || this.x > w + 50) {
            this.reset(true);
        }

        this.opacity += this.pulse;
        if (this.opacity > 0.9 || this.opacity < 0.2) this.pulse *= -1;
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        
        // Draw main orb
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Enhanced Glow for top-layer visibility
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.stroke(); // Add a faint stroke to sharpen the glow
        
        ctx.restore();
      }
    }

    function setup() {
      resize();
      fires = [];
      for (let i = 0; i < count; i++) fires.push(new Firefly());
    }

    function animate() {
      if (w === 0) { // Wait for resize to catch valid dimensions
          requestAnimationFrame(animate);
          return;
      }
      ctx.clearRect(0, 0, w, h);
      fires.forEach(f => {
        f.update();
        f.draw();
      });
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => { resize(); setup(); });
    setup();
    animate();
  }

  function updateDeviceClass(){
    // Background animation - Only if enabled
    if (window.isAnimationEnabled()) {
        if (window.requestIdleCallback) {
            requestIdleCallback(() => {
                initLiquidBackground();
            }, { timeout: 2000 });
        } else {
            setTimeout(initLiquidBackground, 2000);
        }
    }
    const isMobile = window.matchMedia('(max-width: 600px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
    if (document.getElementById('starfield')) return;
    
    // 1. Inject the CSS Animation Layer
    const studioBg = document.createElement('div');
    studioBg.id = 'studioBg';
    document.body.prepend(studioBg);

    // 2. Inject the Particle Canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'starfield';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d', { alpha: false });
    
    let w, h;
    const gridSize = 36; // Chunky digital resolution
    const colorPalette = [
        '#000000', '#000000', '#000000',
        '#1a0900', '#331400', // Very dark orange transitions
        '#4d1a00', '#662200', // Burnt orange / Amber
        '#331400', '#1a0900',
        '#000000', '#000000', '#000000'
    ];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    let frame = 0;

    function animate() {
      const cellW = w / gridSize;
      const cellH = h / gridSize;
      
      const centerRow = gridSize / 2;
      const centerCol = gridSize / 2;

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          // Quadrant Directional Math
          const isTop = row < centerRow;
          const isLeft = col < centerCol;
          let offset;

          if (isTop && isLeft) offset = (centerRow - row) + (centerCol - col) + frame;
          else if (isTop && !isLeft) offset = (centerRow - row) + (col - centerCol) + frame;
          else if (!isTop && isLeft) offset = (row - centerRow) + (centerCol - col) + frame;
          else offset = (row - centerRow) + (col - centerCol) + frame;

          const colorIndex = Math.floor(Math.abs(offset)) % colorPalette.length;
          ctx.fillStyle = colorPalette[colorIndex];
          ctx.fillRect(col * cellW, row * cellH, cellW + 1, cellH + 1);
        }
      }
      
      frame += 0.5; // Speed control
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
  }

  function initStarfield() {
    if (document.getElementById('starfield')) return;
    
    // Inject Gradient Overlay
    if(!document.querySelector('.gradient-overlay')) {
        const overlay = document.createElement('div');
        overlay.className = 'gradient-overlay';
        document.body.prepend(overlay);
    }

    const canvas = document.createElement('canvas');
    canvas.id = 'starfield';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d', { alpha: false });
    
    let w, h;
    const gridSize = 100;
    const colorPalette = [
        '#000000', '#0d0d0d', '#1a1a1a', '#262626', '#333333', '#404040',
        '#1a0f00', '#2d1a00', '#402600', '#533300', '#664000', '#794d00',
        '#332200', '#4d3300', '#664400', '#805500', '#996600', '#b37700',
        '#4d3900', '#664d00', '#806000', '#997300', '#b38600', '#cc9900',
        '#664400', '#805500', '#996600', '#b37700', '#cc8800', '#d4af37'
    ];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    let frame = 0;
    const center = gridSize / 2;

    function animate() {
      const cellW = w / gridSize;
      const cellH = h / gridSize;

      for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
          const isTop = row < center;
          const isLeft = col < center;
          let offset;

          // Multi-Directional Math from Snippet
          if (isTop && isLeft) offset = (center - row) + (center - col) + frame;
          else if (isTop && !isLeft) offset = (center - row) + (col - center) + frame;
          else if (!isTop && isLeft) offset = (row - center) + (center - col) + frame;
          else offset = (row - center) + (col - center) + frame;

          const colorIndex = Math.floor(Math.abs(offset)) % colorPalette.length;
          ctx.fillStyle = colorPalette[colorIndex];
          ctx.fillRect(col * cellW, row * cellH, cellW + 1, cellH + 1);
        }
      }
      
      frame += 0.5; // Smooth speed
      requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
  }

  function updateDeviceClass(){
    const isStudioPage = window.location.pathname.includes('/profile/') || 
                         window.location.pathname.includes('/Hoster/') ||
                         window.location.pathname.includes('/Streamer/');
    
    const isMobile = window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);

    // Background animation - ONLY if not mobile and not a studio page
    if (!isStudioPage && !isMobile) {
        initLiquidBackground();
    }
    
    if (document.body) {
      document.body.classList.toggle('is-mobile', isMobile);
      
      // Auto-tag body with current page class for CSS sync
      let segments = window.location.pathname.split('/').filter(Boolean);
      let pageName = 'index';
      
      if (segments.length > 0) {
        pageName = segments[segments.length - 1];
        if (pageName.endsWith('.html')) pageName = pageName.replace('.html', '');
      }
      
      // Remove existing page-* classes to avoid conflicts
      const classesToRemove = [];
      document.body.classList.forEach(cls => { if(cls.startsWith('page-')) classesToRemove.push(cls); });
      classesToRemove.forEach(cls => document.body.classList.remove(cls));
      
      document.body.classList.add('page-' + pageName.toLowerCase());
      console.log("[app.js] Page identified:", pageName.toLowerCase(), "from path:", window.location.pathname);
    }
  }
  // Immediately check if DOMContentLoaded has already fired
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateDeviceClass);
  } else {
    updateDeviceClass();
  }
  window.addEventListener('resize', updateDeviceClass);
  window.updateDeviceClass = updateDeviceClass; // Expose globally
})();

// Ensure the current page's nav link is hidden (fallback if CSS doesn't apply)
(function(){
  function hideCurrentNavLink(){
    if (document.body.classList.contains('page-login')) return; // Skip for login page
    try{
      const nav = document.querySelector('.site-nav');
      if(!nav) return;
      
      let path = window.location.pathname;
      if (path.endsWith('index.html')) path = path.replace('index.html', '');
      if (!path.endsWith('/')) path += '/';

      nav.querySelectorAll('a[href]').forEach(a=>{
        let href = a.getAttribute('href');
        if (href.startsWith('.')) {
           // Resolve relative to current path for comparison if needed
           // But since we use root-relative now, it should be simple
        }
        if(href === path){
          a.style.display = 'none';
        } else {
          a.style.display = '';
        }
      });
    }catch(e){ console.warn('hideCurrentNavLink failed', e); }
  }

  document.addEventListener('DOMContentLoaded', hideCurrentNavLink);
  window.addEventListener('popstate', hideCurrentNavLink);
  // Re-run when device/page class logic updates
  window.addEventListener('resize', hideCurrentNavLink);
  window.hideCurrentNavLink = hideCurrentNavLink;
})();
// --- Global Auth State Handler ---
(function(){
  function syncAuthState(){
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    const accountToggle = document.getElementById('accountToggle');
    const langSelector = document.getElementById('langSelector');
    const messagesSelector = document.getElementById('messagesSelector');
    const supportSelector = document.getElementById('supportSelector');
    
    if (auth.isLoggedIn && accountToggle) {
      // 1. Display User PFP or Initial
      const user = auth.user || {};
      if (user.avatarUrl) {
        accountToggle.innerHTML = `<img src="${user.avatarUrl}" alt="Profile" class="account-avatar">`;
      } else if (user.username) {
        const initial = user.username.charAt(0).toUpperCase();
        accountToggle.innerHTML = `<div class="account-avatar user-initial-avatar">${initial}</div>`;
      }

      // 2. Disable/Replace standalone Lang Switcher with Golden Cart
      if (langSelector) {
          langSelector.className = 'services-selector'; // Reverted to standard size
          langSelector.id = 'servicesSelector';
          langSelector.innerHTML = `
            <button id="servicesToggle" aria-label="View Services">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
                <div class="cart-badge" style="display: none;">0</div>
            </button>
          `;
          // Trigger cart UI sync
          if (window.cart && window.dispatchEvent) window.dispatchEvent(new Event('cartUpdated'));
      }
    }
  }

  // Global handler to prevent navigation flicker
// --- Account & Role Navigation System ---
(function(){
  window.handleAccountNavigation = function(e) {
    if (e) e.stopPropagation();
    
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    if (!auth.isLoggedIn || !auth.token) {
        window.location.href = '/login/';
        return;
    }

    const dropdown = document.getElementById('accountDropdown');
    if (!dropdown) {
        // Create it if it doesn't exist (failsafe for all pages)
        injectAccountDropdown();
    }
    
    const dd = document.getElementById('accountDropdown');
    const isActive = dd.classList.contains('active');
    
    // Close other dropdowns
    closeAllHeaderDropdowns();
    
    if (!isActive) dd.classList.add('active');
  };

  function injectAccountDropdown() {
    const container = document.getElementById('accountSelector');
    if (!container) return;
    
    const currentLang = (document.documentElement.lang || 'fr').toUpperCase();
    const availableLangs = [
        { code: 'en', label: 'EN' },
        { code: 'fr', label: 'FR' },
        { code: 'es', label: 'ES' }
    ].filter(l => l.code !== currentLang.toLowerCase());

    const dd = document.createElement('div');
    dd.id = 'accountDropdown';
    dd.className = 'messages-dropdown account-dropdown'; // Reuse dropdown styling
    dd.innerHTML = `
        <div class="dropdown-header"><h4>Command Center</h4></div>
        <div class="dropdown-list">
            <div class="dropdown-item" style="display:flex; justify-content:space-between; align-items:center; cursor:default;">
                <div style="display:flex; align-items:center; gap:0.75rem; cursor:pointer; flex:1;" onclick="window.location.href='/profile/'">
                    <div class="item-avatar">👤</div>
                    <div class="item-info"><div class="item-title">My Studio Profile</div><div class="item-meta">Settings & Identity</div></div>
                </div>
                <button onclick="localStorage.removeItem('maurinex_auth'); window.location.href='/'; event.stopPropagation();" 
                        style="background:rgba(255,75,75,0.15); color:#ff4b4b; border:1px solid #ff4b4b; padding:0.35rem 0.7rem; border-radius:6px; font-size:0.6rem; font-weight:900; text-transform:uppercase; cursor:pointer; letter-spacing:0.5px; transition:0.2s; white-space:nowrap;">
                    Logout
                </button>
            </div>
            <div class="dropdown-divider" style="height:1px; background:var(--studio-border); margin:0.5rem 0;"></div>
            
            <!-- Language Switcher Section -->
            <div style="padding: 0.5rem 1rem; font-size: 0.65rem; color: #555; text-transform: uppercase; font-weight: 900; letter-spacing: 1px;">Switch Language</div>
            <div style="display: flex; gap: 0.5rem; padding: 0 1rem 0.5rem 1rem;">
                ${availableLangs.map(l => `
                    <button onclick="if(window.applyLang) window.applyLang('${l.code}'); event.stopPropagation();" 
                            style="flex: 1; background: rgba(255,215,0,0.05); border: 1px solid rgba(255,215,0,0.2); color: var(--studio-accent); padding: 0.4rem; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 0.75rem;">
                        ${l.label}
                    </button>
                `).join('')}
            </div>

            <div class="dropdown-divider" style="height:1px; background:var(--studio-border); margin:0.5rem 0;"></div>
            
            <div class="dropdown-item" onclick="window.location.href='/social-assistance/Streamer/'">
                <div class="item-avatar">🎬</div>
                <div class="item-info"><div class="item-title">Streamer Portal</div><div class="item-meta">Manage your missions</div></div>
            </div>
            <div class="dropdown-item" onclick="window.location.href='/social-assistance/Hoster/'">
                <div class="item-avatar">📡</div>
                <div class="item-info"><div class="item-title">Hoster Portal</div><div class="item-meta">Manage your nodes</div></div>
            </div>
            <div class="dropdown-item" onclick="window.location.href='/social-assistance/Manager/'">
                <div class="item-avatar">🛡️</div>
                <div class="item-info"><div class="item-title">Manager Hub</div><div class="item-meta">Operations Manual</div></div>
            </div>
        </div>
    `;
    container.appendChild(dd);
  }

  window.closeAllHeaderDropdowns = function() {
    document.querySelectorAll('.messages-dropdown').forEach(d => d.classList.remove('active'));
  };

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#accountSelector') && !e.target.closest('#messagesSelector')) {
        closeAllHeaderDropdowns();
    }
  });
})();

// --- Neural Uplink Certificate System ---
(function(){
    window.generateUplinkCertificate = function(mission) {
        if (!mission || mission.status !== 'APPROVED') {
            window.showNeuralToast("Access Denied", "Certificates are only available for APPROVED uplinks.", "error");
            return;
        }

        if (!document.getElementById('certificateModal')) {
            injectCertificateModal();
        }

        const modal = document.getElementById('certificateModal');
        modal.classList.add('active');
        renderCertificateData(mission);
    };

    function injectCertificateModal() {
        const modal = document.createElement('div');
        modal.id = 'certificateModal';
        modal.className = 'modal-overlay cert-overlay';
        modal.innerHTML = `
            <div class="modal-card certificate-document" id="certDoc">
                <div class="cert-watermark">MAURINEX</div>
                
                <header class="cert-header">
                    <img src="/assets/img/Maurinex_Logo_optimized.png" class="cert-logo">
                    <div class="cert-id-box">
                        <label>UPLINK ID</label>
                        <div id="certMissionId">--</div>
                    </div>
                </header>

                <h1 class="cert-title">Neural Uplink Authorization</h1>
                
                <div class="cert-grid">
                    <div class="cert-section">
                        <label>Infrastructure Node</label>
                        <div class="cert-value" id="certChannel">--</div>
                    </div>
                    <div class="cert-section">
                        <label>Mission Horizon</label>
                        <div class="cert-value" id="certHorizon">--</div>
                    </div>
                    <div class="cert-section">
                        <label>Primary Hoster</label>
                        <div class="cert-value" id="certHoster">--</div>
                    </div>
                    <div class="cert-section">
                        <label>Authorized Streamer</label>
                        <div class="cert-value" id="certStreamer">--</div>
                    </div>
                </div>

                <div class="cert-divider"></div>

                <div class="cert-windows">
                    <label>Allocated Time Windows</label>
                    <div id="certSlotsList" class="cert-slots-grid"></div>
                </div>

                <div class="cert-footer">
                    <div class="cert-legal">
                        <p>This document certifies a technical handshake between the identified parties. Maurinex Core serves as the technical escrow and bridge management team. This link is binding under the Neural Uplink Agreement.</p>
                    </div>
                    <div class="cert-signatures">
                        <div class="sig-box">
                            <div class="sig-line">✓ AUTHORIZED</div>
                            <label>Hoster Validation</label>
                        </div>
                        <div class="sig-box">
                            <div class="sig-line">✓ ENCRYPTED</div>
                            <label>Manager Protocol</label>
                        </div>
                    </div>
                </div>

                <div class="cert-actions no-print">
                    <button class="primary-gold-btn" onclick="window.print()">PRINT TO PDF</button>
                    <button class="action-btn-mini" onclick="document.getElementById('certificateModal').classList.remove('active')">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    function renderCertificateData(m) {
        document.getElementById('certMissionId').textContent = m.id.substring(0, 13).toUpperCase();
        document.getElementById('certChannel').textContent = m.channelName || 'Active Node';
        document.getElementById('certHorizon').textContent = m.duration || '1 Week';
        document.getElementById('certHoster').textContent = `@${m.hoster}`;
        document.getElementById('certStreamer').textContent = `@${m.streamer}`;

        const slotsList = document.getElementById('certSlotsList');
        slotsList.innerHTML = '';
        (m.slots || []).forEach(s => {
            const div = document.createElement('div');
            div.className = 'cert-slot-item';
            div.textContent = `${s.day} ${s.start} - ${s.end}`;
            slotsList.appendChild(div);
        });
    }
})();

// --- User Dossier System (Quick Intel) ---
(function(){
    window.showUserDossier = async function(username) {
        if (!username) return;
        
        // 1. Show Loading State or Inject Modal if missing
        if (!document.getElementById('userDossierModal')) {
            injectDossierModal();
        }
        
        const modal = document.getElementById('userDossierModal');
        modal.classList.add('active');
        document.getElementById('dossierContent').classList.add('loading');
        
        try {
            const res = await fetch(`/.netlify/functions/get-user-intel?username=${encodeURIComponent(username)}`);
            const data = await res.json();
            
            if (data.success) {
                renderDossier(data.intel);
            } else {
                window.showNeuralToast("Intel Failure", "Could not retrieve dossier for @" + username, "error");
                modal.classList.remove('active');
            }
        } catch (err) { console.error(err); }
    };

    function injectDossierModal() {
        const modal = document.createElement('div');
        modal.id = 'userDossierModal';
        modal.className = 'modal-overlay dossier-overlay';
        modal.innerHTML = `
            <div class="modal-card studio-card dossier-card" style="max-width: 380px; padding: 0; overflow: hidden; border-top: 4px solid var(--studio-accent);">
                <div class="dossier-header" style="height: 100px; background: linear-gradient(180deg, rgba(255,215,0,0.1) 0%, transparent 100%); position: relative;">
                    <button class="modal-close" onclick="this.closest('.modal-overlay').classList.remove('active')" style="top: 1rem; right: 1.2rem;">×</button>
                </div>
                <div id="dossierContent" style="padding: 0 2rem 2.5rem 2rem; margin-top: -40px; text-align: center;">
                    <div class="dossier-pfp-wrapper" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--studio-accent); background: #000; margin: 0 auto 1rem auto; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                        <img id="dossierAvatar" src="" style="width:100%; height:100%; object-fit:cover;">
                    </div>
                    <h2 id="dossierUsername" style="font-size: 1.4rem; font-weight: 900; margin-bottom: 0.25rem;">Username</h2>
                    <div id="dossierRole" style="font-size: 0.6rem; color: var(--studio-accent); text-transform: uppercase; font-weight: 900; letter-spacing: 2px; margin-bottom: 1.5rem;">Role</div>
                    
                    <div class="dossier-stats-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem; text-align: left;">
                        <div class="dossier-stat">
                            <label style="display:block; font-size:0.55rem; color:#555; font-weight:900; text-transform:uppercase;">Network Reach</label>
                            <span id="dossierReach" style="font-weight:800; color:#fff; font-size:1.1rem;">0</span>
                        </div>
                        <div class="dossier-stat">
                            <label style="display:block; font-size:0.55rem; color:#555; font-weight:900; text-transform:uppercase;">Stream Hours</label>
                            <span id="dossierHours" style="font-weight:800; color:#fff; font-size:1.1rem;">0</span>
                        </div>
                        <div class="dossier-stat">
                            <label style="display:block; font-size:0.55rem; color:#555; font-weight:900; text-transform:uppercase;">Total Bookings</label>
                            <span id="dossierBookings" style="font-weight:800; color:#fff; font-size:1.1rem;">0</span>
                        </div>
                        <div class="dossier-stat">
                            <label style="display:block; font-size:0.55rem; color:#555; font-weight:900; text-transform:uppercase;">Node Integrity</label>
                            <span style="font-weight:800; color:#2ecc71; font-size:1.1rem;">Elite</span>
                        </div>
                    </div>
                    
                    <button class="action-btn-mini gold" style="width:100%; padding: 0.8rem;" onclick="window.showNeuralToast('Link Dispatched', 'Connection request sent.', 'success')">ESTABLISH UPLINK</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    function renderDossier(intel) {
        document.getElementById('dossierContent').classList.remove('loading');
        document.getElementById('dossierAvatar').src = intel.avatarUrl || `https://ui-avatars.com/api/?name=${intel.username}&background=000&color=ffd700`;
        document.getElementById('dossierUsername').textContent = intel.username;
        document.getElementById('dossierRole').textContent = intel.role;
        document.getElementById('dossierReach').textContent = formatCount(intel.reach);
        document.getElementById('dossierHours').textContent = intel.hours;
        document.getElementById('dossierBookings').textContent = intel.bookings;
    }

    function formatCount(num) {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    }
})();

// --- Activity Feed (Enhanced Messaging Dropdown) ---
(function(){
    window.toggleMessagesDropdown = async function(e) {
        if (e) e.stopPropagation();
        
        // Detect Mobile
        if (window.innerWidth <= 768) {
            openMobileInbox();
            return;
        }

        const dd = document.getElementById('messagesDropdown');
        if (!dd) return;
        
        const isActive = dd.classList.contains('active');
        closeAllHeaderDropdowns();
        
        if (!isActive) {
            dd.classList.add('active');
            await refreshActivityFeed();
        }
    };

    window.openMobileInbox = async function() {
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
                // 1. Render Hexagon Stories (Approved/Recent only)
                grid.innerHTML = data.missions.slice(0, 8).map(m => `
                    <div class="story-hex-wrap" onclick="openMobileChat('${m.id}')">
                        <div class="story-hex">
                            <div style="font-weight:900; color:#fff;">${m.channelName.charAt(0)}</div>
                        </div>
                        <span class="story-name">${m.channelName.split(' ')[0]}</span>
                    </div>
                `).join('');

                // 2. Render Chat List
                list.innerHTML = data.missions.map(m => `
                    <div class="mobile-chat-row" onclick="openMobileChat('${m.id}')">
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

    function renderMobileMessages(messages) {
        const container = document.getElementById('mobileMessageStream');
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
                    
                    // Logic to jump to the right portal with a deep link
                    const isHoster = m.hoster === auth.user.username;
                    const portalUrl = isHoster ? '/social-assistance/Hoster/' : '/social-assistance/Streamer/';
                    item.onclick = () => window.location.href = `${portalUrl}?missionId=${m.id}`;

                    const statusColor = m.status === 'APPROVED' ? '#2ecc71' : (m.status === 'PENDING' ? '#ffd700' : '#888');

                    item.innerHTML = `
                        <div class="item-avatar" style="border-color:${statusColor}">${m.channelName.charAt(0)}</div>
                        <div class="item-info">
                            <div class="item-title">${m.title}</div>
                            <div class="item-meta">${m.status} • @${isHoster ? m.streamer : m.hoster}</div>
                        </div>
                    `;
                    list.appendChild(item);
                });
            }
        } catch (err) { console.error('Feed error:', err); }
    }
})();

  document.addEventListener('DOMContentLoaded', syncAuthState);
  window.syncAuthState = syncAuthState;
})();

// --- Global Modal Logic ---
(function(){
  window.closeModal = function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    
    // Page-specific teardown logic
    if (id === 'detailPanel' && typeof window.closeDetail === 'function') {
        window.closeDetail();
        return;
    }
    if (id === 'priceModal' && typeof window.closePriceModal === 'function') {
        window.closePriceModal();
        return;
    }

    el.classList.remove('active');
    // Also check for associated backdrops
    const backdropId = id + 'Backdrop';
    const backdrop = document.getElementById(backdropId);
    if (backdrop) backdrop.classList.remove('active');
    
    // Explicit services backdrop check
    if (id === 'detailPanel') {
        const db = document.getElementById('detailBackdrop');
        if (db) db.classList.remove('active');
    }
    if (id === 'priceModal') {
        const pb = document.getElementById('priceModalBackdrop');
        if (pb) pb.classList.remove('active');
    }
    
    // Unlock body scroll if no active modals remain
    setTimeout(() => {
        if (!document.querySelector('.modal-overlay.active')) {
            document.body.style.overflow = '';
        }
    }, 100);
  };

  document.addEventListener('click', (e) => {
    // If we click directly on an overlay, close it
    if (e.target.classList.contains('modal-overlay')) {
      const modalId = e.target.id;
      // In services.js, some overlays might NOT have IDs but their children do
      if (modalId) {
          window.closeModal(modalId);
      } else {
          // Fallback for ID-less overlays (like in services)
          const activeOverlay = document.querySelector('.modal-overlay.active');
          if (activeOverlay) window.closeModal(activeOverlay.id);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) window.closeModal(activeModal.id);
    }
  });
})();

// --- Global Neural Dialog System (Replaces alert/confirm) ---
(function(){
  window.injectNeuralDialog = function() {
    if (document.getElementById('neuralDialog')) return;
    const dialog = document.createElement('div');
    dialog.id = 'neuralDialog';
    dialog.className = 'modal-overlay neural-overlay';
    dialog.style.display = 'none';
    dialog.innerHTML = `
      <div class="modal-card studio-card neural-dialog-card">
          <div class="dialog-header">
              <span class="dialog-indicator">Neural Link System</span>
              <h2 id="dialogTitle">System Notice</h2>
          </div>
          <div class="dialog-body">
              <p id="dialogMessage">Awaiting telemetry...</p>
          </div>
          <div class="dialog-footer" id="dialogFooter">
              <button class="primary-gold-btn" id="dialogConfirm">ACKNOWLEDGE</button>
              <button class="sidebar-action-btn" id="dialogCancel" style="margin-top:0.5rem; display:none;">TERMINATE</button>
          </div>
      </div>
    `;
    document.body.appendChild(dialog);
  };

  /**
   * @param {string} title - The title of the dialog
   * @param {string} message - The main message text
   * @param {string} type - 'alert' or 'confirm'
   * @param {function} onConfirm - Callback for OK / YES
   */
  window.showNeuralDialog = function(title, message, type = 'alert', onConfirm = null) {
    window.injectNeuralDialog();
    const dialog = document.getElementById('neuralDialog');
    const titleEl = document.getElementById('dialogTitle');
    const msgEl = document.getElementById('dialogMessage');
    const confirmBtn = document.getElementById('dialogConfirm');
    const cancelBtn = document.getElementById('dialogCancel');

    titleEl.textContent = title;
    msgEl.textContent = message;
    
    dialog.style.display = 'flex';
    dialog.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Reset buttons
    confirmBtn.textContent = (type === 'confirm') ? 'AUTHORIZE' : 'ACKNOWLEDGE';
    cancelBtn.style.display = (type === 'confirm') ? 'block' : 'none';

    const handleAction = (success) => {
        dialog.classList.remove('active');
        setTimeout(() => {
            dialog.style.display = 'none';
        }, 300); // Wait for transition if any
        document.body.style.overflow = '';
        if (success && typeof onConfirm === 'function') onConfirm();
    };

    confirmBtn.onclick = () => handleAction(true);
    cancelBtn.onclick = () => handleAction(false);
  };

  document.addEventListener('DOMContentLoaded', window.injectNeuralDialog);
})();

// --- Admin Panel Easter Egg ---
(function() {
    document.addEventListener('DOMContentLoaded', () => {
        const brandLogo = document.querySelector('.brand');
        if (brandLogo) {
            let clickCount = 0;
            let clickTimer = null;

            brandLogo.addEventListener('click', () => {
                clickCount++;
                
                if (clickTimer) {
                    clearTimeout(clickTimer);
                }
                
                clickTimer = setTimeout(() => {
                    clickCount = 0;
                }, 2000); // Reset after 2 seconds of inactivity

                if (clickCount === 7) {
                    window.location.href = '/admin.html';
                }
            });
        }
    });
})();