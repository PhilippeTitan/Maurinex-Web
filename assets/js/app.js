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

  document.addEventListener('DOMContentLoaded', ()=>{
    const btn = document.getElementById('langToggle');
    const dd = document.getElementById('langDropdown');
    const availableLangs = ['fr', 'en', 'es'];

    if (btn && dd){
      const initialLang = getSavedLang() || 'fr';
      const checkTranslations = setInterval(() => {
        if (window.MaurinexTranslations) {
          applyLang(initialLang);
          clearInterval(checkTranslations);
        }
      }, 100);
    }
  });

  window.setSavedLang = setSavedLang;
  window.getSavedLang = getSavedLang;
  window.applyLang = applyLang;
})();

// --- Global Loading System ---
(function(){
  const loadingStates = {};
  const globalRequiredComponents = new Set();
  let pageReadyCallback = null;
  let pageReadyTimeout = null;
  const maxWaitTime = 8000; // Reduced from 10s

  window.injectGlobalLoader = function() {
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

// --- Site Visuals & Device Tracking ---
(function(){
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

  function updateDeviceClass(){
    const isMobile = window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
    if (document.body) {
      document.body.classList.toggle('is-mobile', isMobile);
      let segments = window.location.pathname.split('/').filter(Boolean);
      let pageName = (segments.length > 0) ? segments[segments.length - 1].replace('.html', '') : 'index';
      document.body.classList.add('page-' + pageName.toLowerCase());
    }
    if (!isMobile) initStarfield();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateDeviceClass);
  else updateDeviceClass();
  window.addEventListener('resize', updateDeviceClass);
  window.updateDeviceClass = updateDeviceClass;
})();

// --- Logo Animation ---
(function(){
  const palette = ['#ffd700', '#ff4b4b', '#ffd700', '#ffd700', '#ff4b4b', '#ffd700'];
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

// --- Auth Sync ---
(function(){
  function syncAuthState(){
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    const accountToggle = document.getElementById('accountToggle');
    const brandContainer = document.querySelector('.site-header .brand');
    if (brandContainer) brandContainer.innerHTML = `<div class="brand-hex" onclick="window.location.href='/'"></div>`;
    if (auth.isLoggedIn && accountToggle) {
      const user = auth.user || {};
      if (user.avatarUrl) accountToggle.innerHTML = `<img src="${user.avatarUrl}" alt="Profile" class="account-avatar">`;
      else if (user.username) accountToggle.innerHTML = `<div class="account-avatar user-initial-avatar">${user.username.charAt(0).toUpperCase()}</div>`;
    }
  }
  document.addEventListener('DOMContentLoaded', syncAuthState);
  window.syncAuthState = syncAuthState;
})();

// --- Modal & Dropdown Helpers ---
(function(){
  window.closeAllHeaderDropdowns = () => document.querySelectorAll('.messages-dropdown').forEach(d => d.classList.remove('active'));
  document.addEventListener('click', (e) => { if (!e.target.closest('#accountSelector') && !e.target.closest('#messagesSelector')) window.closeAllHeaderDropdowns(); });
  window.handleAccountNavigation = (e) => { if (e) e.stopPropagation(); window.closeAllHeaderDropdowns(); document.getElementById('accountDropdown')?.classList.add('active'); };
})();
