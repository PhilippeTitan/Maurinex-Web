// Social Assistance Page Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Social Assistance Hub loaded.');
  
  // Animate elements in if needed
  const card = document.querySelector('.intro-card');
  if (card) {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    
    setTimeout(() => {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 100);
  }
});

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
        window.location.href = 'Hoster/hoster.html';
      } else if (role === 'streamer') {
        window.location.href = 'Streamer/streamer.html';
      }
    }, 150);
  }
};
