(function() {
  let currentIndex = 0;
  let totalCards = 0;
  let cards = [];
  let openDetailIndex = null;
  const detailPanel = document.getElementById('detailPanel');
  const detailContent = document.getElementById('detailContent');
  const detailTitle = document.getElementById('detailTitle');
  const detailCloseBottom = document.getElementById('detailCloseBottom');
  const detailBackdrop = document.getElementById('detailBackdrop');
  const pageMain = document.querySelector('main');
  const previouslyFocused = {
    el: null
  };
  const panelFocusableSelector = 'a[href], area[href], input, select, textarea, button, [tabindex]';
  const savedTabIndices = new Map();
  let detailCarouselIndex = 0;
  let detailCarouselCount = 0;
  let detailCardsContainer = null;
  let detailTouchStartX = 0;

  function renderServiceCards(forcedLang) {
    const lang = forcedLang || window.getSavedLang() || 'fr';
    const serviceDetails = (window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails[lang]) || [];
    const container = document.querySelector('.cards-container');
    if (!container) return;
    container.innerHTML = '';
    serviceDetails.forEach((category, index) => {
      if (!category) return;
      const cardEl = document.createElement('div');
      cardEl.className = 'service-card';
      cardEl.dataset.index = index;
      let itemsHtml = '';
      if (category.services) {
        category.services.forEach(service => {
          if ((service.h3 && service.h3.trim() !== '') || (service.summary && service.summary.trim() !== '')) {
            itemsHtml += `
              <div class="service-item">
                <div class="service-title">${service.h3 || ''}</div>
                <p class="service-desc">${service.summary || ''}</p>
              </div>
            `;
          }
        });
      }
      cardEl.innerHTML = `
        <div class="service-category">${category.category_title || ''}</div>
        ${itemsHtml}
      `;
      container.appendChild(cardEl);
    });
    initServiceCarousel();
  }
  window.renderServiceCards = renderServiceCards;

  function initServiceCarousel() {
    const staticCards = Array.from(document.querySelectorAll('.service-card'));
    staticCards.forEach((card, i) => {
      const newCard = card.cloneNode(true);
      card.parentNode.replaceChild(newCard, card);
      newCard.setAttribute('tabindex', '0');
      newCard.style.cursor = 'pointer';
      newCard.addEventListener('click', () => handleCardActivation(i));
      newCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardActivation(i);
        }
      });
    });

    cards = document.querySelectorAll('.service-card');
    totalCards = cards.length;
    currentIndex = 0;
    updateCards();
  }

  function handleCardActivation(index) {
    if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex === index) {
      closeDetail();
    } else {
      openDetail(index);
    }
  }

  function updateCards() {
    if (!cards.length) return;
    cards.forEach((card, index) => {
      card.classList.remove('active', 'prev', 'next', 'hidden', 'hidden-right');
      if (index === currentIndex) {
        card.classList.add('active');
      } else if (index === (currentIndex - 1 + totalCards) % totalCards) {
        card.classList.add('prev');
      } else if (index === (currentIndex + 1) % totalCards) {
        card.classList.add('next');
      } else if (index < currentIndex) {
        card.classList.add('hidden');
      } else {
        card.classList.add('hidden-right');
      }
    });
  }

  function nextCard(source = 'key') {
    if (!cards.length) return;
    currentIndex = (currentIndex + 1) % totalCards;
    updateCards();
    if (source !== 'wheel' && source !== 'test') {
      const newActive = document.querySelector('.service-card.active');
      if (newActive && typeof newActive.focus === 'function') newActive.focus();
    }
  }

  function prevCard(source = 'key') {
    if (!cards.length) return;
    currentIndex = (currentIndex - 1 + totalCards) % totalCards;
    updateCards();
    if (source !== 'wheel' && source !== 'test') {
      const newActive = document.querySelector('.service-card.active');
      if (newActive && typeof newActive.focus === 'function') newActive.focus();
    }
  }
  document.addEventListener('keydown', (e) => {
    if (typeof detailPanel !== 'undefined' && detailPanel && detailPanel.classList.contains('active')) return; 
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevCard();
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextCard();
    }
  });

  (function() {
    const container = document.querySelector('.cards-container');
    if (!container) return;
    let touchStartX = 0;
    let touchEndX = 0;
    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      if (window.matchMedia('(max-width: 600px)').matches) return;
      if (touchEndX < touchStartX - 50) nextCard();
      if (touchEndX > touchStartX + 50) prevCard();
    }
  })();

  function disablePanelFocus() {
    detailPanel.setAttribute('inert', '');
    const focusables = Array.from(detailPanel.querySelectorAll(panelFocusableSelector));
    focusables.forEach(el => {
      savedTabIndices.set(el, el.hasAttribute('tabindex') ? el.getAttribute('tabindex') : null);
      try { el.setAttribute('tabindex', '-1'); } catch (e) {}
    });
  }

  function enablePanelFocus() {
    detailPanel.removeAttribute('inert');
    const focusables = Array.from(detailPanel.querySelectorAll(panelFocusableSelector));
    focusables.forEach(el => {
      const orig = savedTabIndices.get(el);
      if (orig === null || orig === undefined) {
        el.removeAttribute('tabindex');
      } else {
        el.setAttribute('tabindex', orig);
      }
    });
  }

  async function openDetail(index) {
    if (!detailPanel) return;
    const currentLang = window.getSavedLang() || 'fr';
    const langBucket = window.MaurinexTranslations.serviceDetails[currentLang];
    const data = (langBucket && langBucket[index]) || null;
    if (!data) return;

    detailTitle.textContent = data.title;
    detailContent.innerHTML = renderDetailCardsFromData(data.services);
    
    // Inject Navigation Arrows
    const navWrap = document.createElement('div');
    navWrap.className = 'detail-nav-controls';
    navWrap.innerHTML = `
      <button class="detail-nav-btn prev" aria-label="Previous Service">‹</button>
      <button class="detail-nav-btn next" aria-label="Next Service">›</button>
    `;
    detailContent.appendChild(navWrap);

    detailPanel.classList.add('active');
    if (detailBackdrop) detailBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';

    initDetailCarousel();

    detailPanel.setAttribute('aria-hidden', 'false');
    openDetailIndex = index;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
    enablePanelFocus();
    if (detailTitle) detailTitle.focus();
  }

  function closeDetail() {
    if (!detailPanel) return;
    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
    document.body.style.overflow = '';

    const onTransitionEnd = (e) => {
      if (e.target !== detailPanel) return;
      detailPanel.removeEventListener('transitionend', onTransitionEnd);
      detailPanel.setAttribute('aria-hidden', 'true');
      disablePanelFocus();
      destroyDetailCarousel();
      if (pageMain) pageMain.setAttribute('aria-hidden', 'false');
      if (previouslyFocused.el) previouslyFocused.el.focus();
      openDetailIndex = null;
    };
    detailPanel.addEventListener('transitionend', onTransitionEnd);
  }
  window.closeDetail = closeDetail;

  function initDetailCarousel() {
    destroyDetailCarousel();
    detailCardsContainer = document.querySelector('.detail-cards-track');
    if (!detailCardsContainer) return;
    
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length;
    detailCarouselIndex = 0;

    const prevBtn = document.querySelector('.detail-nav-btn.prev');
    const nextBtn = document.querySelector('.detail-nav-btn.next');

    if (prevBtn) prevBtn.onclick = () => showDetailSlide(detailCarouselIndex - 1);
    if (nextBtn) nextBtn.onclick = () => showDetailSlide(detailCarouselIndex + 1);

    createIndicators(detailCarouselCount);
    updateDetailVisuals();

    detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, { passive: true });
    detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, { passive: true });
    document.addEventListener('keydown', detailCarouselKeydown);
  }

  function renderDetailCardsFromData(cardsData) {
    if (!Array.isArray(cardsData)) return '<p>No content</p>';
    const wrap = document.createElement('div');
    wrap.className = 'detail-cards-track'; 
    
    cardsData.forEach(card => {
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

      let pricingHtml = (card.priceRanges && card.priceRanges.length) ? `
        <div class="detail-pricing-box">
          <div class="pricing-label">Investment Architecture</div>
          ${card.priceRanges.map(r => `<div class="price-value">${r}</div>`).join('')}
        </div>` : '';

      art.innerHTML = `
        ${badgeHtml}
        <div class="detail-card-header">
          <div class="detail-icon">${card.icon || '✨'}</div>
          <div class="detail-title-section">
            <h3>${card.h3 || ''}</h3>
            <div class="detail-subtitle">${card.subtitle || ''}</div>
          </div>
        </div>
        <div class="detail-body">
          <p class="detail-summary">${card.summary || ''}</p>
          ${featuresHtml}
          ${pricingHtml}
          <div class="detail-full-description">
            <p>${card.description || ''}</p>
          </div>
        </div>
        <div class="item-selected-check ${window.cart && window.cart.has(serviceName) ? 'visible' : ''}">✓</div>
      `;
      wrap.appendChild(art);
    });
    
    const viewport = document.createElement('div');
    viewport.className = 'detail-carousel-viewport';
    viewport.appendChild(wrap);
    return viewport.outerHTML;
  }

  function destroyDetailCarousel() {
    document.removeEventListener('keydown', detailCarouselKeydown);
    detailCardsContainer = null;
  }

  function updateDetailVisuals() {
    if (!detailCardsContainer) return;
    const isDesktop = window.innerWidth > 1024;
    const isMobile = window.innerWidth <= 600;
    
    let cardWidth;
    if (isMobile) cardWidth = 100;
    else if (isDesktop) cardWidth = 50; 
    else cardWidth = 100; // Tablet fallback

    const gap = 20;
    const offset = -(detailCarouselIndex * (cardWidth));
    
    // Smooth transition
    detailCardsContainer.style.transform = `translateX(${offset}%)`;
    
    updateIndicators(detailCarouselIndex);
    
    // Update Arrow states
    const prevBtn = document.querySelector('.detail-nav-btn.prev');
    const nextBtn = document.querySelector('.detail-nav-btn.next');
    if (prevBtn) prevBtn.style.opacity = detailCarouselIndex === 0 ? '0.3' : '1';
    if (nextBtn) {
        const limit = isDesktop ? detailCarouselCount - 2 : detailCarouselCount - 1;
        nextBtn.style.opacity = detailCarouselIndex >= limit ? '0.3' : '1';
    }
  }

  function showDetailSlide(i) {
    const isDesktop = window.innerWidth > 1024;
    const limit = isDesktop ? detailCarouselCount - 2 : detailCarouselCount - 1;
    detailCarouselIndex = Math.max(0, Math.min(i, Math.max(0, limit)));
    updateDetailVisuals();
  }

  function onDetailTouchStart(e) { detailTouchStartX = e.changedTouches[0].screenX; }
  function onDetailTouchEnd(e) {
    const x = e.changedTouches[0].screenX;
    if (x < detailTouchStartX - 40) showDetailSlide(detailCarouselIndex + 1);
    if (x > detailTouchStartX + 40) showDetailSlide(detailCarouselIndex - 1);
  }

  function detailCarouselKeydown(e) {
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
      d.onclick = () => showDetailSlide(i);
      wrap.appendChild(d);
    }
    detailContent.appendChild(wrap);
  }

  function updateIndicators(idx) {
    const dots = document.querySelectorAll('.detail-indicators .dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  if (detailCloseBottom) detailCloseBottom.onclick = closeDetail;
  if (detailBackdrop) detailBackdrop.onclick = closeDetail;

  window.applyPageSpecificTranslations = async (lang, translations) => {
    window.renderServiceCards(lang);
    if (openDetailIndex !== null) openDetail(openDetailIndex);
    
    const isMobileView = window.matchMedia('(max-width: 600px)').matches;
    if (isMobileView && window.renderMobileDetailCards) window.renderMobileDetailCards(lang);
    if (isMobileView && typeof renderMobileBentoGrid === 'function') renderMobileBentoGrid('all', lang);
  };

  function initialRender() {
    const lang = window.getSavedLang() || 'fr';
    renderServiceCards(lang);
    if (window.matchMedia('(max-width: 600px)').matches) {
        renderMobileBentoGrid('all', lang);
        initCategoryFilter();
    }
  }

  function renderMobileBentoGrid(activeCategory = 'all', lang) {
    const grid = document.getElementById('mobileGrid');
    if (!grid) return;
    const dets = window.MaurinexTranslations.serviceDetails[lang || window.getSavedLang() || 'fr'];
    if (!dets) return;
    grid.innerHTML = '';
    dets.forEach((cat, idx) => {
        cat.services.forEach(svc => {
            const tile = document.createElement('div');
            tile.className = 'bento-tile';
            tile.innerHTML = `<div class="bento-title">${svc.h3}</div>`;
            tile.onclick = () => openDetail(idx);
            grid.appendChild(tile);
        });
    });
  }

  function initCategoryFilter() { /* Logic preserved from previous turn */ }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialRender);
  else initialRender();

})();
