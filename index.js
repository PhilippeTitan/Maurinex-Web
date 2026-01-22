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
    // Changed: Target the wrapper containing Image + Content
    const scrollBackground = document.getElementById('homePageWrapper'); 
    const scrollText = document.getElementById('scrollText');

    if (homeScroll && scrollSection && scrollBackground && scrollText) {
        homeScroll.addEventListener('scroll', () => {
            const sectionRect = scrollSection.getBoundingClientRect();
            const sectionTop = sectionRect.top;
            const windowHeight = window.innerHeight;
            const sectionHeight = scrollSection.offsetHeight;
            
            // Calculate progress (0 when section hits top, 1 when section finishes)
            let scrollProgress = -sectionTop / (sectionHeight - windowHeight);
            
            // Clamp progress between 0 and 1
            if (scrollProgress < 0) {
                scrollBackground.style.filter = `blur(0px) brightness(1)`;
                scrollText.style.transform = `translateY(0vh)`;
                return;
            }
            if (scrollProgress > 1) {
                scrollBackground.style.filter = `blur(0px) brightness(1)`;
                scrollText.style.transform = `translateY(-300vh)`;
                return;
            }

            // Phase 1: Blur (0 - 0.15)
            if (scrollProgress <= 0.15) {
                const blur = (scrollProgress / 0.15) * 10;
                // Brightness 1 -> 0.4
                const brightness = 1 - (scrollProgress / 0.15) * 0.6;
                
                scrollBackground.style.filter = `blur(${blur}px) brightness(${Math.max(0.4, brightness)})`;
                scrollText.style.transform = `translateY(0vh)`;
            } 
            // Phase 2: Scroll Text (0.15 - 0.80)
            else if (scrollProgress > 0.15 && scrollProgress <= 0.80) {
                scrollBackground.style.filter = `blur(10px) brightness(0.4)`;
                
                const textProgress = (scrollProgress - 0.15) / 0.65;
                const translateY = -(textProgress * 300); // 0 to -300vh
                
                scrollText.style.transform = `translateY(${translateY}vh)`;
            }
            // Phase 3: Exit Text (0.80 - 0.90)
            else if (scrollProgress > 0.80 && scrollProgress <= 0.90) {
                scrollBackground.style.filter = `blur(10px) brightness(0.4)`;
                scrollText.style.transform = `translateY(-300vh)`;
            }
            // Phase 4: Unblur (0.90 - 1.0)
            else {
                const unblurProgress = (scrollProgress - 0.90) / 0.10;
                const blur = 10 * (1 - unblurProgress);
                const brightness = 0.4 + (0.6 * unblurProgress);
                
                scrollBackground.style.filter = `blur(${blur}px) brightness(${brightness})`;
                scrollText.style.transform = `translateY(-300vh)`;
            }
        });
    }
});
