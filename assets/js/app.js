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
              
              // Custom logic for contact links
              if (key === 'contact.email' && el.tagName === 'A') {
                  el.href = `mailto:${translations[key]}`;
              } else if (key === 'contact.whatsapp' && el.tagName === 'A') {
                  // Clean number for WhatsApp URL (remove spaces/+)
                  const cleanNum = translations[key].replace(/\s+/g, '').replace(/^\+/, '');
                  el.href = `https://wa.me/${cleanNum}`;
              }

              try{ window.translateWithFlash(el, translations[key]); }catch(e){ el.textContent = translations[key]; }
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
  
          // Refresh Navigation to ensure translated text and filtered items
          if (window.populateNavigation) window.populateNavigation();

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
        const retryCount = 0;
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

// --- Site Brand Name & Logo Character Animation ---
(function(){
  window.siteBrandName = window.siteBrandName || 'Maurinex';
  document.addEventListener('DOMContentLoaded', function(){ 
    try { 
      const b = document.querySelector('.brand .logo'); 
      if(b && !document.querySelector('.logo-img')) {
        b.textContent = window.siteBrandName;
        // Make logo clickable for home
        b.style.cursor = 'pointer';
        b.onclick = () => window.location.href = '/';
      }
    } catch(e){} 
  });

  const palette = ['#ffd700','#ff4b4b','#ff8c00','#ffd700','#ff4b4b','#ff8c00','#ffd700','#ff8c00'];
  function applyLogoChars(root){
    const logos = (root||document).querySelectorAll('.brand .logo, .avatar');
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
        
        // Remove pre-animate setup to ensure visibility
        /* 
        [logo, hero].forEach(el => { if (el) el.classList.add('pre-animate'); });
        navLinks.forEach(l => l.classList.add('pre-animate'));
        mainText.forEach(n => n.classList.add('pre-animate'));
        */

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
// --- Navigation Logic ---
(function(){
  const navItems = [
    { href: '/contact/', key: 'nav.contact' }
  ];

  function getCurrentPath() {
    let path = window.location.pathname;
    if (path.endsWith('index.html')) path = path.replace('index.html', '');
    if (!path.endsWith('/')) path += '/';
    return path;
  }

  function populateNavigation() {
    if (document.body.classList.contains('page-login')) return; // Skip for login page to keep custom back button
    
    const currentPath = getCurrentPath();
    const currentLang = window.getSavedLang() || 'en';
    const translations = window.MaurinexTranslations.translations[currentLang];
    
    // Update Global Nav & Mobile Menu
    const containers = [
      document.querySelector('.site-nav'),
      document.getElementById('menuDropdown')
    ];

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
  }

  document.addEventListener('DOMContentLoaded', populateNavigation);
  window.populateNavigation = populateNavigation; // Expose globally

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

// --- Device Class & Page Tracking Helper (Common) ---
(function(){
  function updateDeviceClass(){
    const isMobile = window.matchMedia('(max-width: 600px)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
    if (document.body) {
      document.body.classList.toggle('is-mobile', isMobile);
      
      // Auto-tag body with current page class for CSS sync
      let path = window.location.pathname.split('/').pop();
      if (!path || path === '/' || path === 'index.html') path = 'index.html';
      
      const pageName = path.replace('.html', '');
      // Remove existing page-* classes to avoid conflicts
      const classesToRemove = [];
      document.body.classList.forEach(cls => { if(cls.startsWith('page-')) classesToRemove.push(cls); });
      classesToRemove.forEach(cls => document.body.classList.remove(cls));
      
      document.body.classList.add('page-' + pageName);
      console.log("[app.js] Page identified:", pageName, "from path:", window.location.pathname);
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
    
    if (auth.isLoggedIn && accountToggle) {
      // Display User PFP or Initial
      const user = auth.user || {};
      if (user.avatarUrl) {
        accountToggle.innerHTML = `<img src="${user.avatarUrl}" alt="Profile" class="account-avatar">`;
      } else if (user.username) {
        const initial = user.username.charAt(0).toUpperCase();
        accountToggle.innerHTML = `<div class="account-avatar user-initial-avatar">${initial}</div>`;
      }
    }
  }

  // Global handler to prevent navigation flicker
  window.handleAccountNavigation = () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
    window.location.href = auth.isLoggedIn ? '/profile/' : '/login/';
  };

  document.addEventListener('DOMContentLoaded', syncAuthState);
  window.syncAuthState = syncAuthState;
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