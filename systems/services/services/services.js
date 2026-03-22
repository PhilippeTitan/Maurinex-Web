(function() {
  let currentIndex = 0;
  let totalCards = 0;
  let cards = [];
  let openDetailIndex = null;
  const detailPanel = document.getElementById('detailPanel');
  const detailContent = document.getElementById('detailContent');
  const detailTitle = document.getElementById('detailTitle');
  const detailBackdrop = document.getElementById('detailBackdrop');
  
  const priceSheet = document.getElementById('priceSheet');
  const priceSheetTitle = document.getElementById('priceSheetTitle');
  const priceSheetIcon = document.getElementById('priceSheetIcon');
  const priceSheetContent = document.getElementById('priceSheetContent');
  const priceSheetBackdrop = document.getElementById('priceSheetBackdrop');

  const pageMain = document.querySelector('main');
  let detailCarouselIndex = 1; // Start at first real slide (clones handled)
  let detailCarouselCount = 0;
  let detailCardsContainer = null;
  let detailTouchStartX = 0;
  let isTransitioning = false;
  
  let isInitialRenderDone = false;
  let currentSlideData = [];
  let mobileListenersBound = false;
  let mobileServiceLookup = new Map();
  let pendingDeepLink = null;
  let modalScrollLockY = 0;
  let modalLockDepth = 0;
  let desktopServicesInitialized = false;
  let lastViewportMode = null;

  function isMobileViewport() {
    return window.matchMedia('(max-width: 1024px)').matches || document.body.classList.contains('is-mobile');
  }

  function ensureDesktopServicesRendered(lang, force) {
    if (desktopServicesInitialized && !force) return;
    renderServiceCards(lang);
    desktopServicesInitialized = true;
  }

  function ensureMobileServicesRendered(lang) {
    renderMobileServices(lang);
  }

  function handleViewportModeChange() {
    const nextMode = isMobileViewport() ? 'mobile' : 'desktop';
    if (nextMode === lastViewportMode) return;
    lastViewportMode = nextMode;

    const lang = window.getSavedLang() || 'fr';
    if (nextMode === 'desktop') {
      closeMobileServiceModal();
      ensureDesktopServicesRendered(lang, false);
      if (cards.length) updateCards();
      return;
    }

    closeDetail();
    ensureMobileServicesRendered(lang);
  }

  function bindViewportModeWatcher() {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1024px)');
    const onChange = () => handleViewportModeChange();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onChange);
    }
    window.addEventListener('resize', onChange, { passive: true });
  }

  function lockBodyScrollForModal() {
    if (modalLockDepth > 0) {
      modalLockDepth++;
      return;
    }
    modalScrollLockY = window.scrollY || window.pageYOffset || 0;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${modalScrollLockY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    modalLockDepth = 1;
  }

  function unlockBodyScrollForModal(force) {
    if (force) {
      modalLockDepth = 0;
    } else if (modalLockDepth > 0) {
      modalLockDepth--;
    }
    if (modalLockDepth > 0) return;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, modalScrollLockY);
  }

  function parseServiceDeepLink() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      if (!params.has('cat')) return null;
      const cat = Number.parseInt(params.get('cat') || '', 10);
      const rawSvc = params.get('svc');
      const svc = rawSvc === null ? null : Number.parseInt(rawSvc, 10);
      if (!Number.isFinite(cat)) return null;
      return { cat, svc: Number.isFinite(svc) ? svc : null };
    } catch (_) {
      return null;
    }
  }

  function consumeDeepLink(lang) {
    if (!pendingDeepLink) return;
    const link = pendingDeepLink;

    const detailsByLang = window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails;
    const serviceDetails = (detailsByLang && detailsByLang[lang]) || [];
    if (!serviceDetails.length) return;

    const catIndex = Math.max(0, Math.min(serviceDetails.length - 1, link.cat));
    const category = serviceDetails[catIndex];
    if (!category) return;

    const services = Array.isArray(category.services) ? category.services : [];
    const hasSpecificService = Number.isFinite(link.svc) && services.length > 0;
    const svcIndex = hasSpecificService ? Math.max(0, Math.min(services.length - 1, link.svc)) : null;
    const isMobileView = window.matchMedia('(max-width: 1024px)').matches || document.body.classList.contains('is-mobile');

    if (isMobileView) {
      if (svcIndex === null) return;
      const service = services[svcIndex];
      const serviceName = service && (service.h3 || service.title);
      if (serviceName) {
        pendingDeepLink = null;
        openMobileServiceModal(serviceName);
      }
      return;
    }

    pendingDeepLink = null;
    currentIndex = catIndex;
    updateCards();
    openDetail(catIndex);
    if (svcIndex !== null) {
      setTimeout(() => {
        showDetailSlide(svcIndex + 1, { instant: true });
      }, 120);
    }
  }

  function getServiceIconSvg(name) {
    const n = (name || '').toLowerCase();
    const icon = (svg) => svg;

    if (n.includes('multi') || n.includes('multi-source') || n.includes('multi sources') || n.includes('multi-sources') || n.includes('broadcast')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
        <line x1="7" y1="7" x2="7" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="12" y1="7" x2="12" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="17" y1="7" x2="17" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <circle cx="7" cy="14" r="2" fill="currentColor"/>
        <circle cx="12" cy="16" r="2" fill="currentColor"/>
        <circle cx="17" cy="13" r="2" fill="currentColor"/>
      </svg>`);
    }

    if (n.includes('streaming') || n.includes('configuration streaming') || n.includes('stream')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="9" y="2" width="6" height="12" rx="3" stroke="currentColor" stroke-width="2"/>
        <path d="M12 14V18M12 18H8M12 18H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M5 9C5 9 5 13 8 13M19 9C19 9 19 13 16 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="22" x2="16" y2="22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>`);
    }

    if (n.includes('advanced') || n.includes('avancÃ©') || n.includes('dynamique') || n.includes('premium')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="18" cy="6" r="2" stroke="currentColor" stroke-width="1.5"/>
        <circle cx="6" cy="18" r="2" stroke="currentColor" stroke-width="1.5"/>
      </svg>`);
    }

    if (n.includes('video') || n.includes('montage') || n.includes('starter')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" stroke-width="2"/>
        <path d="M2 9H22" stroke="currentColor" stroke-width="2"/>
        <circle cx="6" cy="7" r="1" fill="currentColor"/>
        <circle cx="10" cy="7" r="1" fill="currentColor"/>
        <circle cx="14" cy="7" r="1" fill="currentColor"/>
        <circle cx="18" cy="7" r="1" fill="currentColor"/>
        <rect x="5" y="12" width="5" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5"/>
        <rect x="11" y="12" width="8" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5"/>
      </svg>`);
    }

    if (n.includes('core identity') || n.includes('identité') || n.includes('identity')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 3L21 5L9 17L4 18L5 13L17 1L19 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M15 5L19 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M5 13L9 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>`);
    }

    if (n.includes('brand') || n.includes('marque')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="8" height="8" rx="1" stroke="currentColor" stroke-width="2"/>
        <rect x="13" y="3" width="8" height="8" rx="1" stroke="currentColor" stroke-width="2"/>
        <rect x="3" y="13" width="8" height="8" rx="1" stroke="currentColor" stroke-width="2"/>
        <rect x="13" y="13" width="8" height="8" rx="1" stroke="currentColor" stroke-width="2"/>
        <circle cx="7" cy="7" r="1.5" fill="currentColor"/>
        <circle cx="17" cy="7" r="1.5" fill="currentColor"/>
        <circle cx="7" cy="17" r="1.5" fill="currentColor"/>
        <circle cx="17" cy="17" r="1.5" fill="currentColor"/>
      </svg>`);
    }

    if (n.includes('personal') || n.includes('launch') || n.includes('personnel')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="2"/>
        <path d="M4 9H20" stroke="currentColor" stroke-width="2"/>
        <circle cx="7" cy="6.5" r="0.8" fill="currentColor"/>
        <circle cx="9.5" cy="6.5" r="0.8" fill="currentColor"/>
        <circle cx="12" cy="6.5" r="0.8" fill="currentColor"/>
        <path d="M8 13H16M8 16H13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>`);
    }

    if (n.includes('business') || n.includes('entreprise')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
        <path d="M3 8H21" stroke="currentColor" stroke-width="2"/>
        <rect x="6" y="11" width="5" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5"/>
        <rect x="13" y="11" width="5" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5"/>
        <rect x="6" y="16.5" width="12" height="2" rx="0.5" stroke="currentColor" stroke-width="1.5"/>
      </svg>`);
    }

    if (n.includes('event') || n.includes('av') || n.includes('audio') || n.includes('évent')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" stroke-width="2"/>
        <circle cx="8" cy="12" r="2" stroke="currentColor" stroke-width="2"/>
        <circle cx="16" cy="12" r="2" stroke="currentColor" stroke-width="2"/>
        <path d="M12 9V15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <circle cx="12" cy="12" r="1" fill="currentColor"/>
      </svg>`);
    }

    if (n.includes('system') || n.includes('health') || n.includes('optim') || n.includes('santé')) {
      return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
        <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <circle cx="12" cy="12" r="2" fill="currentColor"/>
        <path d="M8 2L10 4M16 2L14 4M2 8L4 10M22 8L20 10M2 16L4 14M22 16L20 14M8 22L10 20M16 22L14 20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`);
    }

    return icon(`<svg class="svc-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/>
      <path d="M8 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`);
  }

  function getCompactTitle(fullTitle) {
    const text = (fullTitle || '').trim();
    if (!text) return 'Service';
    const separators = [' – ', ' - ', ': '];
    for (const sep of separators) {
      if (text.includes(sep)) {
        const parts = text.split(sep).map(p => p.trim()).filter(Boolean);
        if (parts.length > 1) return parts[parts.length - 1];
      }
    }
    return text;
  }

  function optimizeCompactLabel(text) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    const grouped = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w.length <= 3 && i < words.length - 1) {
        grouped.push(`${w}\u00A0${words[i + 1]}`);
        i++;
      } else {
        grouped.push(w);
      }
    }
    return grouped.join(' ');
  }

  function renderMobileServices(forcedLang) {
    const root = document.getElementById('mobileServices');
    const tabsContainer = document.getElementById('mobileCategoryTabs');
    const feedContainer = document.getElementById('mobileServicesFeed');
    if (!root || !tabsContainer || !feedContainer) return;

    const lang = forcedLang || window.getSavedLang() || 'fr';
    const serviceDetails = (window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails[lang]) || [];

    tabsContainer.innerHTML = '<button class="category-tab active" data-category="all">All</button>';
    feedContainer.innerHTML = '';

    mobileServiceLookup = new Map();
    serviceDetails.forEach((category, idx) => {
      if (!category) return;

      const tab = document.createElement('button');
      tab.className = 'category-tab';
      tab.dataset.category = String(idx);
      tab.textContent = category.category_title || 'Category';
      tabsContainer.appendChild(tab);

      const section = document.createElement('div');
      section.className = 'category-section';
      section.dataset.category = String(idx);

      const toggle = document.createElement('button');
      toggle.className = 'category-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'true');
      const titleText = category.category_title || 'Services';
      const servicesCount = (category.services && category.services.length) ? category.services.length : 0;
      toggle.innerHTML = `
        <span class="category-title">${titleText}</span>
        <span class="category-meta">
          <span class="category-count">${servicesCount}</span>
          <span class="category-caret">V</span>
        </span>
      `;
      section.appendChild(toggle);

      const body = document.createElement('div');
      body.className = 'category-body';
      const grid = document.createElement('div');
      grid.className = 'category-grid';

      if (category.services && category.services.length) {
        category.services.forEach((service, serviceIndex) => {
          const serviceName = service.h3 || service.title || 'Service';
          mobileServiceLookup.set(serviceName, service);
          const compactTitle = optimizeCompactLabel(getCompactTitle(serviceName));
          const isSimpleTier = serviceIndex === 0;
          const icon = getServiceIconSvg(serviceName);
          const priceRanges = Array.isArray(service.priceRanges) ? service.priceRanges : [];
          const priceDisplay = priceRanges.length ? priceRanges[0] : '';

          const primaryBadge = priceDisplay ? '' : (service.badge || '');

          const cardWrap = document.createElement('div');
          cardWrap.className = `service-card-wrap${isSimpleTier ? ' no-shine' : ''}`;
          cardWrap.dataset.id = serviceName;
          cardWrap.dataset.icon = icon;
          cardWrap.dataset.prices = JSON.stringify(priceRanges);

          const inCart = window.cart && window.cart.has(serviceName);
          if (inCart) cardWrap.classList.add('in-cart');

          cardWrap.innerHTML = `
            <div class="service-card">
              <div class="card-header">
                ${primaryBadge ? `<div class="${priceDisplay ? 'price-badge' : 'badge'}">${primaryBadge}</div>` : ''}
                <div class="card-compact">
                  <div class="card-compact-title">
                    <div class="card-icon">${icon}</div>
                    <div class="card-title">${compactTitle}</div>
                  </div>
                  <div class="card-compact-actions">
                    <button class="btn-discover" type="button">Discover</button>
                  </div>
                </div>
              </div>
              <div class="card-body">
                <div class="card-body-inner">
                <div class="card-expanded">
                  <div class="card-icon">${icon}</div>
                  <div class="card-expanded-text">
                    <div class="card-title">${serviceName}</div>
                    ${service.subtitle ? `<div class="card-subtitle">${service.subtitle}</div>` : ''}
                    ${service.summary ? `<div class="card-summary">${service.summary}</div>` : ''}
                    ${priceDisplay ? `<div class="price-pill"><span>${priceDisplay}</span></div>` : ''}
                    <button class="btn-primary price-in-cart-btn" type="button">✓ In Cart</button>
                  </div>
                </div>

                ${service.features && service.features.length ? `
                  <div class="features-list">
                    ${service.features.map(f => `
                      <div class="feature-item">
                        <span class="feature-check">&#10003;</span>
                        <span>${f}</span>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                ${service.description ? `<div class="full-description">${service.description}</div>` : ''}
              </div>
            </div>
            </div>
            ${priceDisplay ? `<div class="price-pill price-pill-compact"><span>${priceDisplay}</span></div>` : ''}
          `;

          grid.appendChild(cardWrap);
        });
      }

      body.appendChild(grid);
      section.appendChild(body);
      feedContainer.appendChild(section);
    });

    initMobileInteractions();
    syncMobileCartState();
  }
  window.renderMobileServices = renderMobileServices;

  function syncMobileCartState() {
    document.querySelectorAll('.mobile-services .service-card-wrap').forEach(cardWrap => {
      const id = cardWrap.dataset.id;
      if (!id || !window.cart) return;
      const inCart = window.cart.has(id);
      cardWrap.classList.toggle('in-cart', inCart);
      const btn = cardWrap.querySelector('.btn-primary');
      if (btn) btn.innerHTML = inCart ? '&#10003; In Cart' : 'Add to Cart';
    });
  }

  function openMobileServiceModal(serviceName) {
    const service = mobileServiceLookup.get(serviceName);
    if (!service) return;
    const modal = document.getElementById('mobileServiceModal');
    const backdrop = document.getElementById('mobileServiceModalBackdrop');
    const content = document.getElementById('mobileServiceModalContent');
    if (!modal || !backdrop || !content) return;

    const icon = getServiceIconSvg(serviceName);
    const priceRanges = Array.isArray(service.priceRanges) ? service.priceRanges : [];
    const priceDisplay = priceRanges.length ? priceRanges[0] : '';
    const inCart = window.cart && window.cart.has(serviceName);

    content.innerHTML = `
      <div class="card-expanded">
        <div class="modal-head">
          <div class="card-icon">${icon}</div>
          ${priceDisplay ? `<div class="price-pill"><span>${priceDisplay}</span></div>` : ''}
        </div>
        <div class="card-expanded-text">
          <div class="card-title">${serviceName}</div>
          ${service.subtitle ? `<div class="card-subtitle">${service.subtitle}</div>` : ''}
          ${service.summary ? `<div class="card-summary"><div class="summary-track"><span>${service.summary}</span><span aria-hidden="true">${service.summary}</span></div></div>` : ''}
          ${service.features && service.features.length ? `
            <div class="features-list">
              ${service.features.map(f => `
                <div class="feature-item">
                  <span class="feature-check">&#10003;</span>
                  <span>${f}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${service.description ? `<div class="full-description">${service.description}</div>` : ''}
          <div class="card-actions">
            <button class="btn-primary">${inCart ? '&#10003; In Cart' : 'Add to Cart'}</button>
            ${priceRanges.length > 1 ? `<button class="btn-secondary">All Prices</button>` : ''}
          </div>
        </div>
      </div>
    `;

    content.dataset.id = serviceName;
    content.dataset.icon = icon;
    content.dataset.prices = JSON.stringify(priceRanges);
    content.scrollTop = 0;

    content.querySelector('.price-in-cart-btn')?.classList.toggle('active', inCart);
    if (!inCart) {
      const pill = content.querySelector('.price-in-cart-btn');
      if (pill) pill.style.display = 'none';
    }

    modal.classList.add('active');
    backdrop.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    backdrop.setAttribute('aria-hidden', 'false');
    const mobileRoot = document.getElementById('mobileServices');
    if (mobileRoot) {
      mobileRoot.classList.add('is-modal-open');
      mobileRoot.setAttribute('aria-hidden', 'true');
      mobileRoot.setAttribute('inert', '');
    }
    document.body.classList.add('modal-open');
    lockBodyScrollForModal();
  }

  function closeMobileServiceModal() {
    const modal = document.getElementById('mobileServiceModal');
    const backdrop = document.getElementById('mobileServiceModalBackdrop');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('active');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    const mobileRoot = document.getElementById('mobileServices');
    if (mobileRoot) {
      mobileRoot.classList.remove('is-modal-open');
      mobileRoot.removeAttribute('aria-hidden');
      mobileRoot.removeAttribute('inert');
    }
    document.body.classList.remove('modal-open');
    unlockBodyScrollForModal(true);
  }

  function initMobileInteractions() {
    if (mobileListenersBound) return;
    mobileListenersBound = true;

    const root = document.getElementById('mobileServices');
    const tabsContainer = document.getElementById('mobileCategoryTabs');
    const feedContainer = document.getElementById('mobileServicesFeed');
    const modal = document.getElementById('mobileServiceModal');
    const backdrop = document.getElementById('mobileServiceModalBackdrop');
    const closeBtn = document.getElementById('mobileServiceModalClose');
    if (!root || !tabsContainer || !feedContainer) return;

    tabsContainer.addEventListener('click', (e) => {
      const tab = e.target.closest('.category-tab');
      if (!tab) return;
      tabsContainer.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const category = tab.dataset.category;
      const sections = feedContainer.querySelectorAll('.category-section');

      if (category === 'all') {
        sections.forEach(s => { s.style.display = 'block'; });
      } else {
        sections.forEach(s => {
          s.style.display = s.dataset.category === category ? 'block' : 'none';
        });
      }

      feedContainer.querySelectorAll('.service-card.expanded').forEach(c => c.classList.remove('expanded'));
    });

    root.addEventListener('click', (e) => {
      const toggle = e.target.closest('.category-toggle');
      if (toggle) {
        const section = toggle.closest('.category-section');
        const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!isExpanded));
        if (section) section.classList.toggle('collapsed', isExpanded);
        return;
      }

      const discoverBtn = e.target.closest('.btn-discover');
      if (discoverBtn) {
        e.preventDefault();
        e.stopPropagation();
        const cardWrap = discoverBtn.closest('.service-card-wrap');
        if (!cardWrap) return;
        const id = cardWrap.dataset.id;
        if (id) openMobileServiceModal(id);
        return;
      }

      const primaryBtn = e.target.closest('.btn-primary');
      if (primaryBtn) {
        e.preventDefault();
        e.stopPropagation();
        const cardWrap = primaryBtn.closest('.service-card-wrap');
        if (!cardWrap || !window.cart) return;
        const id = cardWrap.dataset.id;
        const icon = cardWrap.dataset.icon || '✨';
        const prices = (() => {
          try { return JSON.parse(cardWrap.dataset.prices || '[]'); } catch (_) { return []; }
        })();
        const item = { id, name: id, price: prices[0] || null, icon };
        const added = window.cart.toggle(item);
        window.dispatchEvent(new Event('cartUpdated'));
        cardWrap.classList.toggle('in-cart', added);
        primaryBtn.innerHTML = added ? '&#10003; In Cart' : 'Add to Cart';
        return;
      }

      const secondaryBtn = e.target.closest('.btn-secondary');
      if (secondaryBtn) {
        e.stopPropagation();
        const cardWrap = secondaryBtn.closest('.service-card-wrap');
        if (!cardWrap) return;
        const id = cardWrap.dataset.id || 'Service';
        const prices = (() => {
          try { return JSON.parse(cardWrap.dataset.prices || '[]'); } catch (_) { return []; }
        })();
        if (window.openPriceSheet) {
          window.openPriceSheet(id, prices);
        }
        return;
      }

      const cardWrap = e.target.closest('.service-card-wrap');
      if (cardWrap) {
        const id = cardWrap.dataset.id;
        if (id) openMobileServiceModal(id);
      }
    });

    if (backdrop) backdrop.addEventListener('click', closeMobileServiceModal);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileServiceModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileServiceModal();
    });
    if (modal) {
      modal.addEventListener('click', (e) => {
        const primary = e.target.closest('.btn-primary');
        if (primary) {
          e.preventDefault();
          e.stopPropagation();
          const content = document.getElementById('mobileServiceModalContent');
          if (!content || !window.cart) return;
          const id = content.dataset.id;
          const icon = content.dataset.icon || '✨';
          const prices = (() => {
            try { return JSON.parse(content.dataset.prices || '[]'); } catch (_) { return []; }
          })();
          const item = { id, name: id, price: prices[0] || null, icon };
          const added = window.cart.toggle(item);
          window.dispatchEvent(new Event('cartUpdated'));
          primary.innerHTML = added ? '&#10003; In Cart' : 'Add to Cart';
          syncMobileCartState();
          return;
        }

        const secondary = e.target.closest('.btn-secondary');
        if (secondary) {
          e.stopPropagation();
          const content = document.getElementById('mobileServiceModalContent');
          if (!content) return;
          const id = content.dataset.id || 'Service';
          const prices = (() => {
            try { return JSON.parse(content.dataset.prices || '[]'); } catch (_) { return []; }
          })();
          if (window.openPriceSheet) {
            window.openPriceSheet(id, prices);
          }
        }
      });
    }

    window.addEventListener('cartUpdated', syncMobileCartState);
  }

  function renderServiceCards(forcedLang) {
    if (isInitialRenderDone && !forcedLang) return;
    const lang = forcedLang || window.getSavedLang() || 'fr';
    const serviceDetails = (window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails[lang]) || [];
    const container = document.querySelector('.cards-container');
    if (!container) return;
    
    container.innerHTML = '';
    serviceDetails.forEach((category, index) => {
      if (!category) return;
      const services = Array.isArray(category.services) ? category.services : [];
      const primaryService = services[0] || null;
      const secondaryService = services[1] || null;
      const extraCount = Math.max(services.length - 2, 0);

      const renderPanel = (service, tierLabel, serviceIndex) => {
        if (!service) {
          return `
            <div class="sc-panel is-empty" aria-disabled="true">
              <div class="sc-tier-badge">
                <div class="sc-tier-dot"></div>
                <span class="sc-tier-label">${tierLabel}</span>
              </div>
              <div class="sc-title">More Tiers Soon</div>
              <div class="sc-title-rule"></div>
              <p class="sc-desc">Open details to view current package options for this category.</p>
              <div class="sc-action">
                <span class="sc-action-label">Unavailable</span>
                <div class="sc-arrow" aria-hidden="true">
                  <svg viewBox="0 0 12 12">
                    <path d="M2.5 6h7M6 2.5l3.5 3.5L6 9.5"/>
                  </svg>
                </div>
              </div>
            </div>
          `;
        }

        return `
          <button class="sc-panel" type="button" data-service-index="${serviceIndex}" aria-label="${service.h3 || service.title || 'Service'}">
            <div class="sc-tier-badge">
              <div class="sc-tier-dot"></div>
              <span class="sc-tier-label">${tierLabel}</span>
            </div>
            <div class="sc-title">${service.h3 || service.title || ''}</div>
            <div class="sc-title-rule"></div>
            <p class="sc-desc">${service.summary || ''}</p>
            <div class="sc-action">
              <span class="sc-action-label">Select Tier</span>
              <div class="sc-arrow" aria-hidden="true">
                <svg viewBox="0 0 12 12">
                  <path d="M2.5 6h7M6 2.5l3.5 3.5L6 9.5"/>
                </svg>
              </div>
            </div>
          </button>
        `;
      };

      const cardEl = document.createElement('div');
      cardEl.className = 'service-card';
      cardEl.dataset.index = index;
      cardEl.innerHTML = `
        <div class="service-card-v2">
          <div class="sc-header">
            <span class="sc-category">${category.category_title || ''}</span>
            <span class="sc-tag">SVC - ${String(index + 1).padStart(2, '0')}</span>
          </div>
          <div class="sc-body">
            ${renderPanel(primaryService, 'Tier 01', 0)}
            ${renderPanel(secondaryService, 'Tier 02', 1)}
          </div>
          ${extraCount > 0 ? `<div class="sc-more-row">+${extraCount} more tier${extraCount > 1 ? 's' : ''} in details</div>` : ''}
        </div>
      `;
      container.appendChild(cardEl);
    });
    
    isInitialRenderDone = true;
    initServiceCarousel();
    if (window.markComponentLoaded) window.markComponentLoaded('services-cards');
  }
  window.renderServiceCards = renderServiceCards;

  function initServiceCarousel() {
    const container = document.querySelector('.cards-container');
    if (!container) return;
    
    const currentCards = Array.from(container.querySelectorAll('.service-card'));
    currentCards.forEach((card, i) => {
      card.setAttribute('tabindex', '0');
      card.style.cursor = 'pointer';
      card.onclick = (e) => {
        const panel = e.target.closest('.sc-panel[data-service-index]');
        if (panel) {
          e.stopPropagation();
          handlePanelActivation(i, Number.parseInt(panel.dataset.serviceIndex || '', 10), panel);
          return;
        }
        e.stopPropagation();
        handleCardActivation(i);
      };
      card.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardActivation(i);
        }
      };
    });
    
    cards = currentCards;
    totalCards = cards.length;
    // DO NOT reset currentIndex if it's within bounds
    if (currentIndex >= totalCards) currentIndex = 0;
    updateCards();
  }

  function handleCardActivation(index) {
    clearSelectedPanels();
    if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex === index) {
      closeDetail();
    } else {
      // SEAMLESS JUMP: Update parent carousel visuals to match selection
      currentIndex = index;
      updateCards();
      openDetail(index);
    }
  }

  function clearSelectedPanels() {
    document.querySelectorAll('.sc-panel.selected').forEach((el) => el.classList.remove('selected'));
  }

  function updateCards() {
    if (!cards.length) return;
    cards.forEach((card, index) => {
      card.classList.remove('active', 'prev', 'next', 'hidden', 'hidden-right');
      
      // Calculate circular distance for shortest path wraparound
      let diff = index - currentIndex;
      if (diff > totalCards / 2) diff -= totalCards;
      if (diff < -totalCards / 2) diff += totalCards;

      if (diff === 0) card.classList.add('active');
      else if (diff === -1) card.classList.add('prev');
      else if (diff === 1) card.classList.add('next');
      else if (diff < 0) card.classList.add('hidden');
      else card.classList.add('hidden-right');
    });
  }

  function nextCard() { currentIndex = (currentIndex + 1) % totalCards; updateCards(); }
  function prevCard() { currentIndex = (currentIndex - 1 + totalCards) % totalCards; updateCards(); }

  document.addEventListener('keydown', (e) => {
    if (detailPanel && detailPanel.classList.contains('active')) return; 
    if (e.key === 'ArrowLeft') prevCard();
    if (e.key === 'ArrowRight') nextCard();
  });

  async function openDetail(index) {
    if (!detailPanel) return;
    const currentLang = window.getSavedLang() || 'fr';
    const langBucket = window.MaurinexTranslations.serviceDetails[currentLang];
    const data = (langBucket && langBucket[index]) || null;
    if (!data) return;

    currentSlideData = data.services || [];
    detailContent.innerHTML = renderDetailCardsFromData(data.services, data.title);
    
    let cartBtn = document.getElementById('persistentCartBtn');
    if (cartBtn) cartBtn.style.display = 'block';
    
    openDetailIndex = index;
    detailPanel.style.display = 'flex';
    detailPanel.classList.add('active');
    detailPanel.style.pointerEvents = 'auto';
    if (detailBackdrop) {
      detailBackdrop.style.display = 'block';
      detailBackdrop.classList.add('active');
      detailBackdrop.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';

    // Reset Transition State
    isTransitioning = false;
    initDetailCarouselLogic();
    detailContent.querySelectorAll('.detail-scroll-area').forEach((el) => { el.scrollTop = 0; });

    detailPanel.setAttribute('aria-hidden', 'false');
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
  }

  function closeDetail() {
    if (!detailPanel) return;
    
    openDetailIndex = null;
    isTransitioning = false; 
    clearSelectedPanels();

    if (detailBackdrop) {
      detailBackdrop.classList.remove('active');
      detailBackdrop.setAttribute('aria-hidden', 'true');
      detailBackdrop.style.display = 'none';
    }
    detailPanel.classList.remove('active');
    detailPanel.style.pointerEvents = 'none';
    detailPanel.setAttribute('aria-hidden', 'true');
    detailPanel.style.display = 'none';
    document.body.style.overflow = '';
    
    const ind = detailPanel.querySelector('.detail-indicators');
    if(ind) ind.remove();
    let cartBtn = document.getElementById('persistentCartBtn');
    if (cartBtn) cartBtn.style.display = 'none';

    if (pageMain) pageMain.setAttribute('aria-hidden', 'false');
    
    if (detailCardsContainer) {
        detailCardsContainer.removeEventListener('transitionend', handleDetailTransitionEnd);
    }
    document.removeEventListener('keydown', detailCarouselKeydown);
  }
  window.closeDetail = closeDetail;

  function initDetailCarouselLogic() {
    detailCardsContainer = document.querySelector('.detail-cards-track');
    if (!detailCardsContainer) return;
    
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length - 2; 
    detailCarouselIndex = 1;

    createIndicators(detailCarouselCount);
    
    detailCardsContainer.style.transition = 'none';
    updateDetailVisuals();
    detailCardsContainer.offsetHeight; 
    detailCardsContainer.style.transition = '';

    detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, { passive: true });
    detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, { passive: true });
    document.addEventListener('keydown', detailCarouselKeydown);
    
    // Named listener for proper cleanup
    detailCardsContainer.addEventListener('transitionend', handleDetailTransitionEnd);
  }

  function handleDetailTransitionEnd(e) {
    if (e.target !== detailCardsContainer) return;
    isTransitioning = false;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    const totalWithClones = slides.length;

    if (detailCarouselIndex === 0) {
      detailCardsContainer.style.transition = 'none';
      detailCarouselIndex = totalWithClones - 2;
      updateDetailVisuals();
      detailCardsContainer.offsetHeight;
      detailCardsContainer.style.transition = '';
    } else if (detailCarouselIndex === totalWithClones - 1) {
      detailCardsContainer.style.transition = 'none';
      detailCarouselIndex = 1;
      updateDetailVisuals();
      detailCardsContainer.offsetHeight;
      detailCardsContainer.style.transition = '';
    }
  }

  function renderDetailCardsFromData(cardsData, categoryTitle) {
    if (!Array.isArray(cardsData)) return '<p>No content</p>';
    
    const originalCount = cardsData.length;
    const slidesWithClones = [
        cardsData[originalCount - 1], 
        ...cardsData,
        cardsData[0]
    ];

    const wrap = document.createElement('div');
    wrap.className = 'detail-cards-track'; 
    
    slidesWithClones.forEach((card, idx) => {
      const art = document.createElement('article');
      art.className = 'detail-card';
      const serviceName = card.h3 || card.title || 'Service';
      art.dataset.id = serviceName;

      let badgeHtml = card.badge ? `<div class="detail-badge">${card.badge}</div>` : '';
      let featuresHtml = (card.features && card.features.length) ? `
        <div class="detail-features-list">
          ${card.features.map(f => `
            <div class="feature-item">
              <span class="feature-check">✓</span>
              <span class="feature-text">${f}</span>
            </div>
          `).join('')}
        </div>` : '';

      const iconSvg = getServiceIconSvg(serviceName);
      art.innerHTML = `
        ${badgeHtml}
        <div class="detail-scroll-area">
            <div class="detail-category-header">${categoryTitle || ''}</div>
            <div class="detail-card-header">
                <div class="detail-icon">${iconSvg}</div>
                <div class="detail-title-section">
                    <h3>${card.h3 || ''}</h3>
                    <div class="detail-subtitle">${card.subtitle || ''}</div>
                </div>
            </div>
            <p class="detail-summary">${card.summary || ''}</p>
            ${featuresHtml}
            <div class="detail-full-description">
                <p>${card.description || ''}</p>
            </div>
        </div>
        <div class="detail-fixed-bottom">
            <div class="item-selected-check ${window.cart && window.cart.has(serviceName) ? 'visible' : ''}">✓</div>
        </div>
      `;
      wrap.appendChild(art);
    });
    return wrap.outerHTML;
  }

  function updateCartButton() {
    const cartBtn = document.getElementById('persistentCartBtn');
    if (!cartBtn) return;

    let dataIdx = detailCarouselIndex - 1;
    if (dataIdx < 0) dataIdx = currentSlideData.length - 1;
    if (dataIdx >= currentSlideData.length) dataIdx = 0;

    const data = currentSlideData[dataIdx];
    if (!data) return;

    const serviceName = data.h3 || data.title || 'Service';
    const prices = data.priceRanges || [];
    
    cartBtn.onclick = () => {
        openPriceSheet(serviceName, prices);
    };
  }

  function handlePanelActivation(index, serviceIndex, panelEl) {
    currentIndex = index;
    updateCards();
    clearSelectedPanels();
    if (panelEl) panelEl.classList.add('selected');

    const targetSlide = Number.isFinite(serviceIndex) ? serviceIndex + 1 : 1;
    const isOpenForCategory = detailPanel && detailPanel.classList.contains('active') && openDetailIndex === index;

    if (isOpenForCategory) {
      showDetailSlide(targetSlide, { instant: true });
      return;
    }

    openDetail(index);
    showDetailSlide(targetSlide, { instant: true });
  }

  function buildPriceSheetActions(serviceName, prices, icon) {
    const inCart = window.cart && window.cart.has(serviceName);
    const label = inCart ? '✓ In Cart' : 'Add to Cart';
    const pricesJson = JSON.stringify(prices || []);
    return `
      <div class="price-sheet-actions">
        <button class="price-sheet-action-btn" data-service="${serviceName}" data-prices='${pricesJson}' data-icon='${(icon || '').replace(/'/g, '&#39;')}'>${label}</button>
      </div>
    `;
  }

  window.openPriceSheet = function(title, prices) {
    if (!priceSheet) return;
    const icon = getServiceIconSvg(title);
    if (priceSheetIcon) priceSheetIcon.innerHTML = icon;
    priceSheetTitle.textContent = title;
    priceSheetContent.innerHTML = (prices && prices.length) 
        ? prices.map(p => `<div class="price-value">${p}</div>`).join('')
        : '<p>Standard Pricing Architecture Applies</p>';
    priceSheetContent.innerHTML += buildPriceSheetActions(title, prices, icon);
    priceSheet.classList.add('active');
    if (priceSheetBackdrop) priceSheetBackdrop.classList.add('active');
    if (priceSheetBackdrop) priceSheetBackdrop.setAttribute('aria-hidden', 'false');
    if (priceSheet) priceSheet.setAttribute('aria-hidden', 'false');
  };

  window.closePriceSheet = function() {
    if (priceSheet) priceSheet.classList.remove('active');
    if (priceSheetBackdrop) priceSheetBackdrop.classList.remove('active');
    if (priceSheetBackdrop) priceSheetBackdrop.setAttribute('aria-hidden', 'true');
    if (priceSheet) priceSheet.setAttribute('aria-hidden', 'true');
  };

  if (priceSheet) {
    priceSheet.addEventListener('click', (e) => {
      const btn = e.target.closest('.price-sheet-action-btn');
      if (!btn || !window.cart) return;
      const id = btn.dataset.service;
      if (!id) return;
      const prices = (() => {
        try { return JSON.parse(btn.dataset.prices || '[]'); } catch (_) { return []; }
      })();
      const icon = btn.dataset.icon || '✨';
      const item = { id, name: id, price: prices[0] || null, icon };
      const added = window.cart.toggle(item);
      window.dispatchEvent(new Event('cartUpdated'));
      btn.textContent = added ? '✓ In Cart' : 'Add to Cart';
      if (added) closePriceSheet();
    });
  }

  function updateDetailVisuals() {
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    slides.forEach((slide, index) => {
      slide.classList.toggle('active', index === detailCarouselIndex);
    });
    const offset = -(detailCarouselIndex * 100);
    detailCardsContainer.style.transform = `translateX(${offset}%)`;
    
    let indicatorIdx = detailCarouselIndex - 1;
    if (indicatorIdx < 0) indicatorIdx = detailCarouselCount - 1;
    if (indicatorIdx >= detailCarouselCount) indicatorIdx = 0;
    
    updateIndicators(indicatorIdx);
    updateCartButton();
    const activeSlide = slides[detailCarouselIndex];
    if (activeSlide) {
      const area = activeSlide.querySelector('.detail-scroll-area');
      if (area) area.scrollTop = 0;
    }
  }

  function showDetailSlide(i, options = {}) {
    const instant = !!options.instant;
    if (!detailCardsContainer) return;
    if (isTransitioning && !instant) return;
    if (instant) {
      const prevTransition = detailCardsContainer.style.transition;
      detailCardsContainer.style.transition = 'none';
      detailCarouselIndex = i;
      updateDetailVisuals();
      detailCardsContainer.offsetHeight;
      detailCardsContainer.style.transition = prevTransition || '';
      isTransitioning = false;
      return;
    }
    isTransitioning = true;
    detailCarouselIndex = i;
    updateDetailVisuals();
  }

  function onDetailTouchStart(e) { detailTouchStartX = e.changedTouches[0].screenX; }
  function onDetailTouchEnd(e) {
    const x = e.changedTouches[0].screenX;
    if (x < detailTouchStartX - 40) showDetailSlide(detailCarouselIndex + 1);
    if (x > detailTouchStartX + 40) showDetailSlide(detailCarouselIndex - 1);
  }

  function detailCarouselKeydown(e) {
    if (isTransitioning) return;
    if (e.key === 'ArrowLeft') showDetailSlide(detailCarouselIndex - 1);
    if (e.key === 'ArrowRight') showDetailSlide(detailCarouselIndex + 1);
    if (e.key === 'Escape') closeDetail();
  }

  function createIndicators(count) {
    const existing = document.querySelector('.detail-indicators');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.className = 'detail-indicators';
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'dot';
      if (i === 0) d.classList.add('active');
      d.onclick = () => showDetailSlide(i + 1);
      wrap.appendChild(d);
    }
    detailPanel.appendChild(wrap);
  }

  function updateIndicators(idx) {
    const dots = document.querySelectorAll('.detail-indicators .dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  if (detailBackdrop) detailBackdrop.onclick = closeDetail;
  if (priceSheetBackdrop) priceSheetBackdrop.onclick = closePriceSheet;

  window.applyPageSpecificTranslations = async (lang, translations) => {
    if (isMobileViewport()) {
      ensureMobileServicesRendered(lang);
      if (window.markComponentLoaded) window.markComponentLoaded('services-cards');
    } else {
      ensureDesktopServicesRendered(lang, true);
      ensureMobileServicesRendered(lang);
    }
    if (openDetailIndex !== null) openDetail(openDetailIndex);
    consumeDeepLink(lang);
  };

  function initialRender() {
    const lang = window.getSavedLang() || 'fr';
    lastViewportMode = isMobileViewport() ? 'mobile' : 'desktop';
    if (window.markPageReady) window.markPageReady(['services-cards']);
    pendingDeepLink = parseServiceDeepLink();
    if (isMobileViewport()) {
      ensureMobileServicesRendered(lang);
      if (window.markComponentLoaded) window.markComponentLoaded('services-cards');
    } else {
      ensureDesktopServicesRendered(lang, false);
      ensureMobileServicesRendered(lang);
    }
    consumeDeepLink(lang);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialRender);
  else initialRender();
  bindViewportModeWatcher();

})();

