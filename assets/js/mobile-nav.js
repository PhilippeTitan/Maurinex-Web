// --- Bottom Nav Injection (Awareness Enabled) ---
(function(){
  window.switchMobileNav = function(set = 'home') {
    const nav = document.querySelector('.mobile-bottom-nav');
    if (!nav) return;

    let navItems = [];
    if (set === 'home') {
        navItems = [
            { icon: '🛒', label: 'Services', action: "window.location.href='/services/'" },
            { icon: '✉️', label: 'Inbox', action: "window.toggleMessagesDropdown()" },
            { icon: '👤', label: 'Profile', action: "window.location.href='/profile/'" },
            { icon: '⚙️', label: 'Settings', action: "window.toggleSettingsDropdown()" }
        ];
    } else if (set === 'marketplace') {
        navItems = [
            { icon: '🛒', label: 'Market', action: "window.switchStreamerView('home')" },
            { icon: '✉️', label: 'Bridges', action: "window.toggleMessagesDropdown()" },
            { icon: '🛡️', label: 'Manager', action: "window.location.href='/social-assistance/Manager/'" },
            { icon: '👤', label: 'Profile', action: "window.location.href='/profile/'" }
        ];
    } else {
        // Social Assistance / Hoster set
        navItems = [
            { icon: '✉️', label: 'Inbox', action: "window.toggleMessagesDropdown()" },
            { icon: '🎬', label: 'Streamer', action: "window.location.href='/social-assistance/Streamer/'" },
            { icon: '🛡️', label: 'Manager', action: "window.location.href='/social-assistance/Manager/'", id: 'nav-manager-shield' },
            { icon: '📡', label: 'Hoster', action: "window.location.href='/social-assistance/Hoster/'" },
            { icon: '👤', label: 'You', action: "window.location.href='/profile/'" }
        ];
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
