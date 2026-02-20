(function() {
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

    function forceMobileNav() {
        // Only run if we are actually in a mobile viewport
        if (window.innerWidth > 768) {
            const nav = document.querySelector('.mobile-bottom-nav');
            if (nav) nav.style.display = 'none';
            return;
        }

        const body = document.body;
        let nav = document.querySelector('.mobile-bottom-nav');

        // TRULY GLOBAL: Injected on every page if in mobile view and empty
        if (!nav || nav.innerHTML.trim() === '') {
            console.log("[nav-safety] Populating mobile nav...");
            if (!nav) {
                nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.appendChild(nav);
            }
            
            nav.innerHTML = `
                <a class="mobile-nav-item" id="nav-messages-hexa" href="#" onclick="if(window.toggleMessagesDropdown) window.toggleMessagesDropdown(); return false;" aria-label="Inbox">
                    <span class="mobile-nav-icon">${icons.inbox}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="if(window.showPortalLocked) window.showPortalLocked('streamer'); return false;" aria-label="Stream">
                    <span class="mobile-nav-icon">${icons.stream}</span>
                </a>
                <a class="mobile-nav-item mobile-nav-center" id="nav-manager-shield" href="#" onclick="if(window.showPortalLocked) window.showPortalLocked('core'); return false;" aria-label="Core">
                    <span class="mobile-nav-icon">${icons.core}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="if(window.showPortalLocked) window.showPortalLocked('hoster'); return false;" aria-label="Host">
                    <span class="mobile-nav-icon">${icons.host}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="window.location.href='/profile/'; return false;" aria-label="Profile">
                    <span class="mobile-nav-icon">${icons.profile}</span>
                </a>`;
        }

        if (nav) {
            // Apply current page active state
            const path = window.location.pathname.toLowerCase();
            const items = nav.querySelectorAll('.mobile-nav-item');
            items.forEach(item => {
                item.classList.remove('active');
                const onclick = item.getAttribute('onclick') || "";
                const aria = item.getAttribute('aria-label') || "";
                
                if (path.includes('streamer') && aria === 'Stream') item.classList.add('active');
                else if (path.includes('hoster') && aria === 'Host') item.classList.add('active');
                else if (path.includes('manager') && aria === 'Core') item.classList.add('active');
                else if (path.includes('profile') && aria === 'Profile') item.classList.add('active');
                else if (path === '/' || path.includes('index.html')) {
                    if (document.body.classList.contains('view-social-active') && aria === 'Core') item.classList.add('active');
                }
            });

            // Force visibility and positioning
            nav.style.setProperty('position', 'fixed', 'important');
            nav.style.setProperty('bottom', '0', 'important');
            nav.style.setProperty('left', '0', 'important');
            nav.style.setProperty('width', '100%', 'important');
            nav.style.setProperty('z-index', '2147483647', 'important');
            nav.style.setProperty('display', 'flex', 'important');
            nav.style.setProperty('visibility', 'visible', 'important');
            nav.style.setProperty('opacity', '1', 'important');
            nav.style.setProperty('height', '65px', 'important');
            
            // Re-parent to body if someone (like a framework or other script) moved it
            if (nav.parentElement !== document.body) {
                document.body.appendChild(nav);
            }
        }
    }

    let navSafetyTimerId = null;
    function armNavSafetyLoop() {
        if (navSafetyTimerId) return;
        const loop = () => {
            if (!document.hidden) forceMobileNav();
            navSafetyTimerId = window.setTimeout(loop, 4000);
        };
        loop();
    }

    // Keep alive without forcing 1s background churn
    window.addEventListener('load', forceMobileNav);
    window.addEventListener('resize', forceMobileNav);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) forceMobileNav();
    });
    armNavSafetyLoop();
})();
