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

  function renderServiceCards() {
    const lang = window.getSavedLang() || 'fr';
    const serviceDetails = (window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails[lang]) || [];
    const container = document.querySelector('.cards-container');
    if (!container) return;
    container.innerHTML = '';
    serviceDetails.forEach((category, index) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'service-card';
      cardEl.dataset.index = index;
      let itemsHtml = '';
      if (category.services) {
        category.services.forEach(service => {
          itemsHtml += `
            <div class="service-item">
              <div class="service-title">${service.h3 || ''}</div>
              <p class="service-desc">${service.summary || ''}</p>
            </div>
          `;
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
    if (!document.body.classList.contains('is-mobile')) {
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
      if (document.body.classList.contains('is-mobile')) return;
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
    detailTitle.textContent = data.title;
    detailContent.innerHTML = renderDetailCardsFromData(data.services);
    detailPanel.classList.add('active');
    if (detailBackdrop) detailBackdrop.classList.add('active');
    try {
      initDetailCarousel();
    } catch (e) {}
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
  }

  function closeDetail() {
    if (!detailPanel) return;
    if (detailBackdrop) detailBackdrop.classList.remove('active');
    detailPanel.classList.remove('active');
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

  function initDetailCarousel() {
    destroyDetailCarousel();
    detailCardsContainer = document.querySelector('#detailContent .detail-cards');
    if (!detailCardsContainer) return;
    const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
    detailCarouselCount = slides.length;
    detailCarouselIndex = 0;
    if (document.body.classList.contains('is-mobile')) {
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
      header.appendChild(icon);
      header.appendChild(titleSection);
      if (card.badge) {
        const b = document.createElement('div');
        b.className = 'detail-badge';
        b.textContent = card.badge;
        header.appendChild(b);
      }
      art.appendChild(header);
      if (card.description) {
        const p = document.createElement('p');
        p.textContent = card.description;
        art.appendChild(p);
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
        art.appendChild(fwrap);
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
        art.appendChild(nested);
        const pagesCount = Math.max(1, sections.length);
        art.dataset.nestedCount = pagesCount;
        art.dataset.nestedIndex = 0;
        if (pagesCount > 1) art.classList.add('has-nested');
      }
      if (card.priceRanges && card.priceRanges.length) {
        const pb = document.createElement('div');
        pb.className = 'price-box';
        card.priceRanges.forEach(r => {
          const el = document.createElement('div');
          el.className = 'price-range';
          el.textContent = r;
          pb.appendChild(el);
        });
        art.appendChild(pb);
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
    const wrap = document.createElement('div');
    wrap.className = 'detail-carousel-indicators';
    for (let i = 0; i < count; i++) {
      const d = document.createElement('div');
      d.className = 'dot';
      if (i === 0) d.classList.add('active');
      d.dataset.index = i;
      d.addEventListener('click', () => showDetailSlide(i));
      wrap.appendChild(d);
    }
    const panel = document.querySelector('.detail-panel');
    if (panel) panel.appendChild(wrap);
  }

  function destroyIndicators() {
    const existing = document.querySelectorAll('.detail-carousel-indicators');
    existing.forEach(e => e.remove());
  }

  function updateIndicators(idx) {
    const dots = document.querySelectorAll('.detail-carousel-indicators .dot');
    dots.forEach(d => d.classList.toggle('active', Number(d.dataset.index) === idx));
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
    renderServiceCards();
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
    const isMobileView = window.matchMedia && window.matchMedia('(max-width:700px)').matches || document.body.classList.contains('is-mobile');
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
    async function renderMobileDetailCards(lang) {
      console.log("[renderMobileDetailCards] START: Rendering for language '" + lang + "'");
      if (!window.matchMedia) {
        console.log("[renderMobileDetailCards] No window.matchMedia, exiting.");
        return;
      }
      const isMobile = window.matchMedia('(max-width:700px)').matches || document.body.classList.contains('is-mobile');
      console.log("[renderMobileDetailCards] isMobile: " + isMobile);
      if (!isMobile) {
        console.log("[renderMobileDetailCards] Not mobile, tearing down mobile cards.");
        window.teardownMobileDetailCards();
        return;
      }
      document.querySelectorAll('.mobile-detail-cards').forEach(cardEl => {
        cardEl.remove();
      });
      const dets = window.MaurinexTranslations.serviceDetails[lang];
      if (!Array.isArray(dets) || dets.length === 0) {
        console.log("[renderMobileDetailCards] No details available for '" + lang + "', exiting.");
        return;
      }
      const cardsFlat = [];
      dets.forEach(section => {
        const iconFallback = section.icon || '';
        (Array.isArray(section.services) ? section.services : []).forEach(svc => {
          const card = Object.assign({}, svc);
          if (!card.icon) card.icon = iconFallback;
          if (!card.h3) card.h3 = card.title || card.name || '';
          cardsFlat.push(card);
        });
      });
      if (!cardsFlat.length) {
        console.log("[renderMobileDetailCards] No flattened cards to render for '" + lang + "', exiting.");
        return;
      }
      const cardsContainer = document.querySelector('.cards-container');
      if (cardsContainer && !window.detached.cards) {
        console.log("[renderMobileDetailCards] Detaching desktop cards container.");
        window.detached.cards = cardsContainer;
        window.detached.cardsParent = cardsContainer.parentNode;
        window.detached.cardsNext = cardsContainer.nextSibling;
        window.detached.cardsParent.removeChild(cardsContainer);
      }
      const panel = document.querySelector('aside.detail-panel');
      if (panel && !window.detached.panel) {
        console.log("[renderMobileDetailCards] Detaching desktop detail panel.");
        window.detached.panel = panel;
        window.detached.panelParent = panel.parentNode;
        window.detached.panelNext = panel.nextSibling;
        window.detached.panelParent.removeChild(panel);
      }
      const backdrop = document.getElementById('detailBackdrop');
      if (backdrop && !window.detached.backdrop) {
        console.log("[renderMobileDetailCards] Detaching desktop backdrop.");
        window.detached.backdrop = backdrop;
        window.detached.backdropParent = backdrop.parentNode;
        window.detached.backdropNext = backdrop.nextSibling;
        window.detached.backdropParent.removeChild(backdrop);
      }
      const mobileDetailContainer = document.createElement('div');
      mobileDetailContainer.className = 'mobile-detail-cards';
      mobileDetailContainer.style.padding = '1rem';
      mobileDetailContainer.style.display = 'none';
      try {
        mobileDetailContainer.innerHTML = window.renderDetailCardsFromData(cardsFlat);
        console.log("[renderMobileDetailCards] HTML rendered to mobileDetailContainer for '" + lang + "'. First card title: " + (mobileDetailContainer.querySelector('.detail-card h3')?.textContent || 'N/A'));
      } catch (e) {
        mobileDetailContainer.textContent = 'Services unavailable.';
        console.error("[renderMobileDetailCards] Error rendering mobile cards for '" + lang + "':", e);
      }
      const main = document.querySelector('main') || document.body;
      main.appendChild(mobileDetailContainer);
      mobileDetailContainer.offsetHeight;
      mobileDetailContainer.style.display = 'block';
      console.log("[renderMobileDetailCards] mobileDetailContainer appended to main for '" + lang + "'.");
      console.log("[renderMobileDetailCards] END: Rendered for language '" + lang + "'");
    }

    function teardownMobileDetailCards() {
      const existing = document.querySelector('.mobile-detail-cards');
      if (existing) existing.remove();
      if (window.detached.cards) {
        try {
          if (window.detached.cardsNext) window.detached.cardsParent.insertBefore(window.detached.cards, window.detached.cardsNext);
          else window.detached.cardsParent.appendChild(window.detached.cards);
        } catch (e) {}
        window.detached.cards = null;
        window.detached.cardsParent = null;
        window.detached.cardsNext = null;
      }
      if (window.detached.panel) {
        try {
          if (window.detached.panelNext) window.detached.panelParent.insertBefore(window.detached.panel, window.detached.panelNext);
          else window.detached.panelParent.appendChild(window.detached.panel);
        } catch (e) {}
        window.detached.panel = null;
        window.detached.panelParent = null;
        window.detached.panelNext = null;
      }
      if (window.detached.backdrop) {
        try {
          if (window.detached.backdropNext) window.detached.backdropParent.insertBefore(window.detached.backdrop, window.detached.backdropNext);
          else window.detached.backdropParent.appendChild(window.detached.backdrop);
        } catch (e) {}
        window.detached.backdrop = null;
        window.detached.backdropParent = null;
        window.detached.backdropNext = null;
      }
    }
    let resizeTimer;
    window.addEventListener('resize', () => {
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
  document.addEventListener('DOMContentLoaded', renderServiceCards);
  // --- Scroll Wheel Navigation ---
  (function() {
    let scrollTimeout;

    function handleWheel(e) {
      // Ignore on mobile
      if (document.body.classList.contains('is-mobile')) return;

      // Ignore if an input-like element is focused
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        return;
      }

      // Prevent page scrolling
      e.preventDefault();

      // Debounce the scroll event
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      scrollTimeout = setTimeout(() => {
        const isDetailActive = detailPanel && detailPanel.classList.contains('active');

        if (e.deltaY > 0) { // Scrolling down/right
          if (isDetailActive) {
            nextDetailSlide('wheel');
          } else {
            nextCard('wheel');
          }
        } else { // Scrolling up/left
          if (isDetailActive) {
            prevDetailSlide('wheel');
          } else {
            prevCard('wheel');
          }
        }
      }, 50); // 50ms debounce time
    }

    // Attach listener to the whole document to capture events even when detail panel is active
    document.addEventListener('wheel', handleWheel, { passive: false });
  })();

  // --- Auto-Test Feature ---
  (function() {
    let testInterval = null;
    let testButton = null;
    
    function runCarouselTest() {
      if (testInterval) {
        console.log("[TEST] Test already running.");
        return;
      }
      console.log("[TEST] Starting auto-test. Calling nextCard() every 2 seconds.");
      console.log("[TEST] Current index before start:", currentIndex);
      console.log("[TEST] Total cards:", totalCards);
      
      if (testButton) {
        testButton.textContent = 'STOP Auto-Test';
        testButton.style.background = '#4CAF50';
      }
      
      testInterval = setInterval(() => {
        console.log("[TEST] Firing nextCard(). Before: index=" + currentIndex);
        nextCard('test');
        console.log("[TEST] After nextCard(). Now: index=" + currentIndex);
        
        // Force a visual update
        const activeCard = document.querySelector('.service-card.active');
        if (activeCard) {
          console.log("[TEST] Active card data-index:", activeCard.dataset.index);
        } else {
          console.log("[TEST] WARNING: No active card found!");
        }
      }, 2000);
    }

    function stopCarouselTest() {
      if (!testInterval) {
        console.log("[TEST] Test is not running.");
        return;
      }
      console.log("[TEST] Stopping auto-test.");
      clearInterval(testInterval);
      testInterval = null;
      
      if (testButton) {
        testButton.textContent = 'START Auto-Test';
        testButton.style.background = '#ff4b4b';
      }
    }

    // Expose to window for console access
    window.runCarouselTest = runCarouselTest;
    window.stopCarouselTest = stopCarouselTest;

    // Add a button to the UI
    function createTestButton() {
      if (testButton) return; // Already created
      
      testButton = document.createElement('button');
      testButton.textContent = 'START Auto-Test';
      testButton.style.position = 'fixed';
      testButton.style.bottom = '1rem';
      testButton.style.left = '1rem';
      testButton.style.zIndex = '99999';
      testButton.style.padding = '1rem';
      testButton.style.background = '#ff4b4b';
      testButton.style.color = 'white';
      testButton.style.border = 'none';
      testButton.style.borderRadius = '8px';
      testButton.style.cursor = 'pointer';
      testButton.style.fontWeight = 'bold';
      testButton.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
      
      testButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log("[TEST] Button clicked!");
        if (testInterval) {
          stopCarouselTest();
        } else {
          runCarouselTest();
        }
      });
      
      document.body.appendChild(testButton);
      console.log("[TEST] Button added to page");
    }
    
    document.addEventListener('DOMContentLoaded', createTestButton);
    // Also try immediately in case DOMContentLoaded already fired
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      createTestButton();
    }
  })();

})();