(function() {
    const icons = {
        home: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 10.5L12 3L21 10.5V21H14V14H10V21H3V10.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
        services: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 11L3 11V4H9V11Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M21 11H11V4H21V11Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M21 20H15V13H21V20Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 20H3V13H13V20Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
        checkout: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6H21L20 14H7L6 6Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 6L5 3H2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19" r="2" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="19" r="2" stroke="currentColor" stroke-width="2"/></svg>`,
        contact: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H20V20H4V4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 7H20" stroke="currentColor" stroke-width="2"/><path d="M7 2V6M17 2V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 11H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 15H14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
    };

    function forceMobileNav() {
        if (window.innerWidth > 768) {
            const nav = document.querySelector('.mobile-bottom-nav');
            if (nav) nav.style.display = 'none';
            return;
        }

        let nav = document.querySelector('.mobile-bottom-nav');
        if (!nav || nav.innerHTML.trim() === '') {
            if (!nav) {
                nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.appendChild(nav);
            }

            nav.innerHTML = `
                <a class="mobile-nav-item" href="/" aria-label="Home">
                    <span class="mobile-nav-icon">${icons.home}</span>
                </a>
                <a class="mobile-nav-item" href="/services/" aria-label="Services">
                    <span class="mobile-nav-icon">${icons.services}</span>
                </a>
                <a class="mobile-nav-item mobile-nav-center" href="/checkout/" aria-label="Checkout">
                    <span class="mobile-nav-icon">${icons.checkout}</span>
                </a>
                <a class="mobile-nav-item" href="/contact/" aria-label="Contact">
                    <span class="mobile-nav-icon">${icons.contact}</span>
                </a>`;
        }

        if (!nav) return;

        const path = (window.location.pathname || '/').toLowerCase();
        nav.querySelectorAll('.mobile-nav-item').forEach((item) => {
            item.classList.remove('active');
            const aria = (item.getAttribute('aria-label') || '').toLowerCase();
            if (aria === 'home' && (path === '/' || path.includes('index.html'))) item.classList.add('active');
            if (aria === 'services' && path.startsWith('/services')) item.classList.add('active');
            if (aria === 'checkout' && path.startsWith('/checkout')) item.classList.add('active');
            if (aria === 'contact' && path.startsWith('/contact')) item.classList.add('active');
        });

        nav.style.setProperty('position', 'fixed', 'important');
        nav.style.setProperty('bottom', '0', 'important');
        nav.style.setProperty('left', '0', 'important');
        nav.style.setProperty('width', '100%', 'important');
        nav.style.setProperty('z-index', '2147483647', 'important');
        nav.style.setProperty('display', 'flex', 'important');
        nav.style.setProperty('visibility', 'visible', 'important');
        nav.style.setProperty('opacity', '1', 'important');
        nav.style.setProperty('height', '65px', 'important');

        if (nav.parentElement !== document.body) {
            document.body.appendChild(nav);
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

    window.addEventListener('load', forceMobileNav);
    window.addEventListener('resize', forceMobileNav);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) forceMobileNav();
    });
    armNavSafetyLoop();
})();