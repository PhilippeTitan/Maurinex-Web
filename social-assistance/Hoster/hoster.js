// Hoster Portal Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Hoster Portal initialized.');
});

// Toggle Onboarding Overlay
window.toggleOnboarding = (show) => {
  const overlay = document.getElementById('onboardingOverlay');
  if (!overlay) return;

  if (show) {
    overlay.style.display = 'flex';
    // Small delay to trigger transition
    setTimeout(() => overlay.classList.add('active'), 10);
    document.body.style.overflow = 'hidden'; // Prevent scroll
  } else {
    overlay.classList.remove('active');
    setTimeout(() => overlay.style.display = 'none', 400);
    document.body.style.overflow = ''; // Restore scroll
  }
};

// Start Registration Flow
window.startRegistration = () => {
  // Placeholder for real registration logic
  alert('Registration sequence starting. Connecting to SERVER for validation...');
};