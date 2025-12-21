// --- Page-Specific JavaScript for about.html ---
(function(){

  // about.html specific animation for the lead paragraph
  function splitAndAnimate(selector){
    const el = document.querySelector(selector);
    if (!el) return;
    if (document.body.classList.contains('is-mobile') || window.shouldReduceMotion()){
      // On mobile or with reduced motion, just make the element visible without animations
      el.style.opacity = 1;
      el.style.filter = 'none';
      return;
    }
    // The element starts invisible and blurred by default CSS
    setTimeout(() => {
      el.classList.add('animate-in-blur'); // Just add the class animate it in
    }, 100);
  }

  // about.html specific translation animation for the lead paragraph
  function translateLeadWithFlash(el, newText){
    if (!el) return;
    if (document.body.classList.contains('is-mobile') || window.shouldReduceMotion()){
      el.textContent = newText;
      return;
    }
    el.classList.remove('animate-in-blur'); // Start blurring out
    // Wait for the blur-out transition to complete (800ms)
    setTimeout(() => {
      el.textContent = newText; // Change text now that it's blurred out/invisible
      el.classList.add('animate-in-blur'); // Start blurring in
    }, 800); // 800ms matches the CSS transition duration
  }

  // Override the default applyPageSpecificTranslations from app.js
  window.applyPageSpecificTranslations = async (lang, translations) => {
    const leadElement = document.getElementById('aboutLead');
    if (leadElement && translations && translations['about.lead']) {
      translateLeadWithFlash(leadElement, translations['about.lead']);
    }
    // Mobile menu dropdown also needs translations applied after app.js populated it
    const menuDropdown = document.getElementById('menuDropdown');
    if (menuDropdown) {
        menuDropdown.querySelectorAll('a[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations && translations[key]) {
                window.translateWithFlash(el, translations[key]); // Use generic flash for nav
            }
        });
    }
  };

  document.addEventListener('DOMContentLoaded', ()=>{
    // Initial animation for the lead paragraph
    splitAndAnimate('.lead');
  });

})();
