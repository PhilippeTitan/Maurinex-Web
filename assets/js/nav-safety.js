(function() {
    const icons = {
        inbox: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 6L12 13L2 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        stream: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="6" width="14" height="12" rx="1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="3" width="14" height="12" rx="1" stroke="currentColor" stroke-width="2" stroke-linejoin="round" opacity="0.5"/><path d="M3 10H17" stroke="currentColor" stroke-width="2"/></svg>`,
        core: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
        host: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12.55C7.09 10.46 9.94 9.3 12 9.3C14.06 9.3 16.91 10.46 19 12.55" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.42 9C4.48 5.94 8.59 4.1 12 4.1C15.41 4.1 19.52 5.94 22.58 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.53 15.93C9.55 14.91 10.74 14.3 12 14.3C13.26 14.3 14.45 14.91 15.47 15.93" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="19" r="1.5" fill="currentColor"/></svg>`,
        profile: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/><path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
    };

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
                    <span class="mobile-nav-icon">${icons.inbox}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/'; return false;" aria-label="Stream">
                    <span class="mobile-nav-icon">${icons.stream}</span>
                </a>
                <a class="mobile-nav-item mobile-nav-center" id="nav-manager-shield" href="#" onclick="window.location.href='/social-assistance/Manager/'; return false;" aria-label="Core">
                    <span class="mobile-nav-icon">${icons.core}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="window.location.href='/social-assistance/Hoster/'; return false;" aria-label="Host">
                    <span class="mobile-nav-icon">${icons.host}</span>
                </a>
                <a class="mobile-nav-item" href="#" onclick="window.location.href='/profile/'; return false;" aria-label="Profile">
                    <span class="mobile-nav-icon">${icons.profile}</span>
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
            
            if (nav.parentElement !== document.body) {
                document.body.prepend(nav);
            }
        }
    }

    window.addEventListener('load', forceMobileNav);
    window.addEventListener('resize', forceMobileNav);
    setInterval(forceMobileNav, 1000);
})();