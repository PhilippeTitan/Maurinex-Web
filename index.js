// Initialize Lucide icons
// lucide.createIcons();

// Slide Mechanism
function slideToSocial() {
  const container = document.getElementById('slideContainer');
  if (container) {
    container.classList.add('slide-active');
  }
}

function slideToMain() {
  const container = document.getElementById('slideContainer');
  if (container) {
    container.classList.remove('slide-active');
  }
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
