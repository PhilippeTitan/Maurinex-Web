// Maurinex Login & Signup Frontend Logic

document.addEventListener('DOMContentLoaded', () => {
  // --- AUTH CHECK: Auto-redirect if already logged in ---
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  if (auth.isLoggedIn && auth.token) {
    console.log('Active session detected. Bypassing login...');
    window.location.href = '/profile/';
    return; // Stop execution
  }

  const flipCard = document.getElementById('flipCard');
  const toSignup = document.getElementById('flipToSignup');
  const toLogin = document.getElementById('flipToLogin');

  // Toggle Flip
  if (toSignup) toSignup.onclick = () => flipCard.classList.add('flipped');
  if (toLogin) toLogin.onclick = () => flipCard.classList.remove('flipped');

  // --- Google Auth Integration ---
  window.handleGoogleResponse = async (response) => {
    try {
      const res = await fetch('/.netlify/functions/auth-google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential })
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('maurinex_auth', JSON.stringify({
          isLoggedIn: true,
          token: data.token,
          user: data.user
        }));
        window.location.href = '/profile/';
      } else {
        alert('Google Auth failed: ' + data.message);
      }
    } catch (err) {
      console.error('Google error:', err);
    }
  };

  // Initialize Google SDK
  window.onload = () => {
    google.accounts.id.initialize({
      client_id: "723810107130-j4sup2qkg3frdh3p5hlgdoejd2dcb1j2.apps.googleusercontent.com",
      callback: window.handleGoogleResponse
    });

    const renderOptions = { theme: "outline", size: "large", width: "100%" };
    google.accounts.id.renderButton(document.getElementById("googleLoginBtn"), renderOptions);
    google.accounts.id.renderButton(document.getElementById("googleSignupBtn"), renderOptions);
  };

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
