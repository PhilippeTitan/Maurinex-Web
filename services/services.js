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
    // First, replace the static cards with interactive clones to attach listeners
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

    // NOW, query for the live, interactive cards
    cards = document.querySelectorAll('.service-card');
    totalCards = cards.length;
    currentIndex = 0;
    
    // And finally, apply the initial classes to the live cards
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
    if (typeof detailPanel !== 'undefined' && detailPanel && detailPanel.classList.contains('active') && detailCarouselCount > 0) return;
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
    if (true) {
      container.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, {
        passive: true
      });
      container.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, {
        passive: true
      });
    }

    function handleSwipe() {
      if (window.matchMedia('(max-width: 600px)').matches) return;
      if (touchEndX < touchStartX - 50) nextCard();
      if (touchEndX > touchStartX + 50) prevCard();
    }
    window.handleSwipe = handleSwipe;
  })();

  function disablePanelFocus() {
    detailPanel.setAttribute('inert', '');
    const focusables = Array.from(detailPanel.querySelectorAll(panelFocusableSelector));
    focusables.forEach(el => {
      savedTabIndices.set(el, el.hasAttribute('tabindex') ? el.getAttribute('tabindex') : null);
      try {
        el.setAttribute('tabindex', '-1');
      } catch (e) {}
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
    if (!data) {
      console.warn('No detail data for index', index, 'lang', currentLang);
      const detailTitleFallback = document.getElementById('detailTitle');
      const detailContentFallback = document.getElementById('detailContent');
      if (detailTitleFallback) detailTitleFallback.textContent = 'Details';
      if (detailContentFallback) detailContentFallback.innerHTML = '<p>No details available.</p>';
      detailPanel.classList.add('active');
      if (detailBackdrop) detailBackdrop.classList.add('active');
      detailPanel.setAttribute('aria-hidden', 'false');
      openDetailIndex = index;
      if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
      enablePanelFocus();
      return;
    }
    const heroIcon = detailPanel.querySelector('.detail-hero-icon');
    if (heroIcon) {
      heroIcon.textContent = data.icon;
    } else {
      const heroIconEl = document.createElement('div');
      heroIconEl.className = 'detail-hero-icon';
      heroIconEl.textContent = data.icon;
      detailPanel.querySelector('.detail-hero').insertBefore(heroIconEl, detailPanel.querySelector('.detail-hero h2'));
    }
    const heroSubtitle = detailPanel.querySelector('.detail-hero-subtitle');
    if (heroSubtitle) {
      heroSubtitle.textContent = data.subtitle;
    } else {
      const subtitleEl = document.createElement('div');
      subtitleEl.className = 'detail-hero-subtitle';
      subtitleEl.textContent = data.subtitle;
      detailPanel.querySelector('.detail-hero').appendChild(subtitleEl);
    }
    const heroDescription = detailPanel.querySelector('.detail-hero-description');
    if (heroDescription) {
      heroDescription.textContent = data.description;
    } else {
      const descEl = document.createElement('div');
      descEl.className = 'detail-hero-description';
      descEl.textContent = data.description;
      detailPanel.querySelector('.detail-hero').appendChild(descEl);
    }
    const detailFooter = detailPanel.querySelector('.detail-footer');
    
    // Tablet Navigation Button Injection (Restored from 13f066e)
    let tabletNextBtn = document.getElementById('tabletNextBtn');
    if (!tabletNextBtn && detailFooter) {
      tabletNextBtn = document.createElement('button');
      tabletNextBtn.id = 'tabletNextBtn';
      tabletNextBtn.className = 'tablet-next-btn';
      tabletNextBtn.innerHTML = 'Next <span>&rarr;</span>';
      tabletNextBtn.setAttribute('aria-label', 'Next Service');
      tabletNextBtn.onclick = (e) => {
        e.preventDefault();
        nextDetailSlide();
      };
      // Insert before the Close button
      if (detailCloseBottom) {
        detailFooter.insertBefore(tabletNextBtn, detailCloseBottom);
      } else {
        detailFooter.appendChild(tabletNextBtn);
      }
    }

    detailTitle.textContent = data.title;
    detailContent.innerHTML = renderDetailCardsFromData(data.services);
    detailPanel.classList.add('active');
    if (detailBackdrop) detailBackdrop.classList.add('active');
    // Lock Body Scroll
    document.body.style.overflow = 'hidden';
    
    try {
      initDetailCarousel();
    } catch (e) {}
    
    // Ensure Pricing Trigger is active and correctly parented
    updatePricingUI(document.querySelector('.detail-card.d-active'));

    detailPanel.setAttribute('aria-hidden', 'false');
    openDetailIndex = index;
    if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
    detailPanel.scrollTop = 0;
    const contentArea = detailPanel.querySelector('#detailContent');
    if (contentArea) contentArea.scrollTop = 0;
    enablePanelFocus();
    previouslyFocused.el = document.activeElement;
    if (detailTitle) {
      detailTitle.focus();
    }

    // --- DEBUG: Log Positions after panel is active ---
    setTimeout(() => {
      const container = document.querySelector('.detail-carousel-indicators');
      if (container) {
        const rect = container.getBoundingClientRect();
        const activeDot = container.querySelector('.dot.active');
        const dotRect = activeDot ? activeDot.getBoundingClientRect() : null;
        
        console.log("[DEBUG] INDICATORS SPAWNED:", {
          container: { top: rect.top, left: rect.left, width: rect.width },
          activeDot: dotRect ? { top: dotRect.top, left: dotRect.left } : "NOT FOUND"
        });
      } else {
        console.log("[DEBUG] INDICATORS CONTAINER NOT FOUND IN DOM");
      }
    }, 600); // Wait for transition
  }

  function closeDetail() {
    if (!detailPanel) return;
    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
    // Unlock Body Scroll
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
  window.closeDetail = closeDetail; // Expose for resize handler

  function initDetailCarousel() {
    destroyDetailCarousel();
    detailCardsContainer = document.querySelector('#detailContent .detail-cards');
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length;
    detailCarouselIndex = 0;
    if (window.matchMedia('(max-width: 600px)').matches) {
      slides.forEach(s => {
        s.classList.remove('d-active', 'd-prev', 'd-next', 'd-hidden');
        s.style.position = '';
        s.style.left = '';
        s.style.top = '';
        s.style.transform = '';
        s.style.opacity = '';
        s.style.pointerEvents = '';
        s.style.width = '100%';
        s.style.maxWidth = 'none';
        s.style.marginBottom = '0.75rem';
      });
      destroyIndicators();
      return;
    }
    if (!slides.length) return;
    slides.forEach(s => {
      s.style.removeProperty('position');
      s.style.removeProperty('left');
      s.style.removeProperty('top');
      s.style.removeProperty('transform');
      s.style.removeProperty('opacity');
    });
    slides.forEach(slide => {
      const nested = slide.querySelector('.nested-carousel');
      if (!nested) return;
      const nestedSlides = Array.from(nested.querySelectorAll('.nested-slide'));
      const count = nestedSlides.length || 1;
      slide.dataset.nestedCount = count;
      slide.dataset.nestedIndex = 0;
      if (count > 1) {
        slide.classList.add('has-nested');
        nestedSlides.forEach((ns, idx) => {
          ns.classList.remove('d-active', 'd-prev', 'd-next', 'd-hidden');
          if (idx === 0) ns.classList.add('d-active');
          else ns.classList.add('d-hidden');
        });
        const dots = Array.from(nested.querySelectorAll('.nested-carousel-indicators .dot'));
        dots.forEach((dot, i) => {
          dot.dataset.index = i;
          dot.addEventListener('click', (ev) => {
            ev.preventDefault();
            showNestedSlide(slide, i);
          });
        });
        nested.addEventListener('touchstart', (e) => {
          nested._touchStartX = e.changedTouches[0].screenX;
        }, {
          passive: true
        });
        nested.addEventListener('touchend', (e) => {
          const x = e.changedTouches[0].screenX;
          const start = nested._touchStartX || 0;
          if (x < start - 40) showNestedSlide(slide, Number(slide.dataset.nestedIndex || 0) + 1);
          if (x > start + 40) showNestedSlide(slide, Number(slide.dataset.nestedIndex || 0) - 1);
        }, {
          passive: true
        });
      }
    });
    createIndicators(detailCarouselCount);
    updateDetailVisuals();
    detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, {
      passive: true
    });
    detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, {
      passive: true
    });
    document.addEventListener('keydown', detailCarouselKeydown);
  }

  function renderDetailCardsFromData(cardsData) {
    if (!Array.isArray(cardsData)) return '<p>No content</p>';
    const wrap = document.createElement('div');
    wrap.className = 'detail-cards';
    cardsData.forEach(card => {
      const art = document.createElement('article');
      art.className = 'detail-card';
      
      // Store price info in dataset for the floating box to grab
      if (card.priceRanges && card.priceRanges.length) {
        art.dataset.price = card.priceRanges.map(r => `<div class="price-range">${r}</div>`).join('');
      } else {
        art.dataset.price = '';
      }

      const header = document.createElement('div');
      header.className = 'detail-card-header';
      const icon = document.createElement('div');
      icon.className = 'detail-icon';
      icon.textContent = card.icon || '';
      const titleSection = document.createElement('div');
      titleSection.className = 'detail-title-section';
      const h3 = document.createElement('h3');
      h3.textContent = card.h3 || '';
      const sub = document.createElement('div');
      sub.className = 'detail-subtitle';
      sub.textContent = card.subtitle || '';
      titleSection.appendChild(h3);
      if (card.subtitle) titleSection.appendChild(sub);
      
      const serviceName = card.h3 || card.title || 'Service';
      art.dataset.id = serviceName;
      
      header.appendChild(icon);
      header.appendChild(titleSection);

      if (card.badge) {
        const b = document.createElement('div');
        b.className = 'detail-badge';
        b.textContent = card.badge;
        header.appendChild(b);
      }
      art.appendChild(header);

      // START DETAIL BODY WRAPPER
      const detailBody = document.createElement('div');
      detailBody.className = 'detail-body';

      if (card.description) {
        const p = document.createElement('p');
        p.textContent = card.description;
        detailBody.appendChild(p);
      }
      if (card.features && card.features.length) {
        const fwrap = document.createElement('div');
        fwrap.className = 'detail-features';
        card.features.forEach(f => {
          const s = document.createElement('span');
          s.className = 'detail-tag';
          s.textContent = f;
          fwrap.appendChild(s);
        });
        detailBody.appendChild(fwrap);
      }
      if (card.pages && card.pages.length) {
        const nested = document.createElement('div');
        nested.className = 'nested-carousel';
        const sections = [];
        const introNodes = [];
        card.pages.forEach(page => {
          if (page.type === 'h4') {
            const sec = {
              nodes: []
            };
            const h = document.createElement('h4');
            h.textContent = page.text;
            sec.nodes.push(h);
            sections.push(sec);
          } else {
            let el;
            if (page.type === 'p') {
              el = document.createElement('p');
              el.textContent = page.text;
            } else if (page.type === 'div') {
              el = document.createElement('div');
              if (page.class) el.className = page.class;
              el.textContent = page.text;
            } else {
              el = document.createElement('div');
              el.textContent = page.text || '';
            }
            if (sections.length === 0) introNodes.push(el);
            else sections[sections.length - 1].nodes.push(el);
          }
        });
        if (sections.length > 0) {
          if (introNodes.length) sections[0].nodes = introNodes.concat(sections[0].nodes);
        } else {
          sections.push({
            nodes: introNodes.length ? introNodes : card.pages.map(p => {
              const el = document.createElement('div');
              el.textContent = p.text || '';
              return el;
            })
          });
        }
        sections.forEach(sec => {
          const slideDiv = document.createElement('div');
          slideDiv.className = 'nested-slide';
          sec.nodes.forEach(n => slideDiv.appendChild(n));
          nested.appendChild(slideDiv);
        });
        const inds = document.createElement('div');
        inds.className = 'nested-carousel-indicators';
        for (let i = 0; i < sections.length; i++) {
          const d = document.createElement('div');
          d.className = 'dot';
          if (i === 0) d.classList.add('active');
          d.dataset.index = i;
          inds.appendChild(d);
        }
        nested.appendChild(inds);
        detailBody.appendChild(nested);
        const pagesCount = Math.max(1, sections.length);
        art.dataset.nestedCount = pagesCount;
        art.dataset.nestedIndex = 0;
        if (pagesCount > 1) art.classList.add('has-nested');
      }
      
      art.appendChild(detailBody);

      // Selected Indicator (Golden Check)
      const check = document.createElement('div');
      check.className = 'item-selected-check';
      check.innerHTML = '✓';
      const isAdded = window.cart && window.cart.has(serviceName);
      if (isAdded) check.classList.add('visible');
      art.appendChild(check);

      // PHASE 1: Inline Pricing Button (Shown only on Mobile via CSS)
      if (card.priceRanges && card.priceRanges.length) {
        const priceBtn = document.createElement('button');
        priceBtn.className = 'inline-price-trigger';
        priceBtn.innerHTML = '<span>Pricing & Terms</span> <span>&rsaquo;</span>';
        priceBtn.setAttribute('onclick', 'window.handleInlinePriceClick(this)');
        art.appendChild(priceBtn);
      }

      wrap.appendChild(art);
    });
    return wrap.outerHTML;
  }

  function destroyDetailCarousel() {
    if (detailCardsContainer) {
      detailCardsContainer.removeEventListener('touchstart', onDetailTouchStart);
      detailCardsContainer.removeEventListener('touchend', onDetailTouchEnd);
    }
    destroyIndicators();
    document.removeEventListener('keydown', detailCarouselKeydown);
    detailCardsContainer = null;
  }

  function updateDetailVisuals() {
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    slides.forEach((slide, index) => {
      slide.classList.remove('d-active', 'd-prev', 'd-next', 'd-hidden');
      if (index === detailCarouselIndex) {
        slide.classList.add('d-active');
        // UPDATE PRICING ARCHITECTURE (Phase 1)
        updatePricingUI(slide);
      } else if (index === (detailCarouselIndex - 1 + detailCarouselCount) % detailCarouselCount) {
        slide.classList.add('d-prev');
      } else if (index === (detailCarouselIndex + 1) % detailCarouselCount) {
        if (detailCarouselCount === 2) {
          slide.classList.remove('d-prev');
          slide.classList.add('d-next');
        } else {
          slide.classList.add('d-next');
        }
      } else {
        slide.classList.add('d-hidden');
      }
    });
    updateIndicators(detailCarouselIndex);
  }

  function updatePricingUI(activeSlide) {
    const isMobile = window.matchMedia('(max-width: 600px)').matches;
    const isTablet = window.matchMedia('(min-width: 601px) and (max-width: 1024px)').matches;
    let triggerBtn = document.getElementById('priceTriggerBtn') || createPriceTrigger();
    
    // Pricing modal system is strictly for Desktop/Tablet (601px+)
    if (isMobile) {
      triggerBtn.classList.remove('visible');
      return;
    }

    const priceData = activeSlide?.dataset?.price; 
    const serviceName = activeSlide?.querySelector('h3')?.textContent || 'Service';
    const serviceIcon = activeSlide?.querySelector('.detail-icon')?.textContent || '✨';

    if (priceData && priceData.trim() !== '') {
      triggerBtn.innerHTML = `<span>Pricing & Terms</span> <span>&rsaquo;</span>`;
      triggerBtn.classList.add('visible');
      
      // DEKSTOP & TABLET CLICK LOGIC
      triggerBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPriceModal(serviceName, priceData, serviceIcon);
      };
    } else {
      triggerBtn.classList.remove('visible');
    }
  }

  function createPriceTrigger() {
    const btn = document.createElement('button');
    btn.id = 'priceTriggerBtn';
    btn.className = 'price-trigger-btn';
    btn.innerHTML = '<span>Pricing & Terms</span> <span>&rsaquo;</span>';
    const panel = document.querySelector('.detail-panel');
    if (panel) panel.appendChild(btn);
    return btn;
  }

  function openPriceModal(title, rawHtml, icon) {
    const modal = document.getElementById('priceModal');
    const backdrop = document.getElementById('priceModalBackdrop');
    const content = document.getElementById('priceModalContent');
    const modalTitle = document.getElementById('priceModalTitle');
    const footer = modal?.querySelector('.price-modal-footer');

    if (!modal || !content) return;

    modalTitle.textContent = title;
    content.innerHTML = parsePriceArchitecture(rawHtml);
    
    // Inject/Update Cart Button in Footer
    let cartBtn = document.getElementById('modalCartBtn');
    if (!cartBtn) {
      cartBtn = document.createElement('button');
      cartBtn.id = 'modalCartBtn';
      cartBtn.className = 'price-modal-close'; // Match style
      cartBtn.style.border = '1.5px solid #25d366'; // Green hint for add
      cartBtn.style.color = '#25d366';
      
      if (footer) footer.insertBefore(cartBtn, footer.firstChild);
    }
    
    const serviceName = title;
    const isAdded = window.cart && window.cart.has(serviceName);
    
    const updateBtnState = (added) => {
        if (added) {
            cartBtn.innerHTML = 'Remove';
            cartBtn.style.borderColor = '#ff4b4b'; // Red for remove
            cartBtn.style.color = '#ff4b4b';
            cartBtn.style.background = 'rgba(255, 75, 75, 0.1)';
        } else {
            cartBtn.innerHTML = 'Add to Cart';
            cartBtn.style.borderColor = '#25d366'; // Green for add
            cartBtn.style.color = '#25d366';
            cartBtn.style.background = 'transparent';
        }
    };
    
    updateBtnState(isAdded);
    cartBtn.dataset.id = serviceName;

    cartBtn.onclick = (e) => {
      if (window.cart) {
          // Extract first price if available
          const priceEl = content.querySelector('.price-card-val');
          const price = priceEl ? priceEl.textContent.trim() : null;
          
          const item = { 
              id: serviceName, 
              name: serviceName,
              price: price,
              icon: icon 
          };
          
          const wasAdded = window.cart.has(serviceName);
          
          if (!wasAdded) {
              window.cart.add(item);
              updateBtnState(true);
              // Close the modal as requested
              closePriceModal();
          } else {
              window.cart.remove(serviceName);
              updateBtnState(false);
          }
      }
    };

    modal.classList.add('active');
    backdrop.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  }
  window.openPriceModal = openPriceModal; // EXPOSE GLOBALLY

  function closePriceModal() {
    const modal = document.getElementById('priceModal');
    const backdrop = document.getElementById('priceModalBackdrop');
    if (!modal) return;
    modal.classList.remove('active');
    backdrop.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
  window.closePriceModal = closePriceModal; // EXPOSE GLOBALLY

  // Helper for Inline Mobile Clicks
  window.handleInlinePriceClick = function(btn) {
    const card = btn.closest('.detail-card');
    const priceData = card?.dataset?.price;
    const title = card?.querySelector('h3')?.textContent || 'Service';
    const icon = card?.querySelector('.detail-icon')?.textContent || '✨';
    if (priceData) window.openPriceModal(title, priceData, icon);
  };

  // PHASE 1: Smart Parser to categorize existing string data
  function parsePriceArchitecture(html) {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const ranges = Array.from(temp.querySelectorAll('.price-range')).map(el => el.textContent.trim());
    
    if (!ranges.length) return '<p>Pricing available upon request.</p>';

    return ranges.map(range => {
      let type = 'Standard Rate';
      let suffix = '';
      let value = range;

      // Logic to categorize strings
      if (range.toLowerCase().includes('/hr') || range.toLowerCase().includes('hour')) {
        type = 'Hourly Architecture';
        suffix = 'per professional hour';
        value = range.split('/')[0].trim();
      } else if (range.toLowerCase().includes('project') || range.toLowerCase().includes('base')) {
        type = 'Project Ecosystem';
        suffix = 'starting infrastructure cost';
      } else if (range.toLowerCase().includes('day')) {
        type = 'Full Day Directing';
        suffix = 'per 8-hour session';
      } else if (range.toLowerCase().includes('half')) {
        type = 'Half Day Session';
        suffix = 'per 4-hour session';
      }

      return `
        <div class="price-card">
          <div class="price-card-type">${type}</div>
          <div class="price-card-val">${value}</div>
          <div class="price-card-suffix">${suffix}</div>
        </div>
      `;
    }).join('');
  }

  // Attachment for close events
  document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.getElementById('priceModalClose');
    const backdrop = document.getElementById('priceModalBackdrop');
    if (closeBtn) closeBtn.onclick = closePriceModal;
    if (backdrop) backdrop.onclick = closePriceModal;
  });

  // Re-map the old function name to the new one for compatibility
  function updateFloatingPrice(priceHtml) {
    // This is now handled by updatePricingUI which is called from updateDetailVisuals
  }

  function showDetailSlide(i, source = 'key') {
    detailCarouselIndex = (i + detailCarouselCount) % detailCarouselCount;
    updateDetailVisuals();
    if (source !== 'wheel') {
      const dt = document.getElementById('detailTitle');
      if (dt) dt.focus();
    }
    try {
      const slides = Array.from(document.querySelectorAll('#detailContent .detail-card'));
      slides.forEach(s => {
        if (s.classList.contains('has-nested')) showNestedSlide(s, 0);
      });
    } catch (err) {}
  }

  function nextDetailSlide(source = 'key') {
    showDetailSlide(detailCarouselIndex + 1, source);
  }

  function prevDetailSlide(source = 'key') {
    showDetailSlide(detailCarouselIndex - 1, source);
  }

  function onDetailTouchStart(e) {
    detailTouchStartX = e.changedTouches[0].screenX;
  }

  function onDetailTouchEnd(e) {
    const x = e.changedTouches[0].screenX;
    if (x < detailTouchStartX - 40) nextDetailSlide();
    if (x > detailTouchStartX + 40) prevDetailSlide();
  }

  function showNestedSlide(card, index) {
    if (!card) return;
    const nested = card.querySelector('.nested-carousel');
    if (!nested) return;
    const slides = Array.from(nested.querySelectorAll('.nested-slide'));
    const count = slides.length || 1;
    index = (index + count) % count;
    card.dataset.nestedIndex = index;
    slides.forEach((s, i) => {
      s.classList.remove('d-active', 'd-prev', 'd-next', 'd-hidden');
      if (i === index) s.classList.add('d-active');
      else if (i === (index - 1 + count) % count) s.classList.add('d-prev');
      else if (i === (index + 1) % count) s.classList.add('d-next');
      else s.classList.add('d-hidden');
    });
    const dots = Array.from(nested.querySelectorAll('.nested-carousel-indicators .dot'));
    dots.forEach(d => d.classList.toggle('active', Number(d.dataset.index) === index));
  }

  function nextNestedSlide(card) {
    if (card) showNestedSlide(card, Number(card.dataset.nestedIndex || 0) + 1);
  }

  function prevNestedSlide(card) {
    if (card) showNestedSlide(card, Number(card.dataset.nestedIndex || 0) - 1);
  }

  function detailCarouselKeydown(e) {
    const panel = document.getElementById('detailPanel');
    if (!panel || !panel.classList.contains('active')) return;

    // NEW: Disable card switching if focus is inside the scrollable body
    if (document.activeElement && document.activeElement.closest('.detail-body')) {
        return; 
    }

    const activeSlide = document.querySelector('#detailContent .detail-card.d-active');
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && activeSlide && activeSlide.classList.contains('has-nested')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'ArrowDown') nextNestedSlide(activeSlide);
      else prevNestedSlide(activeSlide);
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      prevDetailSlide();
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      nextDetailSlide();
    }
  }

  function createIndicators(count) {
    destroyIndicators();
    if (count <= 1) return; // No need for single slide
    const wrap = document.createElement('div');
    wrap.className = 'detail-carousel-indicators';
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'dot';
      if (i === 0) d.classList.add('active');
      d.dataset.index = i;
      d.addEventListener('click', (e) => {
        e.stopPropagation();
        showDetailSlide(i);
      });
      wrap.appendChild(d);
    }
    const content = document.getElementById('detailContent');
    if (content) {
      content.appendChild(wrap);
      console.log("[DEBUG] createIndicators: Appended to #detailContent", wrap.getBoundingClientRect());
    } else {
      console.error("[DEBUG] createIndicators: #detailContent not found!");
    }
  }

  function destroyIndicators() {
    const existing = document.querySelectorAll('.detail-carousel-indicators');
    existing.forEach(e => e.remove());
  }

  function updateIndicators(idx) {
    const dots = document.querySelectorAll('.detail-carousel-indicators .dot');
    dots.forEach(d => {
      const isActive = Number(d.dataset.index) === idx;
      d.classList.toggle('active', isActive);
      
      if (isActive) {
        const dotRect = d.getBoundingClientRect();
        const parentRect = d.parentElement.getBoundingClientRect();
        console.log("[DEBUG] INDICATORS UPDATED:", {
          container: { top: parentRect.top, left: parentRect.left, width: parentRect.width },
          activeDot: { index: idx, top: dotRect.top, left: dotRect.left }
        });
      }
    });
  }
  if (detailCloseBottom) {
    detailCloseBottom.addEventListener('click', closeDetail);
  }
  if (detailBackdrop) {
    detailBackdrop.addEventListener('click', closeDetail);
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDetail();
    }
    if (e.key === 'Backspace') {
      const panel = document.getElementById('detailPanel');
      if (panel && panel.classList.contains('active')) {
        e.preventDefault();
        closeDetail();
      }
    }
  });
  if (detailPanel && detailPanel.getAttribute('aria-hidden') === 'true') {
    disablePanelFocus();
  }
  window.renderDetailCardsFromData = renderDetailCardsFromData;
  window.applyPageSpecificTranslations = async (lang, translations) => {
    // Force specific language for render
    window.renderServiceCards(lang);
    const detailPanel = document.getElementById('detailPanel');
    if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex !== null) {
      console.log("[applyPageSpecificTranslations] Refreshing detail panel for language '" + lang + "'");
      const detailTitleEl = document.getElementById('detailTitle');
      const detailContentEl = document.getElementById('detailContent');
      const dets = window.MaurinexTranslations.serviceDetails[lang];
      const item = (dets && dets[openDetailIndex]) || null;
      if (item) {
        const lookup = [translations && translations['detail.title.creative'], translations && translations['detail.title.dev'], translations && translations['detail.title.content']];
        if (detailTitleEl) window.translateWithFlash(detailTitleEl, lookup[openDetailIndex] || item.title || 'Details');
        if (detailContentEl) {
          detailContentEl.innerHTML = renderDetailCardsFromData(item.services);
          try {
            initDetailCarousel();
          } catch (e) {}
          setTimeout(() => {
            const els = detailContentEl.querySelectorAll('h3, h4, p');
            els.forEach(e => window.translateWithFlash(e, e.textContent || ''));
          }, 60);
        }
      }
    }
    const isMobileView = window.matchMedia && window.matchMedia('(max-width: 600px)').matches || window.matchMedia('(max-width: 600px)').matches;
    if (isMobileView && window.renderMobileDetailCards) {
      console.log("[applyPageSpecificTranslations] Mobile view detected, calling renderMobileDetailCards with '" + lang + "'");
      window.renderMobileDetailCards(lang);
    } else {
      console.log("[applyPageSpecificTranslations] Not mobile view or renderMobileDetailCards not available. isMobileView: " + isMobileView);
    }
  };

  (function() {
    let mobileDetailContainer = null;
    window.detached = {
      cards: null,
      cardsParent: null,
      cardsNext: null,
      panel: null,
      panelParent: null,
      panelNext: null,
      backdrop: null,
      backdropParent: null,
      backdropNext: null
    };
    let lastRenderedLang = null;

    async function renderMobileDetailCards(lang) {
      console.log("[renderMobileDetailCards] START: Rendering for language '" + lang + "'");
      
      // STRICT WIDTH CHECK: Ignore body class to avoid touch-laptop false positives
      const isMobile = window.matchMedia('(max-width: 600px)').matches;
      console.log("[renderMobileDetailCards] isMobile (width-based): " + isMobile);

      if (!isMobile) {
        console.log("[renderMobileDetailCards] Desktop detected. Cleaning up mobile view.");
        // Remove mobile container if present
        const existingMobile = document.querySelector('.mobile-detail-cards');
        if (existingMobile) existingMobile.remove();
        
        // Force desktop carousel re-render to ensure it's active
        window.renderServiceCards(lang);
        return;
      }

      // If we are here, we are in Mobile Mode
      
      // FORCE CLOSE PANEL if active (prevents stuck overlay)
      const panel = document.getElementById('detailPanel');
      if (panel && panel.classList.contains('active')) {
        console.log("[renderMobileDetailCards] Closing stuck detail panel on mobile switch.");
        window.closeDetail(); // Use the exposed global function if available
      }

      // Check if already rendered to avoid thrashing
      const existing = document.querySelector('.mobile-detail-cards');
      if (existing && lang === lastRenderedLang) {
        console.log("[renderMobileDetailCards] Already rendered for " + lang + ", skipping rebuild.");
        return;
      }

      // Teardown existing mobile cards to rebuild
      if (existing) existing.remove();

      const dets = window.MaurinexTranslations.serviceDetails[lang];
      if (!Array.isArray(dets) || dets.length === 0) {
        console.log("[renderMobileDetailCards] No details available for '" + lang + "', exiting.");
        return;
      }
      
      // Flatten data for mobile list
      const cardsFlat = [];
      dets.forEach(section => {
        if (!section) return;
        const iconFallback = section.icon || '';
        (Array.isArray(section.services) ? section.services : []).forEach(svc => {
          if (!svc.h3 && !svc.summary && !svc.description && !svc.title) return;
          const card = Object.assign({}, svc);
          if (!card.icon) card.icon = iconFallback;
          if (!card.h3) card.h3 = card.title || card.name || '';
          cardsFlat.push(card);
        });
      });

      // Render new mobile container
      const mobileDetailContainer = document.createElement('div');
      mobileDetailContainer.className = 'mobile-detail-cards';
      mobileDetailContainer.style.padding = '1rem';
      
      try {
        mobileDetailContainer.innerHTML = window.renderDetailCardsFromData(cardsFlat);
      } catch (e) {
        mobileDetailContainer.textContent = 'Services unavailable.';
        console.error("[renderMobileDetailCards] Error rendering mobile cards:", e);
      }

      const main = document.querySelector('main') || document.body;
      main.appendChild(mobileDetailContainer);
      
      lastRenderedLang = lang;
      console.log("[renderMobileDetailCards] END: Rendered mobile view for language '" + lang + "'");
    }

    // Deprecated but kept empty for safety if called externally
    function teardownMobileDetailCards() {
      const existing = document.querySelector('.mobile-detail-cards');
      if (existing) existing.remove();
      lastRenderedLang = null;
    }
    let lastWidth = window.innerWidth;
    let resizeTimer;
    window.addEventListener('resize', () => {
      const currentWidth = window.innerWidth;
      if (currentWidth === lastWidth) return; // Ignore height-only resizes (like URL bar toggling)
      lastWidth = currentWidth;

      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const currentLang = window.getSavedLang() || 'fr';
        window.renderMobileDetailCards(currentLang);
      }, 200);
    });
    document.addEventListener('redrawNavCanvas', () => {
      const currentLang = window.getSavedLang() || 'fr';
      window.renderMobileDetailCards(currentLang);
    });
    window.renderMobileDetailCards = renderMobileDetailCards;
    window.teardownMobileDetailCards = teardownMobileDetailCards;
  })();

  // --- Scroll Wheel Navigation ---
  (function() {
    let scrollTimeout;

    function handleWheel(e) {
      // Ignore on mobile
      if (window.matchMedia('(max-width: 600px)').matches) return;

      const isDetailActive = detailPanel && detailPanel.classList.contains('active');

      // --- STRICT PANEL LOCK ---
      // If the panel is open, we "FREEZE" everything except the internal text scroll.
      if (isDetailActive) {
          const scrollableBody = e.target.closest('.detail-body');
          if (scrollableBody) {
              const hasScrollableContent = scrollableBody.scrollHeight > scrollableBody.clientHeight;
              if (hasScrollableContent) {
                  const isAtTop = scrollableBody.scrollTop === 0;
                  const isAtBottom = Math.abs(scrollableBody.scrollHeight - scrollableBody.scrollTop - scrollableBody.clientHeight) < 1;

                  // Let it scroll text naturally if not at an edge
                  if ((e.deltaY < 0 && !isAtTop) || (e.deltaY > 0 && !isAtBottom)) {
                      return; 
                  }
              }
          }
          // If we are NOT over text, or we hit the end of the text, FREEZE THE WHEEL
          e.preventDefault(); 
          return;
      }

      // --- MAIN CAROUSEL NAVIGATION (Only if panel is closed) ---
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        return;
      }

      // Prevent whole-page scrolling during carousel navigation
      e.preventDefault();

      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        // Final safety check: don't navigate categories if panel opened during timeout
        if (detailPanel && detailPanel.classList.contains('active')) return;

        if (e.deltaY > 0) nextCard('wheel');
        else prevCard('wheel');
      }, 50); 
    }

    // Attach listener to the whole document with passive:false to allow preventDefault()
    document.addEventListener('wheel', handleWheel, { passive: false });
  })();

  // --- Late Script Loader / Initial Render ---
  function initialRender() {
    window.markComponentLoaded('ServicesInit');
    const currentLang = window.getSavedLang() || 'fr';
    console.log("[services.js] Triggering initial render for:", currentLang);
    
    // Render the main carousel cards
    renderServiceCards(currentLang);
    
    // Restore Mobile Bento Grid
    if (window.matchMedia('(max-width: 600px)').matches) {
        renderMobileBentoGrid('all', currentLang);
        initCategoryFilter();
    }

    window.markComponentLoaded('ServicesRendered');
    window.markPageReady(['ServicesInit', 'ServicesRendered']);
  }

  function renderMobileBentoGrid(activeCategory = 'all', lang) {
    const grid = document.getElementById('mobileGrid');
    const catBar = document.getElementById('categoryBar');
    if (!grid) return;

    const dets = window.MaurinexTranslations.serviceDetails[lang || window.getSavedLang() || 'fr'];
    if (!dets) return;

    // 1. DYNAMICALLY MAP GROUPS FROM DATA
    const groups = {};
    dets.forEach((cat, catIdx) => {
        const rawTitle = (cat.title || cat.category_title || 'Other');
        // Clean Title for display (e.g. "WEB & APP PACKS" -> "Starter")
        let displayTitle = rawTitle.replace('BUNDLE', '').replace('SUITE', '').replace('PACKS', '').replace('MODULE', '').trim();
        if (displayTitle.includes('WEB & APP')) displayTitle = 'Starter';
        if (displayTitle.includes('TECH SUPPORT')) displayTitle = 'Support';

        if (!groups[displayTitle]) {
            groups[displayTitle] = { label: displayTitle, services: [], originalIndex: catIdx };
        }

        cat.services.forEach(svc => {
            groups[displayTitle].services.push({
                ...svc,
                parentIndex: catIdx,
                icon: svc.icon || cat.icon
            });
        });
    });

    // 2. RE-RENDER CATEGORY BAR (If "All" view or first load)
    if (activeCategory === 'all' && catBar) {
        const existingCats = Array.from(catBar.querySelectorAll('.cat-btn')).map(b => b.dataset.category);
        const dataCats = Object.keys(groups);
        
        // If the buttons don't match data, rebuild
        if (existingCats.length <= 1) {
            catBar.innerHTML = `<button class="cat-btn active" data-category="all">All</button>`;
            dataCats.forEach(catName => {
                const btn = document.createElement('button');
                btn.className = 'cat-btn';
                btn.dataset.category = catName;
                btn.textContent = catName;
                catBar.appendChild(btn);
            });
            initCategoryFilter(); // Re-bind
        }
    }

    grid.innerHTML = '';
    
    // 3. RENDER GRID
    Object.keys(groups).forEach(key => {
        const group = groups[key];
        const isMatch = activeCategory === 'all' || activeCategory === key;
        if (!isMatch || group.services.length === 0) return;

        // Add Category Header in Grid (Only in ALL view)
        if (activeCategory === 'all') {
            const header = document.createElement('div');
            header.className = 'bento-category-header';
            header.innerHTML = `<span>${group.label}</span> <div class="bento-header-line"></div>`;
            header.style.gridColumn = 'span 2';
            grid.appendChild(header);
        }

        // Limit to 2 if 'all' is selected
        const displayList = activeCategory === 'all' ? group.services.slice(0, 2) : group.services;

        displayList.forEach(svc => {
            const tile = document.createElement('div');
            tile.className = 'bento-tile';
            if (svc.badge) {
                const badge = document.createElement('div');
                badge.className = 'bento-badge';
                badge.textContent = svc.badge;
                tile.appendChild(badge);
            }
            
            tile.innerHTML += `
                <div class="bento-icon-hex">
                    <span class="bento-icon-symbol">${svc.icon || '✨'}</span>
                </div>
                <div class="bento-title">${svc.h3 || svc.title}</div>
            `;

            tile.onclick = () => openDetail(svc.parentIndex);
            grid.appendChild(tile);
        });

        // Add "See Maur" button if truncated
        if (activeCategory === 'all' && group.services.length > 2) {
            const seeMore = document.createElement('div');
            seeMore.className = 'bento-see-more';
            seeMore.innerHTML = `Maur ${group.label} →`;
            seeMore.style.gridColumn = 'span 2';
            seeMore.onclick = () => {
                const btn = document.querySelector(`.cat-btn[data-category="${key}"]`);
                if (btn) btn.click();
            };
            grid.appendChild(seeMore);
        }
    });
  }

  function initCategoryFilter() {
      const btns = document.querySelectorAll('.cat-btn');
      btns.forEach(btn => {
          btn.onclick = () => {
              btns.forEach(b => b.classList.remove('active'));
              btn.classList.add('active');
              renderMobileBentoGrid(btn.dataset.category);
          };
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialRender);
  } else {
    initialRender();
  }

})();