// --- Log to screen ---
(function(){
  let logContainer = null;
  function createLogContainer(){
    if(logContainer) return;
    logContainer = document.createElement('div');
    logContainer.style.position = 'fixed';
    logContainer.style.bottom = '0';
    logContainer.style.left = '0';
    logContainer.style.right = '0';
    logContainer.style.maxHeight = '200px';
    logContainer.style.overflowY = 'scroll';
    logContainer.style.background = 'rgba(0,0,0,0.8)';
    logContainer.style.color = 'white';
    logContainer.style.fontSize = '12px';
    logContainer.style.zIndex = '99999';
    logContainer.style.fontFamily = 'monospace';
    logContainer.style.userSelect = 'text'; // Make text selectable
    document.body.appendChild(logContainer);

    // Add copy button
    const copyButton = document.createElement('button');
    copyButton.textContent = 'Copy Logs';
    copyButton.style.position = 'absolute';
    copyButton.style.top = '5px';
    copyButton.style.right = '5px';
    copyButton.style.background = '#333';
    copyButton.style.color = 'white';
    copyButton.style.border = '1px solid #555';
    copyButton.style.padding = '5px';
    copyButton.style.cursor = 'pointer';
    copyButton.style.zIndex = '100000'; // Ensure it's above log content
    logContainer.prepend(copyButton); // Add button at the top

    copyButton.addEventListener('click', async () => {
      const logs = Array.from(logContainer.querySelectorAll('p')).map(p => p.textContent).join('\n');
      try {
        await navigator.clipboard.writeText(logs);
        copyButton.textContent = 'Copied!';
        setTimeout(() => { copyButton.textContent = 'Copy Logs'; }, 2000);
      } catch (err) {
        console.error('Failed to copy logs: ', err);
        copyButton.textContent = 'Failed!';
        setTimeout(() => { copyButton.textContent = 'Copy Logs'; }, 2000);
      }
    });
  }

  function logToScreen(message){
    if(!logContainer) createLogContainer();
    const p = document.createElement('p');
    p.style.margin = '0';
    p.style.padding = '2px 5px';
    p.style.borderBottom = '1px solid #333';
    p.textContent = message;
    logContainer.appendChild(p);
    logContainer.scrollTop = logContainer.scrollHeight;
  }

  const oldConsoleLog = console.log;
  console.log = function(...args){
    oldConsoleLog.apply(console, args);
    try{
      const message = args.map(arg => {
        if(typeof arg === 'object' && arg !== null){
          try{ return JSON.stringify(arg); }catch(e){ return 'Unserializable Object'; }
        }
        return String(arg);
      }).join(' ');
      logToScreen(message);
    }catch(e){}
  }

  const oldConsoleWarn = console.warn;
  console.warn = function(...args){
    oldConsoleWarn.apply(console, args);
    try{
      const message = args.map(arg => {
        if(typeof arg === 'object' && arg !== null){
          try{ return JSON.stringify(arg); }catch(e){ return 'Unserializable Object'; }
        }
        return String(arg);
      }).join(' ');
      logToScreen(`WARN: ${message}`);
    }catch(e){}
  }

  const oldConsoleError = console.error;
  console.error = function(...args){
    oldConsoleError.apply(console, args);
    try{
      const message = args.map(arg => {
        if(typeof arg === 'object' && arg !== null){
          try{ return JSON.stringify(arg); }catch(e){ return 'Unserializable Object'; }
        }
        return String(arg);
      }).join(' ');
      logToScreen(`ERROR: ${message}`);
    }catch(e){}
  }
})();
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
  const translationsCache = {};
  async function getTranslations(lang){
    if(translationsCache[lang]) return translationsCache[lang];
    try{
      const s = sessionStorage.getItem('translations_' + lang);
      if (s){ const j = JSON.parse(s); translationsCache[lang]=j; return j; }
    }catch(e){}
    try{
      const res = await fetch('translations/' + lang + '.json');
      if(res.ok){
        const json = await res.json();
        translationsCache[lang] = json;
        try{ sessionStorage.setItem('translations_' + lang, JSON.stringify(json)); }catch(e){}
        return json;
      }
    }catch(e){}
    return {};
  }
  // persistence helpers: localStorage + cookie
  function setSavedLang(lang){ try{ localStorage.setItem('siteLang', lang); }catch(e){} try{ document.cookie = 'siteLang=' + lang + '; path=/; max-age=31536000'; }catch(e){} }
  function getSavedLang(){ try{ const ls = localStorage.getItem('siteLang'); if (ls) return ls; }catch(e){} const m = document.cookie.match(/(?:^|; )siteLang=([^;]+)/); return m ? m[1] : null; }

  // Default no-op for page-specific translations. Pages can override this.
  window.applyPageSpecificTranslations = (lang, translations) => {};

        async function applyLang(lang){
          console.log(`[app.js] applyLang started for ${lang}`);
  
          const isMobileView = window.matchMedia && window.matchMedia('(max-width:700px)').matches || document.body.classList.contains('is-mobile');
          const isInitialLoadAfterLangChange = sessionStorage.getItem('reloadingForLangChange');
  
          // If this is a reload due to a previous language change on mobile, clear the flag and proceed with applying translations
          if (isMobileView && isInitialLoadAfterLangChange) {
            sessionStorage.removeItem('reloadingForLangChange');
            console.log("[app.js] Reloaded after language change on mobile. Flag cleared.");
          }
  
          const translations = await getTranslations(lang);
          document.querySelectorAll('[data-i18n]').forEach(el=>{
              const key = el.getAttribute('data-i18n');
              if (!(translations && translations[key])) return;
              try{ window.translateWithFlash(el, translations[key]); }catch(e){ el.textContent = translations[key]; }
            });
            // ensure brand accents remain wrapped after language changes
            const brand = document.querySelector('.h1-brand');
            if (brand && !brand.querySelector('.accent-letter')){
              // remake the accent spans in-case the brand text was replaced by translation
              const txt = brand.textContent.trim() || 'Maurinex';
              const rebuilt = txt.replace(/([aA])/,'<span class="accent-letter">$1</span>').replace(/([iI])/,'<span class="accent-letter">$1</span>');
              brand.innerHTML = rebuilt;
            }
          document.documentElement.lang = (lang==='fr' ? 'fr' : (lang === 'es' ? 'es' : 'en'));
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
  
          try{ window.dispatchEvent(new Event('redrawNavCanvas')); }catch(e){}
        }
  // details are loaded from translations/details_<lang>.json via getDetails(lang)
  const detailsCache = {};
  async function getDetails(lang){
    if(detailsCache[lang]) return detailsCache[lang];
    try{
      const res = await fetch('translations/details_' + lang + '.json');
      if(res.ok){ const j = await res.json(); detailsCache[lang] = j; return j; }
    }catch(e){}
    try{ if(lang !== 'es'){ const r = await fetch('translations/details_es.json'); if(r.ok){ const j = await r.json(); detailsCache[lang] = j; return j; } } }catch(e){}
    try{ if(lang !== 'fr'){ const r = await fetch('translations/details_fr.json'); if(r.ok){ const j = await r.json(); detailsCache[lang] = j; return j; } } }catch(e){}
    try{ if(lang !== 'en'){ const r = await fetch('translations/details_en.json'); if(r.ok){ const j = await r.json(); detailsCache[lang] = j; return j; } } }catch(e){}
    // If bundled detailsContent exists (legacy backup embed), use it
    try{ if (typeof detailsContent !== 'undefined' && detailsContent){ const dc = detailsContent[lang] || detailsContent.fr || detailsContent.en; detailsCache[lang] = dc; return dc; } }catch(e){}
    return [];
  }
  window.getDetails = getDetails; // Expose globally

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
      const initialLang = getSavedLang() || 'fr';
      applyLang(initialLang); // Apply initial language
      renderLangDropdown(initialLang); // Render dropdown based on initial language
    }
  });

  window.getTranslations = getTranslations;
  window.setSavedLang = setSavedLang;
  window.getSavedLang = getSavedLang;
  window.applyLang = applyLang;
})();

// --- Site Brand Name & Logo Character Animation ---
(function(){
  window.siteBrandName = window.siteBrandName || 'Maurinex';
  document.addEventListener('DOMContentLoaded', function(){ try{ const b = document.querySelector('.brand .logo'); if(b) b.textContent = window.siteBrandName; }catch(e){} });

  const palette = ['#ffd700','#ff4b4b','#ff8c00','#ffd700','#ff4b4b','#ff8c00','#ffd700','#ff8c00'];
  function applyLogoChars(root){
    const logos = (root||document).querySelectorAll('.brand .logo');
    logos.forEach(logo=>{
      const txt = (logo.textContent||'').trim();
      if (!txt) return;
      // avoid double-wrapping
      if (logo.querySelector('.char')) return;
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
        [logo, hero].forEach(el => { if (el) el.classList.add('pre-animate'); });
        navLinks.forEach(l => l.classList.add('pre-animate'));
        mainText.forEach(n => n.classList.add('pre-animate'));
        setTimeout(()=>{ if (logo) logo.classList.add('animate-in'); }, 80);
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
// --- Mobile Menu Logic ---
(function(){
  document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.getElementById('menuToggle');
    const menuDropdown = document.getElementById('menuDropdown');
    if(!menuToggle || !menuDropdown) return;

    const menuItems = [
      { href: 'index.html', text: 'Home' },
      { href: 'services.html', text: 'Services' },
      { href: 'about.html', text: 'About' },
      { href: 'contact.html', text: 'Contact' }
    ];

    function getCurrentPageFileName() {
      const path = window.location.pathname.split('/').pop();
      return path || 'index.html'; // Default to index.html if path is empty
    }

    function populateMenuDropdown() {
      const currentPage = getCurrentPageFileName();
      menuDropdown.innerHTML = ''; // Clear existing content

      menuItems.forEach(item => {
        if (item.href !== currentPage) {
          const link = document.createElement('a');
          link.setAttribute('href', item.href);
          link.textContent = item.text;
          menuDropdown.appendChild(link);
        }
      });
    }

    function openMenu(){
      menuDropdown.classList.add('open');
      menuDropdown.setAttribute('aria-hidden','false');
      if ('inert' in HTMLElement.prototype) menuDropdown.inert = false;
      menuToggle.setAttribute('aria-expanded','true');
      // focus first link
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

    populateMenuDropdown(); // Initial population
    window.populateMenuDropdown = populateMenuDropdown; // Expose globally
  });
})();

// --- Device Class Helper (Common) ---
(function(){
  function updateDeviceClass(){
    const isMobile = window.matchMedia('(max-width:700px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
    if (document.body) {
      document.body.classList.toggle('is-mobile', isMobile);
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