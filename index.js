document.addEventListener('DOMContentLoaded', () => {
  const homeAboutTextElement = document.querySelector('#section-about .fade-text');

  if (!homeAboutTextElement) return;

  const observerOptions = {
    root: null, // relative to the viewport
    rootMargin: '0px',
    threshold: 0.5 // Trigger when 50% of the element is visible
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

  if (mainLeadText) {
    mainLeadText.textContent = (translations && translations['main.lead']) || 'Services That Reflect';
  }
  if (homeAboutText) {
    homeAboutText.textContent = (translations && translations['about.lead']) || 'About Us';
    console.log("About Us text content:", homeAboutText.textContent); // Diagnostic log
  }

  // Trigger redraw for brand logo if it depends on translations
  if (window.applyLogoChars) {
    window.applyLogoChars(document.querySelector('.h1-brand'));
  }
};