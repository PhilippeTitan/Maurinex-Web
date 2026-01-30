// --- Bottom Nav Injection (Awareness Enabled) ---
(function(){
  window.switchMobileNav = function(set = 'home') {
    const nav = document.querySelector('.mobile-bottom-nav');
    if (!nav) return;

    const marketplaceItems = [
        { icon: '✉️', label: 'Inbox', action: "window.toggleMessagesDropdown()", id: 'nav-messages-hexa' },
        { icon: '🛒', label: 'Stream', action: "if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/';" },
        { icon: '🛡️', label: 'Core', action: "window.location.href='/social-assistance/Manager/'", id: 'nav-manager-shield' },
        { icon: '📡', label: 'Host', action: "window.location.href='/social-assistance/Hoster/'" },
        { icon: '👤', label: 'You', action: "window.location.href='/profile/'" }
    ];

    if (set === 'home' || set === 'marketplace' || set === 'social') {
        navItems = marketplaceItems;
    } else {
        navItems = marketplaceItems;
    }

    nav.innerHTML = '';
    navItems.forEach(item => {
        const btn = document.createElement('a');
        btn.className = 'mobile-nav-item';
        if (item.id) btn.id = item.id;
        btn.href = '#';
        btn.onclick = (e) => { e.preventDefault(); eval(item.action); };
        btn.innerHTML = `
            <span class="mobile-nav-icon">${item.icon}</span>
            <span class="mobile-nav-label">${item.label}</span>
        `;
        nav.appendChild(btn);
    });
  };

  function injectMobileBottomNav() {
    if (window.innerWidth > 768) return;
    const body = document.body;
    let navItems = [];

    // INDEX handles its own flipping via switchMobileNav
        if (body.classList.contains('page-index')) {
            if (!document.querySelector('.mobile-bottom-nav')) {
                const nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav); // PREPEND
                window.switchMobileNav('home');
            }
            return;
        }

        if (body.classList.contains('page-streamer')) {
            if (!document.querySelector('.mobile-bottom-nav')) {
                const nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav); // PREPEND
                window.switchMobileNav('marketplace');
            }
            return;
        }

        if (body.classList.contains('page-hoster')) {
            if (!document.querySelector('.mobile-bottom-nav')) {
                const nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav); // PREPEND
                window.switchMobileNav('marketplace');
            }
            return;
        }

        if (body.classList.contains('page-profile') || 
            body.classList.contains('page-contact') || 
            body.classList.contains('page-services') || 
            body.classList.contains('page-login')) {
            if (!document.querySelector('.mobile-bottom-nav')) {
                const nav = document.createElement('div');
                nav.className = 'mobile-bottom-nav';
                document.body.prepend(nav); // PREPEND
                window.switchMobileNav('marketplace');
            }
            return;
        }
    
        // ... (rest of portals)
        if (navItems.length === 0) return;
        const nav = document.createElement('div');
        nav.className = 'mobile-bottom-nav';
        navItems.forEach(item => {
            // ... (render loop)
        });
        document.body.prepend(nav); // PREPEND
      }

  document.addEventListener('DOMContentLoaded', injectMobileBottomNav);
})();
