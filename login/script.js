document.addEventListener('DOMContentLoaded', () => {
  // Flip card functionality
  const flipCard = document.getElementById('flipCard');
  const flipToSignup = document.getElementById('flipToSignup');
  const flipToLogin = document.getElementById('flipToLogin');

  if (flipToSignup && flipCard) {
    flipToSignup.addEventListener('click', () => {
      flipCard.classList.add('flipped');
    });
  }

  if (flipToLogin && flipCard) {
    flipToLogin.addEventListener('click', () => {
      flipCard.classList.remove('flipped');
    });
  }

  // Login form submission (placeholder - actual logic will be backend driven)
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Login functionality is not yet implemented. This is a placeholder.');
      // Future: Integrate with actual authentication backend
      // showSuccess(); // Placeholder for redirecting after successful login
    });
  }

  // Signup form submission (placeholder - actual logic will be backend driven)
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Signup functionality is not yet implemented. This is a placeholder.');
      // Future: Integrate with actual registration backend
      // showSuccess(); // Placeholder for redirecting after successful signup
    });
  }

  // Placeholder for showSuccess and redirection.
  // This will be handled by the actual account system implementation.
  /*
  function showSuccess() {
    document.getElementById('successOverlay').classList.add('active');
    setTimeout(() => {
      window.location.href = '/planner.html'; // Example redirect
    }, 2000);
  }
  */
});