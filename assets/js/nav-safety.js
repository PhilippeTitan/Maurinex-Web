(function() {
    // Safety Force for Mobile Nav
    function forceMobileNav() {
        if (window.innerWidth > 768) return;

        const body = document.body;
        let nav = document.querySelector('.mobile-bottom-nav');

        // Deep Diagnostic
        const currentClasses = Array.from(body.classList).join(', ');
        const isStreamerPath = window.location.pathname.toLowerCase().includes('streamer');
        const isHosterPath = window.location.pathname.toLowerCase().includes('hoster');
        
        console.log(`[nav-safety] Deep Diag | Found: ${!!nav} | Classes: [${currentClasses}] | Width: ${window.innerWidth}px | PathMatch (S/H): ${isStreamerPath}/${isHosterPath}`);

        // FORCE INJECTION for All Portals if missing
        const isMajorPortal = body.classList.contains('page-index') || 
                             body.classList.contains('page-streamer') || 
                             body.classList.contains('page-hoster') || 
                             body.classList.contains('page-profile') ||
                             body.classList.contains('page-contact') ||
                             body.classList.contains('page-services') ||
                             body.classList.contains('page-login') ||
                             isStreamerPath || isHosterPath;

        if (isMajorPortal && (!nav || nav.innerHTML.trim() === '')) {
            console.log('[nav-safety] Injected Triggered for Portal Page');
            if (!nav) {
                nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav);
            }
            
            nav.innerHTML = `<a class="mobile-nav-item" id="nav-messages-hexa" href="#" onclick="if(window.toggleMessagesDropdown) window.toggleMessagesDropdown(); return false;">
            <span class="mobile-nav-icon">✉️</span>
            <span class="mobile-nav-label">Inbox</span>
        </a><a class="mobile-nav-item" href="#" onclick="if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/'; return false;">
            <span class="mobile-nav-icon">🛒</span>
            <span class="mobile-nav-label">Stream</span>
        </a><a class="mobile-nav-item" id="nav-manager-shield" href="#" onclick="window.location.href='/social-assistance/Manager/'; return false;">
            <span class="mobile-nav-icon">🛡️</span>
            <span class="mobile-nav-label">Core</span>
        </a><a class="mobile-nav-item" href="#" onclick="window.location.href='/social-assistance/Hoster/'; return false;">
            <span class="mobile-nav-icon">📡</span>
            <span class="mobile-nav-label">Host</span>
        </a><a class="mobile-nav-item" href="#" onclick="window.location.href='/profile/'; return false;">
            <span class="mobile-nav-icon">👤</span>
            <span class="mobile-nav-label">You</span>
        </a>`;
        }

        if (nav) {
            const rect = nav.getBoundingClientRect();
            console.log('[nav-safety] Nav Rect:', rect);
            console.log('[nav-safety] Nav Parent:', nav.parentElement ? nav.parentElement.tagName : 'NONE');
            console.log('[nav-safety] Nav Visibility:', window.getComputedStyle(nav).visibility);
            console.log('[nav-safety] Nav Display:', window.getComputedStyle(nav).display);
            console.log('[nav-safety] Nav Z-Index:', window.getComputedStyle(nav).zIndex);

            // Force styles that might be overridden
            nav.style.setProperty('position', 'fixed', 'important');
            nav.style.setProperty('bottom', '0', 'important');
            nav.style.setProperty('left', '0', 'important');
            nav.style.setProperty('width', '100%', 'important');
            nav.style.setProperty('z-index', '2147483647', 'important'); // Max z-index
            nav.style.setProperty('display', 'flex', 'important');
            nav.style.setProperty('visibility', 'visible', 'important');
            nav.style.setProperty('opacity', '1', 'important');
            nav.style.setProperty('background', 'rgba(5, 5, 5, 0.95)', 'important');
            nav.style.setProperty('backdrop-filter', 'blur(25px)', 'important');
            nav.style.setProperty('border-top', '1px solid rgba(255, 215, 0, 0.2)', 'important');
            nav.style.setProperty('height', '75px', 'important');
            nav.style.setProperty('justify-content', 'space-around', 'important');
            nav.style.setProperty('align-items', 'center', 'important');
            
            // Ensure it's a direct child of body
            if (nav.parentElement !== document.body) {
                console.log('[nav-safety] Reparenting nav to body');
                document.body.prepend(nav);
            }
        }
    }

    // Run heavily
    window.addEventListener('load', forceMobileNav);
    window.addEventListener('resize', forceMobileNav);
    setInterval(forceMobileNav, 500); // Polling backup
})();