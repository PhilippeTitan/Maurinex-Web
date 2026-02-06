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
  const previouslyFocused = { el: null };
  const panelFocusableSelector = 'a[href], area[href], input, select, textarea, button, [tabindex]';
  const savedTabIndices = new Map();
  let detailCarouselIndex = 0;
  let detailCarouselCount = 0;
  let detailCardsContainer = null;
  let detailTouchStartX = 0;
  
  let isInitialRenderDone = false;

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
    // FIX STATIC CARD ISSUE: Don't clone if we just cleared the container
    // Instead, find current cards and attach listeners directly
    const currentCards = Array.from(document.querySelectorAll('.service-card'));
    currentCards.forEach((card, i) => {
      card.setAttribute('tabindex', '0');
      card.style.cursor = 'pointer';
      
      // Remove old listener if any (by replacing with clone only once if needed, 
      // but since we clear innerHTML in renderServiceCards, these are fresh)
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
  }

  function prevCard(source = 'key') {
    if (!cards.length) return;
    currentIndex = (currentIndex - 1 + totalCards) % totalCards;
    updateCards();
  }

  document.addEventListener('keydown', (e) => {
    if (detailPanel && detailPanel.classList.contains('active')) return; 
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); }
  });

  async function openDetail(index) {
    if (!detailPanel) return;
    const currentLang = window.getSavedLang() || 'fr';
    const langBucket = window.MaurinexTranslations.serviceDetails[currentLang];
    const data = (langBucket && langBucket[index]) || null;
    if (!data) return;

    detailTitle.textContent = data.title;
    detailContent.innerHTML = renderDetailCardsFromData(data.services);
    
    detailPanel.classList.add('active');
    if (detailBackdrop) detailBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';

    initDetailCarousel();

    detailPanel.setAttribute('aria-hidden', 'false');
    openDetailIndex = index;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
  }

  function closeDetail() {
    if (!detailPanel) return;
    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
    document.body.style.overflow = '';

    const ind = detailPanel.querySelector('.detail-indicators');
    if(ind) ind.remove();

    openDetailIndex = null;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'false');
  }
  window.closeDetail = closeDetail;

  function initDetailCarousel() {
    destroyDetailCarousel();
    detailCardsContainer = document.querySelector('.detail-cards-track');
    if (!detailCardsContainer) return;
    
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length;
    detailCarouselIndex = 0;

    createIndicators(detailCarouselCount);
    updateDetailVisuals();

    detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, { passive: true });
    detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, { passive: true });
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

      // JSON stringify the price ranges for the onclick handler
      const priceJson = JSON.stringify(card.priceRanges || []);
      const titleEscaped = serviceName.replace(/'/g, "\\'");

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
            <!-- HEXAGON SHOPPING CART -->
            <div class="hex-cart-btn">
                <div class="hex-icon" onclick="openPriceSheet('${titleEscaped}', ${priceJson.replace(/"/g, '&quot;')})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                </div>
            </div>
            <div class="item-selected-check ${window.cart && window.cart.has(serviceName) ? 'visible' : ''}">✓</div>
        </div>
      `;
      wrap.appendChild(art);
    });
    return wrap.outerHTML;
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

  function destroyDetailCarousel() {
    detailCardsContainer = null;
  }

  function updateDetailVisuals() {
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    slides.forEach((slide, index) => {
      slide.classList.toggle('active', index === detailCarouselIndex);
    });
    const offset = -(detailCarouselIndex * 100);
    detailCardsContainer.style.transform = `translateX(${offset}%)`;
    updateIndicators(detailCarouselIndex);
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