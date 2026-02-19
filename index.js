// Slide Mechanism
function slideToSocial() {
  document.body.classList.add('view-social-active');
}

function slideToMain() {
  document.body.classList.remove('view-social-active');
}

// Ensure global access for onclick attributes
window.slideToSocial = slideToSocial;
window.slideToMain = slideToMain;

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll('.scroll-fade-section').forEach(section => {
  observer.observe(section);
});

// --- Page Specific Translations ---
function forceTranslateAbout() {
    const lang = window.getSavedLang() || 'fr';
    if (window.MaurinexTranslations && window.MaurinexTranslations.translations[lang]) {
        const translations = window.MaurinexTranslations.translations[lang];
        const aboutText = translations['about.lead'];
        if (aboutText) {
            const homeAbout = document.querySelector('.text-block [data-i18n="about.lead"]');
            if (homeAbout) {
                homeAbout.textContent = aboutText;
                homeAbout.style.opacity = '1';
                console.log("[index.js] About lead text force-translated.");
            }
        }
    }
}

function renderDesktopServicesDropdown(lang) {
    const dropdown = document.getElementById('desktopServicesDropdown');
    if (!dropdown) return;

    const currentLang = lang || (window.getSavedLang && window.getSavedLang()) || 'fr';
    const detailsByLang = window.MaurinexTranslations && window.MaurinexTranslations.serviceDetails;
    const serviceDetails = (detailsByLang && detailsByLang[currentLang]) || [];

    const allLabelByLang = { fr: 'Tous les services', en: 'All Services', es: 'Todos los servicios' };
    const allLabel = allLabelByLang[currentLang] || allLabelByLang.en;
    const buyMoreLabelByLang = { fr: 'Acheter plus', en: 'Buy More', es: 'Comprar más' };
    const checkoutLabelByLang = { fr: 'Checkout', en: 'Checkout', es: 'Checkout' };
    const buyMoreLabel = buyMoreLabelByLang[currentLang] || buyMoreLabelByLang.en;
    const checkoutLabel = checkoutLabelByLang[currentLang] || checkoutLabelByLang.en;
    const cartCount = (() => {
        try {
            if (window.cart && typeof window.cart.getItems === 'function') return window.cart.getItems().length;
            return JSON.parse(localStorage.getItem('maurinex_cart') || '[]').length;
        } catch (_) {
            return 0;
        }
    })();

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

    const currentLang = lang || (window.getSavedLang && window.getSavedLang()) || 'fr';
    const auth = (() => {
        try { return JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}'); }
        catch (_) { return { isLoggedIn: false }; }
    })();
    const user = auth && auth.user ? auth.user : {};
    const isLoggedIn = !!(auth && auth.isLoggedIn);
    const displayName = (user.username || 'Maurinex').toString();
    const safeName = displayName.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const avatarCandidate = isLoggedIn
        ? (user.avatarUrl || user.avatar || user.profilePicture || user.photoURL || user.pfp || '')
        : '';
    const safeAvatar = String(avatarCandidate || '').replace(/"/g, '&quot;');
    const pfpHtml = safeAvatar
        ? `<img src="${safeAvatar}" alt="Profile">`
        : `<img src="/assets/img/ico.jpeg" alt="Profile">`;
    const labels = { fr: 'FR', en: 'EN', es: 'ES' };
    const order = ['fr', 'en', 'es'];
    const langButtons = order.map((code) => `
        <button class="desktop-utility-lang-btn${code === currentLang ? ' is-active' : ''}" data-lang="${code}" type="button" onclick="window.applyLang && window.applyLang('${code}'); return false;">
            ${labels[code]}
        </button>
    `).join('');
    const authActions = isLoggedIn
        ? `
            <div class="desktop-utility-list">
                <a class="desktop-utility-item" href="/profile/">
                    <span class="desktop-utility-item-icon">P</span>
                    <span>Profile</span>
                </a>
                <button class="desktop-utility-item" type="button" data-action="logout">
                    <span class="desktop-utility-item-icon">X</span>
                    <span>Logout</span>
                </button>
            </div>
            <div class="desktop-utility-divider"></div>
          `
        : `
            <div class="desktop-utility-list">
                <a class="desktop-utility-item" href="/login/">
                    <span class="desktop-utility-item-icon">L</span>
                    <span>Login</span>
                </a>
                <a class="desktop-utility-item" href="/login/">
                    <span class="desktop-utility-item-icon">S</span>
                    <span>Sign Up</span>
                </a>
            </div>
            <div class="desktop-utility-divider"></div>
          `;

    dropdown.innerHTML = `
        <div class="desktop-utility-profile">
            <div class="desktop-utility-pfp">
                ${pfpHtml}
            </div>
            <div class="desktop-utility-name">${safeName}</div>
        </div>
        ${authActions}
        <div class="desktop-utility-lang">
            ${langButtons}
        </div>
    `;

    dropdown.addEventListener('mousedown', (e) => {
        const btn = e.target.closest('.desktop-utility-lang-btn');
        if (!btn) return;
        e.preventDefault();
        const nextLang = btn.getAttribute('data-lang');
        if (nextLang && window.applyLang) window.applyLang(nextLang);
    });

    const logoutBtn = dropdown.querySelector('[data-action="logout"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('maurinex_auth');
            if (typeof window.syncAuthState === 'function') window.syncAuthState();
            window.location.href = '/';
        });
    }
}

window.applyPageSpecificTranslations = (lang, translations) => {
    const aboutText = translations['about.lead'];
    if (aboutText) {
        const homeAbout = document.querySelector('.text-block [data-i18n="about.lead"]');
        if (homeAbout) {
            homeAbout.textContent = aboutText;
            homeAbout.style.opacity = '1';
        }
    }

    // Update WhatsApp link href
    const whatsappLink = document.querySelector('.social-btn.whatsapp');
    const whatsappNum = translations['contact.whatsapp'];
    if (whatsappLink && whatsappNum) {
        const cleanNum = whatsappNum.replace(/\s+/g, '').replace(/^\+/, '');
        whatsappLink.href = `https://wa.me/${cleanNum}`;
    }

    renderDesktopServicesDropdown(lang);
    renderDesktopUtilityMenu(lang);
};

window.cycleDesktopLang = () => {
    const langOrder = ['fr', 'en', 'es'];
    const current = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
    const currentIndex = langOrder.indexOf(current);
    const next = langOrder[(currentIndex + 1) % langOrder.length];
    if (window.applyLang) window.applyLang(next);
};

document.addEventListener('DOMContentLoaded', () => {
    window.markComponentLoaded('IndexInit');
    
    // Initial check for translations
    if (window.MaurinexTranslations) {
        window.markComponentLoaded('TranslationsLoaded');
        forceTranslateAbout();
    } else {
        const retryTranslations = setInterval(() => {
          if (window.MaurinexTranslations) {
            window.markComponentLoaded('TranslationsLoaded');
            forceTranslateAbout();
            clearInterval(retryTranslations);
            window.markPageReady(['IndexInit', 'TranslationsLoaded', 'SocialAssistanceInit']);
          }
        }, 100);
    }
    window.markPageReady(['IndexInit', 'TranslationsLoaded', 'SocialAssistanceInit']);

    const lang = (window.getSavedLang && window.getSavedLang()) || 'fr';
    renderDesktopServicesDropdown(lang);
    renderDesktopUtilityMenu(lang);
    const utilityMenu = document.getElementById('desktopUtilityMenu');
    if (utilityMenu) {
        const refreshUtilityMenu = () => renderDesktopUtilityMenu((window.getSavedLang && window.getSavedLang()) || 'fr');
        utilityMenu.addEventListener('mouseenter', refreshUtilityMenu);
    }

    window.addEventListener('cartUpdated', () => {
        renderDesktopServicesDropdown((window.getSavedLang && window.getSavedLang()) || 'fr');
    });

    const desktopNav = document.querySelector('.desktop-floating-right');
    if (desktopNav) {
        const navItems = Array.from(desktopNav.querySelectorAll(':scope > .desktop-nav-link, :scope > .desktop-services-menu > .desktop-nav-link, :scope > .desktop-utility-menu > .desktop-nav-link'));
        if (navItems.length > 0) {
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

            desktopNav.addEventListener('mouseleave', () => {
                desktopNav.classList.remove('is-bubble-active');
            });
        }
    }
});

// --- Minimalist 'Hug' Scrollbar Logic ---
(function() {
    const homeScroll = document.getElementById('homeScroll');
    const socialScroll = document.getElementById('socialScroll');
    const thumbPath = document.getElementById('minimalThumb');
    const trackPath = document.getElementById('minimalTrack');
    const triggerRight = document.getElementById('triggerRight');
    const triggerLeft = document.getElementById('triggerLeft');
    
    if (!homeScroll || !thumbPath || !trackPath || !triggerRight) return;

    let totalPathLength = 0;

    function generateStaticPath() {
        const isSocial = document.body.classList.contains('view-social-active');
        const windowHeight = window.innerHeight;
        const windowWidth = window.innerWidth;
        const headerHeight = 75; 
        
        const activeTrigger = isSocial ? triggerLeft : triggerRight;
        const rect = activeTrigger.getBoundingClientRect();
        
        const pathX = isSocial ? 2 : windowWidth - 2; 
        const hugDirection = isSocial ? 1 : -1; 
        const hugWidth = 55 * hugDirection;
        
        const obstacleY = rect.top + (rect.height / 2);
        const buttonHalfH = rect.height / 2;
        const transitionZone = 40; 

        let d = `M ${pathX},${headerHeight}`; 
        const segments = 200; 
        
        for (let i = 0; i <= segments; i++) {
            const y = headerHeight + (i / segments) * (windowHeight - headerHeight);
            let x = pathX;
            
            const distY = Math.abs(y - obstacleY);
            if (distY < buttonHalfH + transitionZone) {
                if (distY <= buttonHalfH) {
                    x = pathX + hugWidth;
                } else {
                    const normalizedDist = (distY - buttonHalfH) / transitionZone;
                    const smooth = 1 - (3 * Math.pow(normalizedDist, 2) - 2 * Math.pow(normalizedDist, 3));
                    x = pathX + (smooth * hugWidth);
                }
            }
            d += ` L ${x},${y}`;
        }

        trackPath.setAttribute('d', d);
        thumbPath.setAttribute('d', d); 
        totalPathLength = thumbPath.getTotalLength();
        
        const thumbHeight = 60;
        thumbPath.style.strokeDasharray = `${thumbHeight} ${totalPathLength}`;
        updateThumbPosition();
    }

    function updateThumbPosition() {
        const isMobile = document.body.classList.contains('is-mobile');
        const isSocial = document.body.classList.contains('view-social-active');
        const activeContainer = isSocial ? socialScroll : homeScroll;
        
        const windowHeight = window.innerHeight;
        let scrollHeight, scrollTop;

        if (isMobile) {
            scrollHeight = document.documentElement.scrollHeight;
            scrollTop = window.scrollY;
        } else {
            scrollHeight = activeContainer.scrollHeight;
            scrollTop = activeContainer.scrollTop;
        }

        const scrollProgress = scrollHeight > windowHeight ? (scrollTop / (scrollHeight - windowHeight)) : 0;
        
        const thumbHeight = 60;
        const offset = -scrollProgress * (totalPathLength - thumbHeight);
        thumbPath.style.strokeDashoffset = offset;
    }

    let thumbTicking = false;
    const scheduleThumbUpdate = () => {
        if (thumbTicking) return;
        thumbTicking = true;
        requestAnimationFrame(() => {
            thumbTicking = false;
            updateThumbPosition();
        });
    };

    const scrollOptions = { passive: true };
    homeScroll.addEventListener('scroll', scheduleThumbUpdate, scrollOptions);
    socialScroll.addEventListener('scroll', scheduleThumbUpdate, scrollOptions);
    window.addEventListener('scroll', () => {
        if (document.body.classList.contains('is-mobile')) scheduleThumbUpdate();
    }, scrollOptions);
    
    window.addEventListener('resize', () => {
        generateStaticPath();
        scheduleThumbUpdate();
    });

    let pointerTicking = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let triggerCenter = { x: 0, y: 0 };
    const breathRadiusSq = 300 * 300;

    const recalcTriggerCenter = () => {
        const isSocial = document.body.classList.contains('view-social-active');
        const activeTrigger = isSocial ? triggerLeft : triggerRight;
        const rect = activeTrigger.getBoundingClientRect();
        triggerCenter = {
            x: rect.left + (rect.width / 2),
            y: rect.top + (rect.height / 2),
        };
    };

    const updateBreathingState = () => {
        pointerTicking = false;
        const dx = lastPointerX - triggerCenter.x;
        const dy = lastPointerY - triggerCenter.y;
        const distSq = (dx * dx) + (dy * dy);
        thumbPath.classList.toggle('breathing', distSq < breathRadiusSq);
    };

    recalcTriggerCenter();
    document.addEventListener('mousemove', (e) => {
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        if (pointerTicking) return;
        pointerTicking = true;
        requestAnimationFrame(updateBreathingState);
    }, { passive: true });

    const observer = new MutationObserver(() => {
        generateStaticPath();
        recalcTriggerCenter();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    
    generateStaticPath();
})();

// --- Scroll Animation Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const homeScroll = document.getElementById('homeScroll');
    const scrollSection = document.getElementById('scrollSection');
    const homeElements = document.getElementById('homeElements'); 
    const h1Brand = homeElements ? homeElements.querySelector('h1') : null;
    const sectionLead = homeElements ? document.getElementById('section-lead') : null;
    const ctaButton = homeElements ? homeElements.querySelector('.cta-button') : null;
    const scrollHint = homeElements ? homeElements.querySelector('.scroll-hint') : null;
    
    const siteHeader = document.querySelector('.site-header');
    const backgroundImage = document.querySelector('.background-image');
    const scrollText = document.getElementById('scrollText');

    if (homeScroll && scrollSection && homeElements && scrollText) {
        const handleScroll = () => {
            const isMobile = document.body.classList.contains('is-mobile');
            if (isMobile) {
                const clearFilter = `blur(0px) brightness(1)`;
                if (h1Brand) h1Brand.style.filter = clearFilter;
                if (sectionLead) sectionLead.style.filter = clearFilter;
                if (ctaButton) ctaButton.style.filter = clearFilter;
                if (scrollHint) scrollHint.style.filter = clearFilter;
                if (siteHeader) siteHeader.style.filter = clearFilter;
                if (backgroundImage) backgroundImage.style.filter = clearFilter;
                scrollText.style.transform = `translateY(0vh)`;
                return;
            }
            const scrollTop = isMobile ? window.scrollY : homeScroll.scrollTop;
            const scrollRange = isMobile
                ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
                : Math.max(1, homeScroll.scrollHeight - homeScroll.clientHeight);
            
            const maxTranslate = -250; 

            let scrollProgress = scrollTop / scrollRange;
            scrollProgress = Math.max(0, Math.min(1, scrollProgress));
            
            if (scrollTop < 50) {
                scrollProgress = 0;
            }

            const resetFilters = () => {
                const clearFilter = `blur(0px) brightness(1)`;
                if (h1Brand) h1Brand.style.filter = clearFilter;
                if (sectionLead) sectionLead.style.filter = clearFilter;
                if (ctaButton) ctaButton.style.filter = clearFilter;
                if (scrollHint) scrollHint.style.filter = clearFilter;
                if (siteHeader) siteHeader.style.filter = clearFilter;
                if (backgroundImage) backgroundImage.style.filter = clearFilter;
            };

            if (scrollProgress <= 0) {
                resetFilters();
                scrollText.style.transform = `translateY(0vh)`;
                return;
            }
            if (scrollProgress > 1) {
                resetFilters();
                scrollText.style.transform = `translateY(${maxTranslate}vh)`;
                return;
            }

            const h1Start = 0.20;
            const h1End = 0.35;
            let h1Blur = 0;
            let h1Brightness = 1;
            
            if (scrollProgress > h1Start) {
                const hp = Math.min(1, (scrollProgress - h1Start) / (h1End - h1Start));
                h1Blur = hp * 10;
                h1Brightness = 1 - (hp * 0.6);
            }
            const h1Filter = `blur(${h1Blur}px) brightness(${h1Brightness})`;

            if (scrollProgress <= 0.15) {
                const p = scrollProgress / 0.15;
                const blur = p * 10;
                const brightness = 1 - (p * 0.6);
                
                const otherFilter = `blur(${blur}px) brightness(${brightness})`;
                if (sectionLead) sectionLead.style.filter = otherFilter;
                if (ctaButton) ctaButton.style.filter = otherFilter;
                if (scrollHint) scrollHint.style.filter = otherFilter;
                if (siteHeader) siteHeader.style.filter = otherFilter;
                if (backgroundImage) backgroundImage.style.filter = otherFilter;
                
                if (h1Brand) h1Brand.style.filter = h1Filter;
                
                scrollText.style.transform = `translateY(0vh)`;
            } 
            else if (scrollProgress > 0.15 && scrollProgress <= 0.85) {
                const mainFilter = `blur(10px) brightness(0.4)`;
                if (sectionLead) sectionLead.style.filter = mainFilter;
                if (ctaButton) ctaButton.style.filter = mainFilter;
                if (scrollHint) scrollHint.style.filter = mainFilter;
                if (siteHeader) siteHeader.style.filter = mainFilter;
                if (backgroundImage) backgroundImage.style.filter = mainFilter;
                
                if (h1Brand) h1Brand.style.filter = h1Filter;
                
                const p = (scrollProgress - 0.15) / 0.70;
                const translateY = p * maxTranslate; 
                
                scrollText.style.transform = `translateY(${translateY}vh)`;
            }
            else {
                const p = (scrollProgress - 0.85) / 0.15;
                const blur = 10 * (1 - p);
                const brightness = 0.4 + (p * 0.6);
                const filter = `blur(${blur}px) brightness(${brightness})`;
                
                if (sectionLead) sectionLead.style.filter = filter;
                if (ctaButton) ctaButton.style.filter = filter;
                if (scrollHint) scrollHint.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                
                if (h1Brand) h1Brand.style.filter = h1Filter;
                
                scrollText.style.transform = `translateY(${maxTranslate}vh)`;
            }
        };

        homeScroll.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('scroll', handleScroll, { passive: true });
    }
});
