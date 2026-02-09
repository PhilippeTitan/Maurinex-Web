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
  let detailCarouselIndex = 1; // Start at first real slide (clones handled)
  let detailCarouselCount = 0;
  let detailCardsContainer = null;
  let detailTouchStartX = 0;
  let isTransitioning = false;
  
  let isInitialRenderDone = false;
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
    const container = document.querySelector('.cards-container');
    if (!container) return;
    
    const currentCards = Array.from(container.querySelectorAll('.service-card'));
    currentCards.forEach((card, i) => {
      card.setAttribute('tabindex', '0');
      card.style.cursor = 'pointer';
      // OVERWRITE existing listeners
      card.onclick = (e) => {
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
    if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex === index) {
      closeDetail();
    } else {
      // SEAMLESS JUMP: Update parent carousel visuals to match selection
      currentIndex = index;
      updateCards();
      openDetail(index);
    }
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
    detailPanel.classList.add('active');
    detailPanel.style.pointerEvents = 'auto';
    if (detailBackdrop) detailBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Reset Transition State
    isTransitioning = false;
    initDetailCarouselLogic();

    detailPanel.setAttribute('aria-hidden', 'false');
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
  }

  function closeDetail() {
    if (!detailPanel) return;
    
    openDetailIndex = null;
    isTransitioning = false; 

    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
    detailPanel.style.pointerEvents = 'none';
    detailPanel.setAttribute('aria-hidden', 'true');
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

      art.innerHTML = `
        ${badgeHtml}
        <div class="detail-scroll-area">
            <div class="detail-category-header">${categoryTitle || ''}</div>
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
    
    let indicatorIdx = detailCarouselIndex - 1;
    if (indicatorIdx < 0) indicatorIdx = detailCarouselCount - 1;
    if (indicatorIdx >= detailCarouselCount) indicatorIdx = 0;
    
    updateIndicators(indicatorIdx);
    updateCartButton();
  }

  function showDetailSlide(i) {
    if (isTransitioning) return;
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
