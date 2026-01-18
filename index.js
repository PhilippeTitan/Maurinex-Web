document.addEventListener('DOMContentLoaded', () => {
  // Animation logic removed or kept minimal if needed
});

// Define the page-specific translation hook for app.js
window.applyPageSpecificTranslations = (lang, translations) => {
  const mainLeadText = document.querySelector('#section-lead .fade-text');
  
  // Hub Modal Elements
  const hubTitle = document.querySelector('.hub-info h2');
  const hubDesc = document.querySelector('.hub-desc');
  // const hubContactTitle = document.querySelector('.hub-contact-details h3'); // Removed title
  const secondaryBtn = document.querySelector('.secondary-hub-btn');
  
  const ctaText = document.querySelector('.cta-text');
  const modalTitle = document.querySelector('.modal-header h2');
  const modalDesc = document.querySelector('.modal-header p');
  const labels = document.querySelectorAll('.form-group label');
  const submitBtn = document.querySelector('.submit-btn');

  // Main Page Lead
  if (mainLeadText) {
    mainLeadText.textContent = (translations && translations['main.lead']) || 'Services That Reflect';
  }

  // Hub Content
  if (hubTitle) hubTitle.textContent = (translations && translations['about.title']) || 'About Us';
  if (hubDesc) hubDesc.textContent = (translations && translations['about.lead']) || 'Maurinex is a full-service partner...';
  if (secondaryBtn) secondaryBtn.textContent = (translations && translations['contact.view_socials']) || 'Connect via WhatsApp';

  // CTA & Form Translations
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

// Hub Modal Logic
window.openContactModal = function() {
  const modal = document.getElementById('contactModal');
  
  // Auto-fill Logic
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

// Socials Modal Logic
window.openSocialsModal = function() {
  const modal = document.getElementById('socialsModal');
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  // We don't unlock scroll because main modal might be behind it, or body is already locked
}

window.closeSocialsModal = function() {
  const modal = document.getElementById('socialsModal');
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
}

// Close on backdrop click (Hub)
document.getElementById('contactModal')?.addEventListener('click', (e) => {
  if (e.target.id === 'contactModal') {
    closeContactModal();
  }
});

// Close on backdrop click (Socials)
document.getElementById('socialsModal')?.addEventListener('click', (e) => {
  if (e.target.id === 'socialsModal') {
    closeSocialsModal();
  }
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Close top-most first
    const socials = document.getElementById('socialsModal');
    const hub = document.getElementById('contactModal');
    
    if (socials?.classList.contains('active')) {
      closeSocialsModal();
    } else if (hub?.classList.contains('active')) {
      closeContactModal();
    }
  }
});