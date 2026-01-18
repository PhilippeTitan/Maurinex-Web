document.addEventListener('DOMContentLoaded', () => {
  const homeAboutTextElement = document.querySelector('#section-about .fade-text');

  if (!homeAboutTextElement) return;

  const observerOptions = {
    root: null, // relative to the viewport
    rootMargin: '0px',
    threshold: 0.1 // Trigger when 10% of the element is visible
  };

  const aboutObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        homeAboutTextElement.classList.add('animate-in-blur');
        observer.unobserve(entry.target); // Stop observing once animated
      }
    });
  }, observerOptions);

  aboutObserver.observe(homeAboutTextElement);
});

// Define the page-specific translation hook for app.js
window.applyPageSpecificTranslations = (lang, translations) => {
  const mainLeadText = document.querySelector('#section-lead .fade-text');
  const homeAboutText = document.querySelector('#section-about .fade-text');
  
  // Modal Elements
  const ctaText = document.querySelector('.cta-text');
  const modalTitle = document.querySelector('.modal-header h2');
  const modalDesc = document.querySelector('.modal-header p');
  const labels = document.querySelectorAll('.form-group label');
  const submitBtn = document.querySelector('.submit-btn');

  if (mainLeadText) {
    mainLeadText.textContent = (translations && translations['main.lead']) || 'Services That Reflect';
  }
  if (homeAboutText) {
    homeAboutText.textContent = (translations && translations['about.lead']) || 'About Us';
  }
  
  // CTA & Modal Translations
  if (ctaText) ctaText.textContent = (translations && translations['home.cta']) || 'Get in Touch';
  if (modalTitle) modalTitle.textContent = (translations && translations['home.modal_title']) || 'Direct Uplink';
  if (modalDesc) modalDesc.textContent = (translations && translations['home.modal_desc']) || 'Send a secure message directly to our team.';
  if (submitBtn) submitBtn.textContent = (translations && translations['contact.send']) || 'Transmit';
  
  if (labels.length > 0) {
      if (labels[0]) labels[0].textContent = (translations && translations['contact.name_label']) || 'Name';
      if (labels[1]) labels[1].textContent = (translations && translations['contact.email_label']) || 'Email';
      if (labels[2]) labels[2].textContent = (translations && translations['contact.message_label']) || 'Project Description';
  }

  // Trigger redraw for brand logo if it depends on translations
  if (window.applyLogoChars) {
    window.applyLogoChars(document.querySelector('.h1-brand'));
  }
};

// Modal Logic
window.openContactModal = function() {
  const modal = document.getElementById('contactModal');
  
  // Auto-fill Logic (Phase 1)
  try {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{}');
    if (auth.isLoggedIn && auth.user) {
      const nameInput = document.getElementById('cName');
      const emailInput = document.getElementById('cEmail');
      
      if (nameInput && !nameInput.value) nameInput.value = auth.user.username || '';
      if (emailInput && !emailInput.value) emailInput.value = auth.user.email || '';
    }
  } catch (e) {
    console.warn('Auto-fill failed', e);
  }

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; // Lock scroll
}

window.closeContactModal = function() {
  const modal = document.getElementById('contactModal');
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = ''; // Unlock scroll
}

// Close on backdrop click
document.getElementById('contactModal')?.addEventListener('click', (e) => {
  if (e.target.id === 'contactModal') {
    closeContactModal();
  }
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.getElementById('contactModal')?.classList.contains('active')) {
    closeContactModal();
  }
});