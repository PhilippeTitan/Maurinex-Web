// Maurinex Login & Signup Frontend Logic

document.addEventListener('DOMContentLoaded', () => {
  window.markComponentLoaded('LoginInit');

  // --- AUTH CHECK: Auto-redirect if already logged in ---
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  if (auth.isLoggedIn && auth.token) {
    console.log('Active session detected. Bypassing login...');
    window.markPageReady(['LoginInit']); // Hide loader if redirecting immediately
    window.location.href = '/profile/';
    return; // Stop execution
  }

  const flipCard = document.getElementById('flipCard');
  const toSignup = document.getElementById('flipToSignup');
  const toLogin = document.getElementById('flipToLogin');
  const loginError = document.getElementById('loginError');
  const resetLink = document.getElementById('openPasswordReset');
  const resetModal = document.getElementById('passwordResetModal');
  const resetForm = document.getElementById('passwordResetForm');
  const resetEmailInput = document.getElementById('passwordResetEmail');
  const resetMessage = document.getElementById('passwordResetMessage');

  function setLoginError(message) {
    if (!loginError) return;
    loginError.textContent = message || '';
  }
  function setResetMessage(message) {
    if (!resetMessage) return;
    resetMessage.textContent = message || '';
  }

  // Toggle Flip
  if (toSignup) toSignup.onclick = () => {
    setLoginError('');
    flipCard.classList.add('flipped');
  };
  if (toLogin) toLogin.onclick = () => {
    setLoginError('');
    flipCard.classList.remove('flipped');
  };
  if (resetLink) resetLink.onclick = () => {
    setResetMessage('');
    if (resetEmailInput) resetEmailInput.value = '';
    if (resetModal) resetModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  // --- Google Auth Integration ---
  window.handleGoogleResponse = async (response) => {
    const isSignupMode = document.getElementById('flipCard').classList.contains('flipped');
    
    try {
      const res = await fetch('/.netlify/functions/auth-google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            credential: response.credential,
            isSignup: isSignupMode 
        })
      });
      const data = await res.json();

      if (data.success) {
        if (data.status === 'NEED_FINALIZATION') {
            openGoogleFinalize(data.googleData);
            return;
        }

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

  let pendingGoogleData = null;

  function clearGoogleFinalizeState() {
      pendingGoogleData = null;
      const email = document.getElementById('finalizeEmail');
      const username = document.getElementById('finalizeUsername');
      const password = document.getElementById('finalizePassword');
      const pfpImg = document.getElementById('googlePFPImg');
      const pfpInitial = document.getElementById('googleInitial');
      const form = document.getElementById('finalizeGoogleForm');
      const submitBtn = form ? form.querySelector('button[type="submit"]') : null;

      if (email) email.value = '';
      if (username) username.value = '';
      if (password) password.value = '';
      if (pfpImg) {
          pfpImg.src = '';
          pfpImg.style.display = 'none';
      }
      if (pfpInitial) pfpInitial.style.display = 'block';
      if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'INITIALIZE PROFILE';
      }
  }
  window.clearGoogleFinalizeState = clearGoogleFinalizeState;

  function openGoogleFinalize(data) {
      pendingGoogleData = data;
      const modal = document.getElementById('googleFinalizeModal');
      document.getElementById('finalizeEmail').value = data.email;
      document.getElementById('finalizeUsername').value = (data.name || '').replace(/\s+/g, '_').toLowerCase();
      
      const pfpImg = document.getElementById('googlePFPImg');
      const pfpInitial = document.getElementById('googleInitial');
      if (data.picture) {
          pfpImg.src = data.picture;
          pfpImg.style.display = 'block';
          pfpInitial.style.display = 'none';
      } else {
          pfpImg.style.display = 'none';
          pfpInitial.style.display = 'block';
      }

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
  }

  // Handle Finalization Form
  document.getElementById('finalizeGoogleForm').onsubmit = async (e) => {
      e.preventDefault();
      if (!pendingGoogleData) return;

      const username = document.getElementById('finalizeUsername').value;
      const password = document.getElementById('finalizePassword').value;
      const submitBtn = e.target.querySelector('button[type="submit"]');
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'FINALIZING...';

      try {
          const res = await fetch('/.netlify/functions/signup', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  username,
                  email: pendingGoogleData.email,
                  password,
                  googleId: pendingGoogleData.googleId,
                  avatarUrl: pendingGoogleData.picture
              })
          });
          const data = await res.json();
          if (data.success) {
              location.reload();
          } else {
              alert('Finalization failed: ' + data.message);
              submitBtn.disabled = false;
              submitBtn.textContent = 'FINALIZE ACCOUNT';
          }
      } catch (err) {
          console.error(err);
          submitBtn.disabled = false;
          submitBtn.textContent = 'FINALIZE ACCOUNT';
      }
  };

  // --- Facebook Auth Integration ---
  window.loginWithFacebook = () => {
      FB.login((response) => {
          if (response.authResponse) {
              handleFacebookResponse(response.authResponse.accessToken);
          } else {
              console.log('User cancelled login or did not fully authorize.');
          }
      }, { scope: 'public_profile,email' });
  };

  async function handleFacebookResponse(accessToken) {
      try {
          const res = await fetch('/.netlify/functions/auth-facebook', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ accessToken })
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
              alert('Facebook Auth failed: ' + data.message);
          }
      } catch (err) {
          console.error('Facebook error:', err);
      }
  }

  // Initialize SDKs
  window.onload = () => {
    // Google
    google.accounts.id.initialize({
      client_id: "723810107130-j4sup2qkg3frdh3p5hlgdoejd2dcb1j2.apps.googleusercontent.com",
      callback: window.handleGoogleResponse
    });

    const googleBtnIds = ["googleLoginBtn", "googleSignupBtn"];
    googleBtnIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: 260 });
        }
    });

    // Facebook
    window.fbAsyncInit = function() {
        FB.init({
          appId      : 'YOUR_FACEBOOK_APP_ID', // Replace with real ID
          cookie     : true,
          xfbml      : true,
          version    : 'v12.0'
        });
        window.markComponentLoaded('SdkLoaded');
        window.markPageReady(['LoginInit', 'SdkLoaded']);
    };
    (function(d, s, id){
        var js, fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) {return;}
        js = d.createElement(s); js.id = id;
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        fjs.parentNode.insertBefore(js, fjs);
    }(document, 'script', 'facebook-jssdk'));
  };

  // Login Handler
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    const email = e.target.querySelector('input[type="text"]').value;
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
        setLoginError(data.message || 'Login failed.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setLoginError('Technical uplink failure. Check server status.');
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
        flipCard.classList.remove('flipped');
      } else {
        alert(data.message || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      alert('Technical uplink failure. Check server status.');
    }
  };

  if (resetForm) {
    resetForm.onsubmit = async (e) => {
      e.preventDefault();
      setResetMessage('');
      const email = (resetEmailInput?.value || '').trim();
      if (!email) {
        setResetMessage('Enter your email first.');
        return;
      }
      try {
        const res = await fetch('/.netlify/functions/request_password_reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Reset failed.');
        setResetMessage(data.message || 'Reset link sent. Check your inbox.');
      } catch (err) {
        setResetMessage(err.message || 'Reset failed.');
      }
    };
  }
});

// Close modal helper function
window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (modalId === 'googleFinalizeModal' && window.clearGoogleFinalizeState) {
      window.clearGoogleFinalizeState();
    }
    if (modalId === 'passwordResetModal') {
      const resetEmailInput = document.getElementById('passwordResetEmail');
      const resetMessage = document.getElementById('passwordResetMessage');
      if (resetEmailInput) resetEmailInput.value = '';
      if (resetMessage) resetMessage.textContent = '';
    }
  }
};
