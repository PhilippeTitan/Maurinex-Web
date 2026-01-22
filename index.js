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
    // Initial fade in for title
    const brand = document.querySelector('.pre-animate');
    if(brand) {
        // specific animation trigger if needed
    }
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

// --- Scroll Animation Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const homeScroll = document.getElementById('homeScroll');
    const scrollSection = document.getElementById('scrollSection');
    // Target home elements, fixed header, and background image
    const homeElements = document.getElementById('homeElements'); 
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
            
            // Reversibility: Clamp and handle boundaries
            if (scrollProgress < 0) {
                const filter = `blur(0px) brightness(1)`;
                homeElements.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                scrollText.style.transform = `translateY(0vh)`;
                return;
            }
            if (scrollProgress > 1) {
                const filter = `blur(0px) brightness(1)`;
                homeElements.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                scrollText.style.transform = `translateY(-300vh)`;
                return;
            }

            // Phase 1: Blur & Dim Elements + Header + BG (0 - 0.15)
            if (scrollProgress <= 0.15) {
                const p = scrollProgress / 0.15;
                const blur = p * 10;
                const brightness = 1 - (p * 0.6);
                const filter = `blur(${blur}px) brightness(${brightness})`;
                
                homeElements.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                scrollText.style.transform = `translateY(0vh)`;
            } 
            // Phase 2: Scroll About Text (0.15 - 0.85)
            else if (scrollProgress > 0.15 && scrollProgress <= 0.85) {
                const filter = `blur(10px) brightness(0.4)`;
                homeElements.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                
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
                
                homeElements.style.filter = filter;
                if (siteHeader) siteHeader.style.filter = filter;
                if (backgroundImage) backgroundImage.style.filter = filter;
                scrollText.style.transform = `translateY(-300vh)`;
            }
        });
    }
});
