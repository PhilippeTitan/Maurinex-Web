// Initialize Lucide icons
// lucide.createIcons();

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

// --- Existing Logic ---

function openContactModal() {
  const modal = document.getElementById('contactModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }
}

function closeContactModal() {
  const modal = document.getElementById('contactModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
  }
}

function openSocialsModal() {
  // Close the main contact modal first if open
  closeContactModal();
  
  const modal = document.getElementById('socialsModal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeSocialsModal() {
  const modal = document.getElementById('socialsModal');
  if (modal) {
    modal.classList.remove('active');
    // If we came from the contact modal, maybe restore that? 
    // For now, let's just clear the overflow lock if no other modals are open.
    // Simpler: Just restore scrolling.
    document.body.style.overflow = '';
  }
}

// Close modals when clicking outside
window.onclick = function(event) {
  const contactModal = document.getElementById('contactModal');
  const socialsModal = document.getElementById('socialsModal');
  
  if (event.target === contactModal) {
    closeContactModal();
  }
  if (event.target === socialsModal) {
    closeSocialsModal();
  }
}

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      
      // Specifically trigger the blur-in for the text if it's the about section
      if (entry.target.id === 'section-about') {
        const text = entry.target.querySelector('.fade-text');
        if (text) text.classList.add('animate-in-blur');
      }
    }
  });
}, observerOptions);

document.querySelectorAll('.scroll-fade-section').forEach(section => {
  observer.observe(section);
});

document.addEventListener('DOMContentLoaded', () => {
    window.markComponentLoaded('IndexInit');
    // Ensure that page-specific actions that contribute to "loaded" state are tracked
    // For index.js, the main DOM content is usually enough, plus translations.
    // If there are async fetches or heavy animations, they should call markComponentLoaded.
    
    // As there are no explicit async data fetches mentioned here,
    // we assume DOMContentLoaded + Translations are sufficient for initial load.
    if (window.MaurinexTranslations) {
        window.markComponentLoaded('TranslationsLoaded');
    } else {
        // Fallback for translations if not immediately available
        const retryTranslations = setInterval(() => {
          if (window.MaurinexTranslations) {
            window.markComponentLoaded('TranslationsLoaded');
            clearInterval(retryTranslations);
            window.markPageReady(['IndexInit', 'TranslationsLoaded', 'SocialAssistanceInit']);
          }
        }, 100);
    }
    window.markPageReady(['IndexInit', 'TranslationsLoaded', 'SocialAssistanceInit']);
});

function handleAccountNavigation() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if (auth && auth.token) {
        // User is logged in, redirect to profile
        window.location.href = '/profile/';
    } else {
        // User is not logged in, redirect to login
        window.location.href = '/login/';
    }
}

// --- Page Specific Translations ---
window.applyPageSpecificTranslations = (lang, translations) => {
    const aboutText = translations['about.lead'];
    if (aboutText) {
        // Home Scroll About Text
        const homeAbout = document.querySelector('.text-block [data-i18n="about.lead"]');
        if (homeAbout) {
            // Apply a quick fade-out/in effect manually for the whole block
            homeAbout.style.opacity = 0;
            setTimeout(() => {
                homeAbout.textContent = aboutText;
                homeAbout.style.opacity = 1;
            }, 150);
        }
    }

    // Update WhatsApp link href without affecting inner HTML
    const whatsappLink = document.querySelector('.social-btn.whatsapp');
    const whatsappNum = translations['contact.whatsapp'];
    if (whatsappLink && whatsappNum) {
        const cleanNum = whatsappNum.replace(/\s+/g, '').replace(/^\+/, '');
        whatsappLink.href = `https://wa.me/${cleanNum}`;
    }
};

// --- Minimalist 'Hug' Scrollbar Logic ---
(function() {
    const homeScroll = document.getElementById('homeScroll');
    const socialScroll = document.getElementById('socialScroll');
    const thumbPath = document.getElementById('minimalThumb');
    const trackPath = document.getElementById('minimalTrack');
    const triggerRight = document.getElementById('triggerRight');
    const triggerLeft = document.getElementById('triggerLeft');
    const scrollContainer = document.getElementById('minimalScrollbar');
    
    if (!homeScroll || !thumbPath || !trackPath || !triggerRight) return;

    let totalPathLength = 0;

    function generateStaticPath() {
        const isSocial = document.body.classList.contains('view-social-active');
        const windowHeight = window.innerHeight;
        const windowWidth = window.innerWidth;
        const headerHeight = 75; // Header height from style.css
        
        // Decide which trigger to hug
        const activeTrigger = isSocial ? triggerLeft : triggerRight;
        const rect = activeTrigger.getBoundingClientRect();
        
        // Decide side and direction
        const pathX = isSocial ? 2 : windowWidth - 2; // 2px from edge
        const hugDirection = isSocial ? 1 : -1; // 1 = bulge right, -1 = bulge left
        const hugWidth = 55 * hugDirection;
        
        const obstacleY = rect.top + (rect.height / 2);
        const buttonHalfH = rect.height / 2;
        const transitionZone = 40; 

        let d = `M ${pathX},${headerHeight}`; // Start path below header
        const segments = 200; 
        
        for (let i = 0; i <= segments; i++) {
            // Distribute y across the remaining height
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
            // Use document-level scrolling for mobile
            scrollHeight = document.documentElement.scrollHeight;
            scrollTop = window.scrollY;
        } else {
            // Use container-level scrolling for desktop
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
    
    // Proximity logic
    document.addEventListener('mousemove', (e) => {
        const isSocial = document.body.classList.contains('view-social-active');
        const activeTrigger = isSocial ? triggerLeft : triggerRight;
        const rect = activeTrigger.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - (rect.left + rect.width/2), e.clientY - (rect.top + rect.height/2));
        if (dist < 300) thumbPath.classList.add('breathing');
        else thumbPath.classList.remove('breathing');
    });

    const observer = new MutationObserver(() => {
        // Trigger path regeneration when class changes
        generateStaticPath();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    
    generateStaticPath();
})();

// --- Scroll Animation Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const homeScroll = document.getElementById('homeScroll');
    const scrollSection = document.getElementById('scrollSection');
    // Target home elements, fixed header, and background image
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
            
            // Calculate progress (0 when section hits top, 1 when section finishes)
            let scrollProgress = -sectionTop / (sectionHeight - windowHeight);
            
            // Add a small buffer so it stays clear at the very top (matching header clearance)
            if (homeScroll.scrollTop < 50) {
                scrollProgress = 0;
            }

            // Function to reset filters
            const resetFilters = () => {
                const clearFilter = `blur(0px) brightness(1)`;
                if (h1Brand) h1Brand.style.filter = clearFilter;
                if (sectionLead) sectionLead.style.filter = clearFilter;
                if (ctaButton) ctaButton.style.filter = clearFilter;
                if (scrollHint) scrollHint.style.filter = clearFilter;
                if (siteHeader) siteHeader.style.filter = clearFilter;
                if (backgroundImage) backgroundImage.style.filter = clearFilter;
            };

            // Reversibility: Clamp and handle boundaries
            if (scrollProgress <= 0) {
                resetFilters();
                scrollText.style.transform = `translateY(0vh)`;
                return;
            }
            if (scrollProgress > 1) {
                resetFilters();
                scrollText.style.transform = `translateY(-300vh)`;
                return;
            }

            // Calculate Logo Filter independently for "hanging" effect
            const h1Start = 0.22;
            const h1End = 0.30;
            let h1Blur = 0;
            let h1Brightness = 1;
            
            if (scrollProgress > h1Start) {
                const hp = Math.min(1, (scrollProgress - h1Start) / (h1End - h1Start));
                h1Blur = hp * 10;
                h1Brightness = 1 - (hp * 0.6);
            }
            const h1Filter = `blur(${h1Blur}px) brightness(${h1Brightness})`;

            // Phase 1: Blur & Dim Elements + Header + BG (0 - 0.15)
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
            // Phase 2: Scroll About Text (0.15 - 0.85)
            else if (scrollProgress > 0.15 && scrollProgress <= 0.85) {
                const mainFilter = `blur(10px) brightness(0.4)`;
                if (sectionLead) sectionLead.style.filter = mainFilter;
                if (ctaButton) ctaButton.style.filter = mainFilter;
                if (scrollHint) scrollHint.style.filter = mainFilter;
                if (siteHeader) siteHeader.style.filter = mainFilter;
                if (backgroundImage) backgroundImage.style.filter = mainFilter;
                
                if (h1Brand) h1Brand.style.filter = h1Filter;
                
                const p = (scrollProgress - 0.15) / 0.70;
                const translateY = -(p * 300); // 0 to -300vh
                
                scrollText.style.transform = `translateY(${translateY}vh)`;
            }
            // Phase 3: Unblur & Restore (0.85 - 1.0)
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
                
                // h1 follows the general restore in Phase 3
                if (h1Brand) h1Brand.style.filter = filter;
                
                scrollText.style.transform = `translateY(-300vh)`;
            }
        });
    }
});