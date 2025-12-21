(function(){
    let currentIndex = 0;
    const cards = document.querySelectorAll('.service-card');
    const totalCards = cards.length;
    
    function updateCards() {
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
      window.updateCardCounts(); // Update card counts after cards are updated
    }
    
    function nextCard() {
      currentIndex = (currentIndex + 1) % totalCards;
      updateCards();
      // ensure keyboard focus follows the visual active card when navigating via keys
      const newActive = document.querySelector('.service-card.active');
      if (newActive && typeof newActive.focus === 'function') newActive.focus();
    }
    
    function prevCard() {
      currentIndex = (currentIndex - 1 + totalCards) % totalCards;
      updateCards();
      const newActive = document.querySelector('.service-card.active');
      if (newActive && typeof newActive.focus === 'function') newActive.focus();
    }
    
    document.addEventListener('keydown', (e) => {
      // If detail panel is open and has its own carousel, let that handler take the keys
      if (typeof detailPanel !== 'undefined' && detailPanel && detailPanel.classList.contains('active') && detailCarouselCount > 0) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); }
    });
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    // Touch handlers on the main carousel — ignore horizontal swipes when locked to mobile stacked view
    (function(){
      const container = document.querySelector('.cards-container');
      if(!container) return;
      container.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, {passive:true});

      container.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, {passive:true});

      function handleSwipe() {
        // If mobile stacked view is active, do not navigate horizontally — allow vertical scroll only
        if (document.body.classList.contains('is-mobile')) return;
        if (touchEndX < touchStartX - 50) nextCard();
        if (touchEndX > touchStartX + 50) prevCard();
      }

      // expose the handler name in the outer scope in case other code references it
      window.handleSwipe = handleSwipe;
    })();

    // Prevent horizontal panning on mobile: if horizontal movement exceeds vertical, block it
    (function(){
      let startX = 0, startY = 0;
      document.addEventListener('touchstart', function(e){
        if(!document.body.classList.contains('is-mobile')) return;
        const t = e.touches && e.touches[0];
        if(!t) return;
        startX = t.clientX; startY = t.clientY;
      }, {passive:true});

      // Removed touchmove preventDefault to allow natural scrolling behavior on mobile.
      // The intention was to prevent horizontal panning, but it interfered with vertical scrolling.
      // document.addEventListener('touchmove', function(e){
      //   if(!document.body.classList.contains('is-mobile')) return;
      //   const t = e.touches && e.touches[0];
      //   if(!t) return;
      //   const dx = Math.abs(t.clientX - startX);
      //   const dy = Math.abs(t.clientY - startY);
      //   if(dx > dy && dx > 8){
      //     // horizontal intent — prevent default to avoid sideways panning
      //     e.preventDefault();
      //   }
      // }, {passive:false});
    })();

    const detailPanel = document.getElementById('detailPanel');
    const detailContent = document.getElementById('detailContent');
    const detailTitle = document.getElementById('detailTitle');
    const detailCloseBottom = document.getElementById('detailCloseBottom');
    const detailBackdrop = document.getElementById('detailBackdrop');
    let openDetailIndex = null;

    const pageMain = document.querySelector('main');
    const previouslyFocused = { el: null };
    const panelFocusableSelector = 'a[href], area[href], input, select, textarea, button, [tabindex]';
    const savedTabIndices = new Map();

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
      const currentLang = window.getSavedLang() || 'fr'; // Use global getSavedLang
      const langBucket = await window.getDetails(currentLang); // Use global getDetails
      const data = (langBucket && langBucket[index]) || null;
      if (!data) {
        console.warn('No detail data for index', index, 'lang', currentLang);
        // show a minimal fallback
        const detailTitleFallback = document.getElementById('detailTitle');
        const detailContentFallback = document.getElementById('detailContent');
        if (detailTitleFallback) detailTitleFallback.textContent = 'Details';
        if (detailContentFallback) detailContentFallback.innerHTML = '<p>No details available.</p>';
        // still open panel so user sees fallback
        detailPanel.classList.add('active');
        if (detailBackdrop) detailBackdrop.classList.add('active');
        detailPanel.setAttribute('aria-hidden', 'false');
        openDetailIndex = index;
        if (pageMain) pageMain.setAttribute('aria-hidden', 'true');
        enablePanelFocus();
        return;
      }
      
      // Update hero section for desktop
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
      // Render structured data into markup
      detailContent.innerHTML = renderDetailCardsFromData(data.services);
      
      detailPanel.classList.add('active');
      if (detailBackdrop) detailBackdrop.classList.add('active');
      // initialize the internal carousel for the newly-inserted detail cards
      try{ initDetailCarousel(); }catch(e){}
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

    /* --- NEW JS LOGIC --- */

    let detailCarouselIndex = 0;
    let detailCarouselCount = 0;
    let detailCardsContainer = null;
    let detailTouchStartX = 0;

    function initDetailCarousel(){
      destroyDetailCarousel(); // Safety cleanup

      detailCardsContainer = document.querySelector('#detailContent .detail-cards');
      if(!detailCardsContainer) return;

      const slides = Array.from(detailCardsContainer.querySelectorAll('.detail-card'));
      detailCarouselCount = slides.length;
      detailCarouselIndex = 0;

      // If on mobile, convert to a stacked, scrollable list and skip 3D carousel behavior
      if(document.body.classList.contains('is-mobile')){
        slides.forEach(s => {
          s.classList.remove('d-active','d-prev','d-next','d-hidden');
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
        // ensure indicators are removed on mobile
        destroyIndicators();
        // do not wire swipe/keyboard handlers for mobile stacked view
        return;
      }

      if (!slides.length) return;

      // Clean inline styles that were causing conflicts
      slides.forEach(s => {
        s.style.removeProperty('position');
        s.style.removeProperty('left');
        s.style.removeProperty('top');
        s.style.removeProperty('transform');
        s.style.removeProperty('opacity');
      });

      // Initialize per-card nested carousels (if present)
      slides.forEach(slide => {
        const nested = slide.querySelector('.nested-carousel');
        if(!nested) return;
        const nestedSlides = Array.from(nested.querySelectorAll('.nested-slide'));
        const count = nestedSlides.length || 1;
        slide.dataset.nestedCount = count;
        slide.dataset.nestedIndex = 0;
        if(count > 1){
          slide.classList.add('has-nested');
          // Set initial classes for nested slides
          nestedSlides.forEach((ns, idx) => {
            ns.classList.remove('d-active','d-prev','d-next','d-hidden');
            if(idx === 0) ns.classList.add('d-active'); else ns.classList.add('d-hidden');
          });

          // Wire indicator clicks
          const dots = Array.from(nested.querySelectorAll('.nested-carousel-indicators .dot'));
          dots.forEach((dot, i) => {
            dot.dataset.index = i;
            dot.addEventListener('click', (ev) => { ev.preventDefault(); showNestedSlide(slide, i); });
          });

          // Touch swipe handlers for nested carousel
          nested.addEventListener('touchstart', (e) => { nested._touchStartX = e.changedTouches[0].screenX; }, {passive:true});
          nested.addEventListener('touchend', (e) => {
            const x = e.changedTouches[0].screenX;
            const start = nested._touchStartX || 0;
            if(x < start - 40) showNestedSlide(slide, Number(slide.dataset.nestedIndex||0) + 1);
            if(x > start + 40) showNestedSlide(slide, Number(slide.dataset.nestedIndex||0) - 1);
          }, {passive:true});
        }
      });

      createIndicators(detailCarouselCount);
      updateDetailVisuals(); // Apply the classes immediately

      // Swipe handlers
      detailCardsContainer.addEventListener('touchstart', onDetailTouchStart, {passive:true});
      detailCardsContainer.addEventListener('touchend', onDetailTouchEnd, {passive:true});
      
      // Keyboard
      document.addEventListener('keydown', detailCarouselKeydown);
    }

    // Render helper: build .detail-cards markup from structured JSON data
    function renderDetailCardsFromData(cardsData){
      if(!Array.isArray(cardsData)) return '<p>No content</p>';
      const wrap = document.createElement('div');
      wrap.className = 'detail-cards';
      cardsData.forEach(card => {
        const art = document.createElement('article'); art.className = 'detail-card';
        const header = document.createElement('div'); header.className = 'detail-card-header';
        const icon = document.createElement('div'); icon.className = 'detail-icon'; icon.textContent = card.icon || '';
        const titleSection = document.createElement('div'); titleSection.className = 'detail-title-section';
        const h3 = document.createElement('h3'); h3.textContent = card.h3 || '';
        const sub = document.createElement('div'); sub.className = 'detail-subtitle'; sub.textContent = card.subtitle || '';
        titleSection.appendChild(h3); if(card.subtitle) titleSection.appendChild(sub);
        header.appendChild(icon); header.appendChild(titleSection);
        if(card.badge){ const b = document.createElement('div'); b.className='detail-badge'; b.textContent = card.badge; header.appendChild(b); }
        art.appendChild(header);
        if(card.description) { const p = document.createElement('p'); p.textContent = card.description; art.appendChild(p); }
        if(card.features && card.features.length){ const fwrap = document.createElement('div'); fwrap.className='detail-features'; card.features.forEach(f=>{ const s = document.createElement('span'); s.className='detail-tag'; s.textContent = f; fwrap.appendChild(s); }); art.appendChild(fwrap); }
        if(card.pages && card.pages.length){
          // Build a nested carousel where each logical section is a slide
          const nested = document.createElement('div'); nested.className = 'nested-carousel';

          // Group pages into logical sections; heading (h4) starts a new slide.
          // Treat any leading content before the first h4 as intro and merge it into the first h4 section,
          // so the Content Management example yields three logical slides (Simple Posting, Oversight, Full Editing).
          const sections = [];
          const introNodes = [];
          card.pages.forEach(page => {
            if(page.type === 'h4'){
              const sec = { nodes: [] };
              const h = document.createElement('h4'); h.textContent = page.text;
              sec.nodes.push(h);
              sections.push(sec);
            } else {
              let el;
              if(page.type === 'p'){ el = document.createElement('p'); el.textContent = page.text; }
              else if(page.type === 'div'){ el = document.createElement('div'); if(page.class) el.className = page.class; el.textContent = page.text; }
              else { el = document.createElement('div'); el.textContent = page.text || ''; }
              if(sections.length === 0) introNodes.push(el);
              else sections[sections.length - 1].nodes.push(el);
            }
          });

          // If we found headings, merge any intro nodes into the first section
          if(sections.length > 0){
            if(introNodes.length) sections[0].nodes = introNodes.concat(sections[0].nodes);
          } else {
            // No headings at all — treat entire content as a single slide
            sections.push({ nodes: introNodes.length ? introNodes : card.pages.map(p => { const el = document.createElement('div'); el.textContent = p.text || ''; return el; }) });
          }

          sections.forEach(sec => {
            const slideDiv = document.createElement('div'); slideDiv.className = 'nested-slide';
            sec.nodes.forEach(n => slideDiv.appendChild(n));
            nested.appendChild(slideDiv);
          });

          // Add indicators (visual only here; wired up during initDetailCarousel)
          const inds = document.createElement('div'); inds.className = 'nested-carousel-indicators';
          for(let i=0;i<sections.length;i++){ const d = document.createElement('div'); d.className='dot'; if(i===0) d.classList.add('active'); d.dataset.index = i; inds.appendChild(d); }
          nested.appendChild(inds);

          art.appendChild(nested);

          // Mark slide as having nested carousel
          const pagesCount = Math.max(1, sections.length);
          art.dataset.nestedCount = pagesCount;
          art.dataset.nestedIndex = 0;
          if(pagesCount > 1) art.classList.add('has-nested');
        }
        if(card.priceRanges && card.priceRanges.length){ const pb = document.createElement('div'); pb.className='price-box'; card.priceRanges.forEach(r=>{ const el = document.createElement('div'); el.className='price-range'; el.textContent = r; pb.appendChild(el); }); art.appendChild(pb); }
        wrap.appendChild(art);
      });
      return wrap.outerHTML;
    }

    function destroyDetailCarousel(){
      if(detailCardsContainer){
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
        // Reset classes
        slide.classList.remove('d-active', 'd-prev', 'd-next', 'd-hidden');

        // Logic to handle 1, 2, or 3+ cards correctly
        if (index === detailCarouselIndex) {
          slide.classList.add('d-active');
        } else if (index === (detailCarouselIndex - 1 + detailCarouselCount) % detailCarouselCount) {
          // If there are only 2 cards, the "prev" is also the "next". 
          // We prioritize "prev" look if going backwards, but for static look, 
          // we usually want 2 cards to sit side by side. 
          // For simplicity in this 3D stack: 
          slide.classList.add('d-prev');
        } else if (index === (detailCarouselIndex + 1) % detailCarouselCount) {
          // In a 2-card scenario, this condition is met by the same card as above.
          // ClassList.add will just keep it present. 
          // To force a distinct "right" side for the second card in a 2-card deck:
          if (detailCarouselCount === 2) {
             slide.classList.remove('d-prev'); // Force it to be next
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

    function showDetailSlide(i){
      // Robust modulo for negative numbers
      detailCarouselIndex = (i + detailCarouselCount) % detailCarouselCount;
      updateDetailVisuals();
      // Ensure keyboard focus stays in the panel after changing slides
      const dt = document.getElementById('detailTitle');
      if(dt) dt.focus();
      // reset any nested carousel to first slide for the shown slide
      try{
        const slides = Array.from(document.querySelectorAll('#detailContent .detail-card'));
        slides.forEach(s => { if(s.classList.contains('has-nested')) showNestedSlide(s, 0); });
      }catch(err){}
      window.updateCardCounts(); // Update card counts after carousel slide changes
      // outside pager removed; nested carousels handle their own indicators
    }

    function nextDetailSlide(){ showDetailSlide(detailCarouselIndex + 1); }
    function prevDetailSlide(){ showDetailSlide(detailCarouselIndex - 1); }

    function onDetailTouchStart(e){ detailTouchStartX = e.changedTouches[0].screenX; }
    function onDetailTouchEnd(e){ 
      const x = e.changedTouches[0].screenX; 
      if(x < detailTouchStartX - 40) nextDetailSlide(); 
      if(x > detailTouchStartX + 40) prevDetailSlide(); 
    }

    function showNestedSlide(card, index){
      if(!card) return;
      const nested = card.querySelector('.nested-carousel');
      if(!nested) return;
      const slides = Array.from(nested.querySelectorAll('.nested-slide'));
      const count = slides.length || 1;
      index = (index + count) % count;
      card.dataset.nestedIndex = index;
      slides.forEach((s, i) => {
        s.classList.remove('d-active','d-prev','d-next','d-hidden');
        if(i === index) s.classList.add('d-active');
        else if(i === (index - 1 + count) % count) s.classList.add('d-prev');
        else if(i === (index + 1) % count) s.classList.add('d-next');
        else s.classList.add('d-hidden');
      });
      // update nested indicators
      const dots = Array.from(nested.querySelectorAll('.nested-carousel-indicators .dot'));
      dots.forEach(d => d.classList.toggle('active', Number(d.dataset.index) === index));
    }

    function nextNestedSlide(card){ if(card) showNestedSlide(card, Number(card.dataset.nestedIndex||0) + 1); }
    function prevNestedSlide(card){ if(card) showNestedSlide(card, Number(card.dataset.nestedIndex||0) - 1); }

    function detailCarouselKeydown(e){ 
      const panel = document.getElementById('detailPanel');
      if(!panel || !panel.classList.contains('active')) return;
      // If the active slide contains a nested carousel, handle up/down first
      const activeSlide = document.querySelector('#detailContent .detail-card.d-active');
      if((e.key === 'ArrowDown' || e.key === 'ArrowUp') && activeSlide && activeSlide.classList.contains('has-nested')){
        e.preventDefault(); e.stopPropagation();
        if(e.key === 'ArrowDown') nextNestedSlide(activeSlide);
        else prevNestedSlide(activeSlide);
        return;
      }
      if(e.key==='ArrowLeft'){ e.preventDefault(); e.stopPropagation(); prevDetailSlide(); }
      if(e.key==='ArrowRight'){ e.preventDefault(); e.stopPropagation(); nextDetailSlide(); }
    }

    function createIndicators(count){
      destroyIndicators();
      const wrap = document.createElement('div');
      wrap.className = 'detail-carousel-indicators';
      for(let i=0;i<count;i++){
        const d = document.createElement('div'); d.className='dot';
        if(i===0) d.classList.add('active');
        d.dataset.index = i;
        d.addEventListener('click', ()=> showDetailSlide(i));
        wrap.appendChild(d);
      }
      const panel = document.querySelector('.detail-panel');
      if(panel) panel.appendChild(wrap);
    }

    function destroyIndicators(){
      const existing = document.querySelectorAll('.detail-carousel-indicators');
      existing.forEach(e=>e.remove());
    }

    function updateIndicators(idx){
      const dots = document.querySelectorAll('.detail-carousel-indicators .dot');
      dots.forEach(d=>d.classList.toggle('active', Number(d.dataset.index)===idx));
    }

    /* Outside pager removed — nested carousels used instead */

    cards.forEach((card, i) => {
      card.style.cursor = 'pointer';
      card.setAttribute('tabindex', '0');
      card.addEventListener('click', (e) => {
        if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex === i) {
          closeDetail();
        } else {
          openDetail(i);
        }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex === i) {
            closeDetail();
          } else {
            openDetail(i);
          }
        }
      });
    });

    if (detailCloseBottom) {
      detailCloseBottom.addEventListener('click', closeDetail);
    }
    
    if (detailBackdrop) {
      detailBackdrop.addEventListener('click', closeDetail);
    }
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeDetail(); }
      // Close the detail panel with Backspace when it is active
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

    // legacy mobile button/dropdown removed; replaced by centered hex menu JS below

    // Expose `renderDetailCardsFromData` so `app.js` can use it in `applyLang` for the detail panel
    window.renderDetailCardsFromData = renderDetailCardsFromData;

    // Override the `applyPageSpecificTranslations` hook from app.js to handle detail panel translations
    window.applyPageSpecificTranslations = async (lang, translations) => {
      // Logic for refreshing the open detail panel (if any) with new language content
      const detailPanel = document.getElementById('detailPanel');
      if (detailPanel && detailPanel.classList.contains('active') && openDetailIndex !== null) {
        console.log("[applyPageSpecificTranslations] Refreshing detail panel for language '" + lang + "'");
        const detailTitleEl = document.getElementById('detailTitle');
        const detailContentEl = document.getElementById('detailContent');
        const dets = await window.getDetails(lang);
        const item = (dets && dets[openDetailIndex]) || null;
        if (item) {
          const lookup = [translations && translations['detail.title.creative'], translations && translations['detail.title.dev'], translations && translations['detail.title.content']];
          if (detailTitleEl) window.translateWithFlash(detailTitleEl, lookup[openDetailIndex] || item.title || 'Details');
          if (detailContentEl) {
            detailContentEl.innerHTML = renderDetailCardsFromData(item.services);
            try{ initDetailCarousel(); }catch(e){}
            setTimeout(()=>{
              const els = detailContentEl.querySelectorAll('h3, h4, p');
              els.forEach(e => window.translateWithFlash(e, e.textContent || ''));
            }, 60);
          }
        }
      }

      // Logic for mobile cards rendering and re-translation
      const isMobileView = window.matchMedia && window.matchMedia('(max-width:700px)').matches || document.body.classList.contains('is-mobile');
      if (isMobileView && window.renderMobileDetailCards) {
        console.log("[applyPageSpecificTranslations] Mobile view detected, calling renderMobileDetailCards with '" + lang + "'");
        window.renderMobileDetailCards(lang);
      } else {
        console.log("[applyPageSpecificTranslations] Not mobile view or renderMobileDetailCards not available. isMobileView: " + isMobileView);
      }
    };

    // Mobile: render full detail cards (flattened) as the main mobile view
    (function(){
      let mobileDetailContainer = null;
      // store detached desktop nodes so we can restore later
      window.detached = { // Expose it globally
        cards: null, cardsParent: null, cardsNext: null,
        panel: null, panelParent: null, panelNext: null,
        backdrop: null, backdropParent: null, backdropNext: null
      };

      async function renderMobileDetailCards(lang){
        console.log("[renderMobileDetailCards] START: Rendering for language '" + lang + "'");
        if (!window.matchMedia) { console.log("[renderMobileDetailCards] No window.matchMedia, exiting."); return; }
        const isMobile = window.matchMedia('(max-width:700px)').matches || document.body.classList.contains('is-mobile');
        console.log("[renderMobileDetailCards] isMobile: " + isMobile);

        // If not mobile, ensure we restore any detached desktop nodes and exit
        if(!isMobile){
          console.log("[renderMobileDetailCards] Not mobile, tearing down mobile cards.");
          window.teardownMobileDetailCards();
          return;
        }

        // If mobile-detail-cards already exists, remove all instances for a fresh render
        console.log(`[renderMobileDetailCards] Before removal: ${document.querySelectorAll('.mobile-detail-cards').length} .mobile-detail-cards elements present.`);
        document.querySelectorAll('.mobile-detail-cards').forEach(cardEl => {
            console.log("[renderMobileDetailCards] Found existing mobile cards, removing for fresh render.");
            cardEl.remove();
        });
        console.log(`[renderMobileDetailCards] After removal: ${document.querySelectorAll('.mobile-detail-cards').length} .mobile-detail-cards elements present.`);

        let dets = [];
        try{
          dets = await window.getDetails(lang);
          console.log("[renderMobileDetailCards] Details fetched for '" + lang + "': " + (dets ? dets.length : 'None'));
        }catch(e){
          console.error("[renderMobileDetailCards] Error fetching details for '" + lang + "':", e);
          dets = [];
        }
        if(!Array.isArray(dets) || dets.length === 0) { console.log("[renderMobileDetailCards] No details available for '" + lang + "', exiting."); return; }

        // Flatten all services from all categories into a single cards array
        const cardsFlat = [];
        dets.forEach(section => {
          const iconFallback = section.icon || '';
          (Array.isArray(section.services) ? section.services : []).forEach(svc => {
            const card = Object.assign({}, svc);
            if(!card.icon) card.icon = iconFallback;
            if(!card.h3) card.h3 = card.title || card.name || '';
            cardsFlat.push(card);
          });
        });
        if(!cardsFlat.length) { console.log("[renderMobileDetailCards] No flattened cards to render for '" + lang + "', exiting."); return; }

        // Detach desktop nodes from DOM to avoid layout pushes on mobile
        const cardsContainer = document.querySelector('.cards-container');
        if(cardsContainer && !window.detached.cards){ // Use window.detached
          console.log("[renderMobileDetailCards] Detaching desktop cards container.");
          window.detached.cards = cardsContainer;
          window.detached.cardsParent = cardsContainer.parentNode;
          window.detached.cardsNext = cardsContainer.nextSibling;
          window.detached.cardsParent.removeChild(cardsContainer);
        }
        const panel = document.querySelector('aside.detail-panel');
        if(panel && !window.detached.panel){ // Use window.detached
          console.log("[renderMobileDetailCards] Detaching desktop detail panel.");
          window.detached.panel = panel;
          window.detached.panelParent = panel.parentNode;
          window.detached.panelNext = panel.nextSibling;
          window.detached.panelParent.removeChild(panel);
        }
        const backdrop = document.getElementById('detailBackdrop');
        if(backdrop && !window.detached.backdrop){ // Use window.detached
          console.log("[renderMobileDetailCards] Detaching desktop backdrop.");
          window.detached.backdrop = backdrop;
          window.detached.backdropParent = backdrop.parentNode;
          window.detached.backdropNext = backdrop.nextSibling;
          window.detached.backdropParent.removeChild(backdrop);
        }

        // Create wrapper and inject rendered detail-cards markup
        const mobileDetailContainer = document.createElement('div');
        mobileDetailContainer.className = 'mobile-detail-cards';
        mobileDetailContainer.style.padding = '1rem';
        mobileDetailContainer.style.display = 'none'; // Hide before updating content
        try{
          mobileDetailContainer.innerHTML = window.renderDetailCardsFromData(cardsFlat);
          console.log("[renderMobileDetailCards] HTML rendered to mobileDetailContainer for '" + lang + "'. First card title: " + (mobileDetailContainer.querySelector('.detail-card h3')?.textContent || 'N/A'));
        }catch(e){ mobileDetailContainer.textContent = 'Services unavailable.'; console.error("[renderMobileDetailCards] Error rendering mobile cards for '" + lang + "':", e); }

        // Append mobile container into main (safe place)
        const main = document.querySelector('main') || document.body;
        console.log(`[renderMobileDetailCards] Before appending to main: ${main.children.length} children in main.`);
        main.appendChild(mobileDetailContainer);
        // Force reflow/repaint
        mobileDetailContainer.offsetHeight; // Trigger reflow
        mobileDetailContainer.style.display = 'block'; // Show after reflow
        console.log("[renderMobileDetailCards] mobileDetailContainer appended to main for '" + lang + "'.");
        console.log(`[renderMobileDetailCards] After appending to main: ${main.children.length} children in main.`);
        


        console.log("[renderMobileDetailCards] END: Rendered for language '" + lang + "'");
        window.updateCardCounts(); // Update card counts after mobile cards are rendered
      }



      function teardownMobileDetailCards(){
        const existing = document.querySelector('.mobile-detail-cards');
        if(existing) existing.remove();

        // restore detached desktop nodes if present
        if(window.detached.cards){ // Use window.detached
          try{
            if(window.detached.cardsNext) window.detached.cardsParent.insertBefore(window.detached.cards, window.detached.cardsNext);
            else window.detached.cardsParent.appendChild(window.detached.cards);
          }catch(e){ /* ignore */ }
          window.detached.cards = null; window.detached.cardsParent = null; window.detached.cardsNext = null;
        }

        if(window.detached.panel){ // Use window.detached
          try{
            if(window.detached.panelNext) window.detached.panelParent.insertBefore(window.detached.panel, window.detached.panelNext);
            else window.detached.panelParent.appendChild(window.detached.panel);
          }catch(e){}
          window.detached.panel = null; window.detached.panelParent = null; window.detached.panelNext = null;
        }

        if(window.detached.backdrop){ // Use window.detached
          try{
            if(window.detached.backdropNext) window.detached.backdropParent.insertBefore(window.detached.backdrop, window.detached.backdropNext);
            else window.detached.backdropParent.appendChild(window.detached.backdrop);
          }catch(e){}
          window.detached.backdrop = null; window.detached.backdropParent = null; window.detached.backdropNext = null;
        }
      }

      document.addEventListener('DOMContentLoaded', ()=>{ const initialLang = window.getSavedLang() || 'fr'; window.renderMobileDetailCards(initialLang); });
      window.addEventListener('resize', ()=>{ const currentLang = window.getSavedLang() || 'fr'; window.renderMobileDetailCards(currentLang); });
      // Re-render on language / content refresh events
      document.addEventListener('redrawNavCanvas', ()=>{ const currentLang = window.getSavedLang() || 'fr'; window.renderMobileDetailCards(currentLang); });

      // Explicitly expose functions to global scope
      window.renderMobileDetailCards = renderMobileDetailCards;
      window.teardownMobileDetailCards = teardownMobileDetailCards;
    })();

    // --- Card Counter System ---
    (function(){
      let cardCounterDisplay = null;

      function createCardCounterDisplay(){
        if(cardCounterDisplay) return; // Already created

        cardCounterDisplay = document.createElement('div');
        cardCounterDisplay.id = 'cardCounterDisplay';
        cardCounterDisplay.style.position = 'fixed';
        cardCounterDisplay.style.bottom = '5px';
        cardCounterDisplay.style.left = '5px';
        cardCounterDisplay.style.background = 'rgba(0,0,0,0.7)';
        cardCounterDisplay.style.color = 'white';
        cardCounterDisplay.style.padding = '5px 8px';
        cardCounterDisplay.style.borderRadius = '5px';
        cardCounterDisplay.style.fontSize = '12px';
        cardCounterDisplay.style.zIndex = '99999';
        document.body.appendChild(cardCounterDisplay);
      }

      function updateCardCounts(){
        createCardCounterDisplay(); // Ensure display exists

        let desktopCardCount = 0;
        let mobileCardCount = 0;

        // Count all desktop service cards
        const desktopCards = document.querySelectorAll('.service-card');
        desktopCardCount = desktopCards.length;

        // Count mobile cards (only if mobile container is present and visible)
        const mobileContainer = document.querySelector('.mobile-detail-cards');
        if (mobileContainer && getComputedStyle(mobileContainer).display !== 'none') {
          const mobileDetailCards = mobileContainer.querySelectorAll('.detail-card');
          mobileCardCount = mobileDetailCards.length;
        }

        cardCounterDisplay.textContent = `Cards: Desktop(${desktopCardCount}) Mobile(${mobileCardCount})`;
      }

      // Initial call and hooks to update
      document.addEventListener('DOMContentLoaded', updateCardCounts);
      window.addEventListener('resize', updateCardCounts);

      // Expose globally for direct calls from other functions
      window.updateCardCounts = updateCardCounts;
    })();
})();