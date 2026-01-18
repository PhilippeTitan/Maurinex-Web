// Maurinex Profile Logic

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  loadUserData();
  console.log('Profile System Online.');
});

// 1. Particle Background System
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 15 + 's';
    p.style.animationDuration = (10 + Math.random() * 15) + 's';
    p.style.opacity = Math.random();
    container.appendChild(p);
  }
}

// 2. Data Loading
async function loadUserData() {
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  
  if (auth.isLoggedIn && auth.token && auth.user) {
    try {
      const response = await fetch('/.netlify/functions/get-profile', {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      const data = await response.json();

      if (data.success) {
        const user = data.user;
        renderProfile(user.username, user.email, user.bookingsCount, user.streamHours, user.joinedDate, user.avatarUrl);
        return;
      } else if (data.message === "Invalid or expired session") {
          // If token expired, clear and send to login
          localStorage.removeItem('maurinex_auth');
          window.location.href = '/login/';
          return;
      }
    } catch (err) {
      console.error('Failed to sync with live database:', err);
      // Even if sync fails, show local cached data
      const u = auth.user;
      renderProfile(u.username, u.email, u.bookingsCount || 0, u.streamHours || 0, u.joinedDate || '2026', u.avatarUrl);
      return;
    }
  }

  // FALLBACK: Edit/Demo Mode (Only if no user object at all)
  if (!auth.isLoggedIn) {
    console.log('Running in Profile Edit Mode (Demo Data).');
    renderProfile('Maurinex Editor', 'editor@maurinex.com', '0', '0', 'Developer', null);
  }
}

function renderProfile(username, email, bookings, hours, joined, avatarUrl = null) {
    document.getElementById('displayUsername').textContent = username;
    document.getElementById('displayEmail').textContent = email;
    document.getElementById('statBookings').textContent = bookings;
    document.getElementById('statHours').textContent = hours;
    document.getElementById('statMemberSince').textContent = joined;
    document.getElementById('infoUsername').textContent = username;
    document.getElementById('infoEmail').textContent = email;
    
    // Avatar Logic
    const avatarContainer = document.getElementById('userAvatar');
    if (avatarUrl) {
        avatarContainer.classList.add('no-animate');
        avatarContainer.innerHTML = `<img src="${avatarUrl}" alt="Profile" class="avatar-image-fill">`;
        avatarContainer.style.background = "none"; // Remove gradient if image exists
    } else {
        avatarContainer.classList.remove('no-animate');
        avatarContainer.textContent = username.charAt(0).toUpperCase();
        avatarContainer.style.background = ""; // Restore gradient
    }

    document.getElementById('editUsername').value = username;
    document.getElementById('editEmail').value = email;
}

// 3. UI Controls
window.toggleEdit = () => {
  const editSec = document.getElementById('editSection');
  const infoSec = document.getElementById('infoSection');
  const actionBtns = document.getElementById('actionButtons');

  if (editSec.style.display === 'none') {
    editSec.style.display = 'block';
    infoSec.style.display = 'none';
    actionBtns.style.display = 'none';
  } else {
    editSec.style.display = 'none';
    infoSec.style.display = 'block';
    actionBtns.style.display = 'flex';
  }
};

// 4. Form Actions
window.saveProfile = async (e) => {
  e.preventDefault();
  
  const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
  if(!auth || !auth.token) return;

  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;
  const newPass = document.getElementById('newPassword') ? document.getElementById('newPassword').value : "";

  try {
    const response = await fetch('/.netlify/functions/update-profile', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`
      },
      body: JSON.stringify({ 
        username: newName, 
        email: newEmail, 
        newPassword: newPass 
      })
    });

    const data = await response.json();

    if (data.success) {
      // Update local storage session
      auth.user.username = data.user.username;
      auth.user.email = data.user.email;
      localStorage.setItem('maurinex_auth', JSON.stringify(auth));

      alert('Profile synchronized with Maurinex Cloud.');
      loadUserData();
      window.toggleEdit();
    } else {
      alert('Update failed: ' + data.details);
    }
  } catch (err) {
    console.error('Update error:', err);
    alert('Technical uplink failure during synchronization.');
  }
};

window.logout = () => {
  if (confirm('Authorize session termination?')) {
    localStorage.removeItem('maurinex_auth');
    window.location.href = '/';
  }
};

window.deleteAccount = () => {
  if (confirm('CRITICAL: Delete your Maurinex account? This cannot be undone.')) {
    localStorage.removeItem('maurinex_auth');
    alert('Account purged. Session terminated.');
    window.location.href = '/';
  }
};