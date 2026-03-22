(function() {
  function getCurrentLang() {
    return (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
  }

  function getCartCount() {
    try {
      if (window.cart && typeof window.cart.getItems === 'function') return window.cart.getItems().length;
      return JSON.parse(localStorage.getItem('maurinex_cart') || '[]').length;
    } catch (_) {
      return 0;
    }
  }

  function renderDesktopServicesDropdown(lang) {
    const dropdown = document.getElementById('desktopServicesDropdown');
    if (!dropdown) return;

    const currentLang = lang || getCurrentLang();
    const detailsByLang = window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails;
    const serviceDetails = (detailsByLang && detailsByLang[currentLang]) || [];
    const allLabelByLang = { fr: 'Tous les services', en: 'All Services', es: 'Todos los servicios' };
    const buyMoreLabelByLang = { fr: 'Acheter plus', en: 'Buy More', es: 'Comprar mas' };
    const checkoutLabelByLang = { fr: 'Checkout', en: 'Checkout', es: 'Checkout' };
    const allLabel = allLabelByLang[currentLang] || allLabelByLang.en;
    const buyMoreLabel = buyMoreLabelByLang[currentLang] || buyMoreLabelByLang.en;
    const checkoutLabel = checkoutLabelByLang[currentLang] || checkoutLabelByLang.en;
    const cartCount = getCartCount();

    let html = `<a class="desktop-services-item desktop-services-item-all" href="/services/"><span>${allLabel}</span></a>`;
    html += `<div class="desktop-services-dropdown-list">`;

    serviceDetails.forEach((category, catIndex) => {
      const services = Array.isArray(category && category.services) ? category.services : [];
      if (!services.length) return;
      const categoryTitle = (category && (category.category_title || category.title)) || 'Category';
      html += `<section class="desktop-services-group">`;
      html += `<h4 class="desktop-services-group-title">${categoryTitle}</h4>`;
      services.forEach((service, serviceIndex) => {
        const label = (service && (service.h3 || service.title)) || 'Service';
        html += `<a class="desktop-services-item" href="/services/?cat=${catIndex}&svc=${serviceIndex}">${label}</a>`;
      });
      html += `</section>`;
    });

    html += `</div>`;
    html += `
      <div class="desktop-services-footer">
        <a class="desktop-services-footer-pill" href="/services/">${buyMoreLabel}</a>
        ${cartCount > 0 ? `<a class="desktop-services-footer-pill is-checkout" href="/checkout/">${checkoutLabel}<span class="desktop-services-footer-count">${cartCount}</span></a>` : ''}
      </div>
    `;

    dropdown.innerHTML = html;
  }

  function renderDesktopUtilityMenu(lang) {
    const dropdown = document.getElementById('desktopUtilityDropdown');
    if (!dropdown) return;

    const currentLang = lang || getCurrentLang();
    const auth = (() => {
      try { return JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}'); }
      catch (_) { return { isLoggedIn: false }; }
    })();
    const isLoggedIn = !!(auth && auth.isLoggedIn);
    const labels = { fr: 'FR', en: 'EN', es: 'ES' };
    const langButtons = ['fr', 'en', 'es'].map((code) => (
      `<button class="desktop-utility-lang-btn${code === currentLang ? ' is-active' : ''}" data-lang="${code}" type="button" onclick="window.applyLang && window.applyLang('${code}'); return false;">${labels[code]}</button>`
    )).join('');

    const actions = isLoggedIn
      ? `
        <div class="desktop-utility-list">
          <a class="desktop-utility-item" href="/contact/"><span class="desktop-utility-item-icon">P</span><span>Contact</span></a>
          <button class="desktop-utility-item" type="button" data-action="logout"><span class="desktop-utility-item-icon">X</span><span>Logout</span></button>
        </div>
        <div class="desktop-utility-divider"></div>
      `
      : `
        <div class="desktop-utility-list">
          <a class="desktop-utility-item" href="/contact/"><span class="desktop-utility-item-icon">L</span><span>Contact</span></a>
          <a class="desktop-utility-item" href="/contact/"><span class="desktop-utility-item-icon">S</span><span>Contact</span></a>
        </div>
        <div class="desktop-utility-divider"></div>
      `;

    dropdown.innerHTML = `${actions}<div class="desktop-utility-lang">${langButtons}</div>`;
    const logoutBtn = dropdown.querySelector('[data-action="logout"]');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('maurinex_auth');
        if (typeof window.syncAuthState === 'function') window.syncAuthState();
        window.location.href = '/';
      });
    }
  }

  function initDesktopBubbleNav() {
    const desktopNav = document.querySelector('.desktop-floating-right');
    if (!desktopNav) return;
    if (desktopNav.querySelector('.desktop-nav-bubble')) return;

    const navItems = Array.from(desktopNav.querySelectorAll(':scope > .desktop-nav-link, :scope > .desktop-services-menu > .desktop-nav-link, :scope > .desktop-utility-menu > .desktop-nav-link'));
    if (!navItems.length) return;

    const bubble = document.createElement('span');
    bubble.className = 'desktop-nav-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    desktopNav.prepend(bubble);

    const moveBubbleTo = (el, instant = false) => {
      const navRect = desktopNav.getBoundingClientRect();
      const itemRect = el.getBoundingClientRect();
      const left = itemRect.left - navRect.left;
      if (instant) bubble.style.transition = 'none';
      bubble.style.width = `${itemRect.width}px`;
      bubble.style.transform = `translate(${left}px, -50%)`;
      desktopNav.classList.add('is-bubble-active');
      if (instant) {
        bubble.offsetHeight;
        bubble.style.transition = '';
      }
    };

    navItems.forEach((item) => {
      const instant = item.classList.contains('desktop-menu-trigger');
      item.addEventListener('mouseenter', () => moveBubbleTo(item, instant));
      item.addEventListener('focus', () => moveBubbleTo(item, instant));
    });
    desktopNav.addEventListener('mouseleave', () => desktopNav.classList.remove('is-bubble-active'));
  }

  function initDesktopTopUI() {
    const lang = getCurrentLang();
    renderDesktopServicesDropdown(lang);
    renderDesktopUtilityMenu(lang);
    initDesktopBubbleNav();

    const utilityMenu = document.getElementById('desktopUtilityMenu');
    if (utilityMenu) {
      const toggleBtn = document.getElementById('desktopMenuToggle');
      const dropdown = document.getElementById('desktopUtilityDropdown');
      const refreshUtilityMenu = () => renderDesktopUtilityMenu(getCurrentLang());
      utilityMenu.addEventListener('mouseenter', refreshUtilityMenu);

      const closeUtilityMenu = () => {
        utilityMenu.classList.remove('is-open');
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.blur();
        }
      };

      if (toggleBtn && dropdown) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          refreshUtilityMenu();
          const willOpen = !utilityMenu.classList.contains('is-open');
          utilityMenu.classList.toggle('is-open', willOpen);
          toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
          if (!willOpen) toggleBtn.blur();
        });

        dropdown.addEventListener('click', (e) => {
          const actionable = e.target.closest('a, button');
          if (!actionable) return;
          if (actionable.classList.contains('desktop-utility-lang-btn')) return;
          closeUtilityMenu();
        });

        document.addEventListener('click', (e) => {
          if (!utilityMenu.contains(e.target)) closeUtilityMenu();
        });

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') closeUtilityMenu();
        });
      }
    }

    window.addEventListener('cartUpdated', () => renderDesktopServicesDropdown(getCurrentLang()));
  }

  const previousApply = window.applyPageSpecificTranslations;
  window.applyPageSpecificTranslations = function(lang, translations) {
    if (typeof previousApply === 'function') {
      try { previousApply(lang, translations); } catch (_) {}
    }
    const utilityMenu = document.getElementById('desktopUtilityMenu');
    const toggleBtn = document.getElementById('desktopMenuToggle');
    const wasOpen = utilityMenu && utilityMenu.classList.contains('is-open');

    renderDesktopServicesDropdown(lang);
    renderDesktopUtilityMenu(lang);

    if (utilityMenu && wasOpen) {
      utilityMenu.classList.remove('is-open');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
      requestAnimationFrame(() => {
        utilityMenu.classList.add('is-open');
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
      });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDesktopTopUI);
  else initDesktopTopUI();
})();
