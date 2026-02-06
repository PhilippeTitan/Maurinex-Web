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
  const priceSheetContent = document.getElementById('priceSheetContent');
  const priceSheetBackdrop = document.getElementById('priceSheetBackdrop');

  const pageMain = document.querySelector('main');
  let detailCarouselIndex = 0;
  let detailCarouselCount = 0;
  let detailCardsContainer = null;
  let detailTouchStartX = 0;
  
  let isInitialRenderDone = false;
  // Store the pricing data for all slides in the current detail view
  let currentSlideData = [];

  function renderServiceCards(forcedLang) {
    if (isInitialRenderDone && !forcedLang) return;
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
    
    isInitialRenderDone = true;
    initServiceCarousel();
    if (window.markComponentLoaded) window.markComponentLoaded('services-cards');
  }
  window.renderServiceCards = renderServiceCards;

  function initServiceCarousel() {
    const currentCards = Array.from(document.querySelectorAll('.service-card'));
    currentCards.forEach((card, i) => {
      card.setAttribute('tabindex', '0');
      card.style.cursor = 'pointer';
      card.onclick = () => handleCardActivation(i);
      card.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardActivation(i);
        }
      };
    });
    cards = currentCards;
    totalCards = cards.length;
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
      if (index === currentIndex) card.classList.add('active');
      else if (index === (currentIndex - 1 + totalCards) % totalCards) card.classList.add('prev');
      else if (index === (currentIndex + 1) % totalCards) card.classList.add('next');
      else if (index < currentIndex) card.classList.add('hidden');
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

    detailTitle.textContent = data.title;
    // Store data for dynamic cart updates
    currentSlideData = data.services || [];
    
    detailContent.innerHTML = renderDetailCardsFromData(data.services);
    
    let cartBtn = document.getElementById('persistentCartBtn');
    if (!cartBtn) {
        cartBtn = document.createElement('div');
        cartBtn.id = 'persistentCartBtn';
        cartBtn.className = 'hex-cart-btn';
        cartBtn.innerHTML = `
            <div class="hex-icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
            </div>
        `;
        detailPanel.appendChild(cartBtn);
    }
    
    detailPanel.classList.add('active');
    if (detailBackdrop) detailBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';

    initDetailCarouselLogic();

    detailPanel.setAttribute('aria-hidden', 'false');
    openDetailIndex = index;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
  }

  function closeDetail() {
    if (!detailPanel) return;
    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
    document.body.style.overflow = '';
    
    // Cleanup indicators and cart
    const ind = detailPanel.querySelector('.detail-indicators');
    if(ind) ind.remove();
    const cart = document.getElementById('persistentCartBtn');
    if(cart) cart.remove();

    openDetailIndex = null;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'false');
    document.removeEventListener('keydown', detailCarouselKeydown);
  }
  window.closeDetail = closeDetail;

  function initDetailCarouselLogic() {
    detailCardsContainer = document.querySelector('.detail-cards-track');
    if (!detailCardsContainer) return;
    
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length;
    detailCarouselIndex = 0;

    createIndicators(detailCarouselCount);
    updateDetailVisuals(); // This will also update the cart button

    detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, { passive: true });
    detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, { passive: true });
    document.addEventListener('keydown', detailCarouselKeydown);
  }

  function renderDetailCardsFromData(cardsData) {
    if (!Array.isArray(cardsData)) return '<p>No content</p>';
    const wrap = document.createElement('div');
    wrap.className = 'detail-cards-track'; 
    
    cardsData.forEach((card, idx) => {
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

      art.innerHTML = `
        ${badgeHtml}
        <div class="detail-scroll-area">
            <div class="detail-card-header">
                <div class="detail-icon">${card.icon || '✨'}</div>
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
            <!-- Indicators will live here via absolute positioning in CSS or JS append -->
            <div class="item-selected-check ${window.cart && window.cart.has(serviceName) ? 'visible' : ''}">✓</div>
        </div>
      `;
      wrap.appendChild(art);
    });
    return wrap.outerHTML;
  }

  // Update the single persistent cart button based on current slide index
  function updateCartButton() {
    const cartBtn = document.getElementById('persistentCartBtn');
    if (!cartBtn || !currentSlideData[detailCarouselIndex]) return;

    const data = currentSlideData[detailCarouselIndex];
    const serviceName = data.h3 || data.title || 'Service';
    const prices = data.priceRanges || [];
    
    // Attach new click handler with current data
    // We use a closure here to capture current state
    cartBtn.onclick = () => {
        openPriceSheet(serviceName, prices);
    };
  }

  window.openPriceSheet = function(title, prices) {
    if (!priceSheet) return;
    priceSheetTitle.textContent = title;
    priceSheetContent.innerHTML = (prices && prices.length) 
        ? prices.map(p => `<div class="price-value">${p}</div>`).join('')
        : '<p>Standard Pricing Architecture Applies</p>';
    priceSheet.classList.add('active');
    if (priceSheetBackdrop) priceSheetBackdrop.classList.add('active');
  };

  window.closePriceSheet = function() {
    if (priceSheet) priceSheet.classList.remove('active');
    if (priceSheetBackdrop) priceSheetBackdrop.classList.remove('active');
  };

  function updateDetailVisuals() {
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    slides.forEach((slide, index) => {
      slide.classList.toggle('active', index === detailCarouselIndex);
    });
    const offset = -(detailCarouselIndex * 100);
    detailCardsContainer.style.transform = `translateX(${offset}%)`;
    
    updateIndicators(detailCarouselIndex);
    updateCartButton(); // Sync cart button data
  }

  function showDetailSlide(i) {
    const limit = detailCarouselCount - 1;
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
    detailPanel.appendChild(wrap);
  }

  function updateIndicators(idx) {
    const dots = document.querySelectorAll('.detail-indicators .dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  if (detailBackdrop) detailBackdrop.onclick = closeDetail;
  if (priceSheetBackdrop) priceSheetBackdrop.onclick = closePriceSheet;

  window.applyPageSpecificTranslations = async (lang, translations) => {
    window.renderServiceCards(lang);
    if (openDetailIndex !== null) openDetail(openDetailIndex);
  };

  function initialRender() {
    const lang = window.getSavedLang() || 'fr';
    if (window.markPageReady) window.markPageReady(['services-cards']);
    renderServiceCards(lang);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialRender);
  else initialRender();

})();