// Maurinex Login & Signup Frontend Logic

document.addEventListener('DOMContentLoaded', () => {
  const flipCard = document.getElementById('flipCard');
  const toSignup = document.getElementById('flipToSignup');
  const toLogin = document.getElementById('flipToLogin');

  // Toggle Flip
  if (toSignup) toSignup.onclick = () => flipCard.classList.add('flipped');
  if (toLogin) toLogin.onclick = () => flipCard.classList.remove('flipped');

  // Login Handler
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    try {
      const response = await fetch('/.netlify/functions/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('maurinex_auth', JSON.stringify({
          isLoggedIn: true,
          token: data.token,
          user: data.user
        }));
        window.location.href = '/profile/';
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      alert('Technical uplink failure. Check server status.');
    }
  };

  // Signup Handler
  document.getElementById('signupForm').onsubmit = async (e) => {
    e.preventDefault();
    const username = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    try {
      const response = await fetch('/.netlify/functions/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });

      const data = await response.json();

      if (data.success) {
        alert('Account established. Please login.');
        flipCard.classList.remove('flipped');
      } else {
        alert(data.message || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      alert('Technical uplink failure. Check server status.');
    }
  };
});
