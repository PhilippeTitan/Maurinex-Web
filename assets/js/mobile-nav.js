// --- Bottom Nav Injection (Awareness Enabled) ---
(function(){
  window.switchMobileNav = function(set = 'home') {
    const nav = document.querySelector('.mobile-bottom-nav');
    if (!nav) return;

    // Sleeker Icons (Icon-Only Design)
    const marketplaceItems = [
        { icon: '✉️', label: 'Inbox', action: "window.toggleMessagesDropdown()", id: 'nav-messages-hexa' },
        { icon: '🛒', label: 'Stream', action: "if(window.switchStreamerView) window.switchStreamerView('home'); else window.location.href='/social-assistance/Streamer/';" },
        { icon: '🛡️', label: 'Core', action: "window.location.href='/social-assistance/Manager/'", id: 'nav-manager-shield' },
        { icon: '📡', label: 'Host', action: "window.location.href='/social-assistance/Hoster/'" },
        { icon: '👤', label: 'You', action: "window.location.href='/profile/'" }
    ];

    let navItems = marketplaceItems;

    nav.innerHTML = '';
    navItems.forEach(item => {
        const btn = document.createElement('a');
        btn.className = 'mobile-nav-item';
        if (item.id) btn.id = item.id;
        btn.href = '#';
        btn.setAttribute('aria-label', item.label);
        btn.onclick = (e) => { e.preventDefault(); eval(item.action); };
        btn.innerHTML = `<span class="mobile-nav-icon">${item.icon}</span>`;
        nav.appendChild(btn);
    });
  };

  function injectMobileBottomNav() {
    if (window.innerWidth > 768) return;
    const body = document.body;

    // Major Portal Pages
    const isPortal = body.classList.contains('page-index') || 
                     body.classList.contains('page-streamer') || 
                     body.classList.contains('page-hoster') || 
                     body.classList.contains('page-profile') || 
                     body.classList.contains('page-contact') || 
                     body.classList.contains('page-services') || 
                     body.classList.contains('page-login');

    if (isPortal) {
        if (!document.querySelector('.mobile-bottom-nav')) {
            const nav = document.createElement('div');
            nav.className = 'mobile-bottom-nav';
            document.body.prepend(nav); 
            window.switchMobileNav('marketplace');
        }
    }
  }

  document.addEventListener('DOMContentLoaded', injectMobileBottomNav);
})();