// Social Assistance Hub Logic

document.addEventListener('DOMContentLoaded', () => {
  window.markComponentLoaded('SocialAssistanceInit');
  console.log('Stream Marketplace initialized.');
  
  // Handle Filter clicks
  const filters = document.querySelectorAll('.filter-btn');
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(f => f.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.textContent.toLowerCase();
      console.log('Filtering by:', category);
      // Filter logic will be implemented with real data
    });
  });
  window.markPageReady(['SocialAssistanceInit']);
});

// View Grid logic (Streamer side)
function viewHosterGrid(hosterId) {
  window.location.href = `Streamer/index.html?hoster=${hosterId}`;
}

// Role Selection Handler
window.selectRole = (role) => {
  console.log('Role selected:', role);
  
  // Visual feedback
  const pill = document.querySelector(`.role-pill.${role}`);
  if (pill) {
    pill.style.transform = 'scale(0.98)';
    setTimeout(() => {
      pill.style.transform = '';
      if (role === 'hoster') {
        window.location.href = '/social-assistance/Hoster/';
      } else if (role === 'streamer') {
        window.location.href = '/social-assistance/Streamer/';
      } else if (role === 'manager') {
        window.location.href = '/social-assistance/Manager/';
      }
    }, 150);
  }
};