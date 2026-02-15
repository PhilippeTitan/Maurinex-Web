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

    const desktopLangToggle = document.getElementById('desktopLangToggle');
    if (desktopLangToggle) {
        desktopLangToggle.textContent = (lang || 'fr').toUpperCase();
    }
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

    const desktopLangToggle = document.getElementById('desktopLangToggle');
    if (desktopLangToggle) {
        const lang = (window.getSavedLang && window.getSavedLang()) || 'fr';
        desktopLangToggle.textContent = lang.toUpperCase();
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
        const isMobile = window.innerWidth <= 768;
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

    const scrollOptions = { passive: true };
    homeScroll.addEventListener('scroll', () => updateThumbPosition(), scrollOptions);
    socialScroll.addEventListener('scroll', () => updateThumbPosition(), scrollOptions);
    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 768) updateThumbPosition();
    }, scrollOptions);
    
    window.addEventListener('resize', () => {
        generateStaticPath();
        updateThumbPosition();
    });
    
    document.addEventListener('mousemove', (e) => {
        const isSocial = document.body.classList.contains('view-social-active');
        const activeTrigger = isSocial ? triggerLeft : triggerRight;
        const rect = activeTrigger.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - (rect.left + rect.width/2), e.clientY - (rect.top + rect.height/2));
        if (dist < 300) thumbPath.classList.add('breathing');
        else thumbPath.classList.remove('breathing');
    });

    const observer = new MutationObserver(() => {
        generateStaticPath();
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
        homeScroll.addEventListener('scroll', () => {
            const sectionRect = scrollSection.getBoundingClientRect();
            const sectionTop = sectionRect.top;
            const windowHeight = window.innerHeight;
            const sectionHeight = scrollSection.offsetHeight;
            
            const maxTranslate = -250; 

            let scrollProgress = -sectionTop / (sectionHeight - windowHeight);
            
            if (homeScroll.scrollTop < 50) {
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
                
                if (h1Brand) h1Brand.style.filter = filter;
                
                scrollText.style.transform = `translateY(${maxTranslate}vh)`;
            }
        });
    }
});
