(function() {
    function forceMobileNav() {
        if (window.innerWidth > 768) return;

        const body = document.body;
        let nav = document.querySelector('.mobile-bottom-nav');

        const isMajorPortal = body.classList.contains('page-index') || 
                             body.classList.contains('page-streamer') || 
                             body.classList.contains('page-hoster') || 
                             body.classList.contains('page-profile') ||
                             body.classList.contains('page-contact') ||
                             body.classList.contains('page-services') ||
                             body.classList.contains('page-login') ||
                             window.location.pathname.toLowerCase().includes('streamer') || 
                             window.location.pathname.toLowerCase().includes('hoster');

        if (isMajorPortal && (!nav || nav.innerHTML.trim() === '')) {
            if (!nav) {
                nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav);
            }
            
            nav.innerHTML = `
                <a class="mobile-nav-item" id="nav-messages-hexa" href="#" onclick="if(window.toggleMessagesDropdown) window.toggleMessagesDropdown(); return false;" aria-label="Inbox">
                    <span class="mobile-nav-icon">✉️</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/'; return false;" aria-label="Stream">
                    <span class="mobile-nav-icon">🛒</span>
                </a>
                <a class="mobile-nav-item" id="nav-manager-shield" href="#" onclick="window.location.href='/social-assistance/Manager/'; return false;" aria-label="Core">
                    <span class="mobile-nav-icon">🛡️</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="window.location.href='/social-assistance/Hoster/'; return false;" aria-label="Host">
                    <span class="mobile-nav-icon">📡</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="window.location.href='/profile/'; return false;" aria-label="Profile">
                    <span class="mobile-nav-icon">👤</span>
                </a>`;
        }

        if (nav) {
            nav.style.setProperty('position', 'fixed', 'important');
            nav.style.setProperty('bottom', '0', 'important');
            nav.style.setProperty('left', '0', 'important');
            nav.style.setProperty('width', '100%', 'important');
            nav.style.setProperty('z-index', '2147483647', 'important');
            nav.style.setProperty('display', 'flex', 'important');
            nav.style.setProperty('visibility', 'visible', 'important');
            nav.style.setProperty('opacity', '1', 'important');
            nav.style.setProperty('background', 'rgba(10, 10, 10, 0.85)', 'important');
            nav.style.setProperty('backdrop-filter', 'blur(20px)', 'important');
            nav.style.setProperty('border-top', '1px solid rgba(255, 215, 0, 0.15)', 'important');
            nav.style.setProperty('height', '60px', 'important'); // Reduced height
            nav.style.setProperty('justify-content', 'space-around', 'important');
            nav.style.setProperty('align-items', 'center', 'important');
            
            if (nav.parentElement !== document.body) {
                document.body.prepend(nav);
            }
        }
    }

    window.addEventListener('load', forceMobileNav);
    window.addEventListener('resize', forceMobileNav);
    setInterval(forceMobileNav, 1000);
})();