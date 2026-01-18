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
function loadUserData() {
  // Sync with global Maurinex auth state
  const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn": false}');
  
  if (auth.isLoggedIn) {
    const user = auth.user || {};
    const username = user.username || 'Maurinex User';
    const email = user.email || 'user@example.com';

    // Update Headings
    document.getElementById('displayUsername').textContent = username;
    document.getElementById('displayEmail').textContent = email;
    
    // Update Stats (Placeholders for now)
    document.getElementById('statBookings').textContent = user.bookingsCount || '0';
    document.getElementById('statHours').textContent = user.streamHours || '0';
    document.getElementById('statMemberSince').textContent = user.joinedDate || '2026';

    // Update Info Grid
    document.getElementById('infoUsername').textContent = username;
    document.getElementById('infoEmail').textContent = email;

    // Set Avatar Initial
    document.getElementById('userAvatar').textContent = username.charAt(0).toUpperCase();

    // Populate Edit Form
    document.getElementById('editUsername').value = username;
    document.getElementById('editEmail').value = email;
  } else {
    // DEV MODE: If not logged in, show placeholder data instead of redirecting
    // This allows us to edit the UI without a real account
    console.log('Running in Profile Edit Mode (Demo Data).');
    
    document.getElementById('displayUsername').textContent = 'Maurinex Editor';
    document.getElementById('displayEmail').textContent = 'editor@maurinex.com';
    document.getElementById('infoUsername').textContent = 'Maurinex Editor';
    document.getElementById('infoEmail').textContent = 'editor@maurinex.com';
    document.getElementById('userAvatar').textContent = 'E';
    document.getElementById('statMemberSince').textContent = 'Developer';
    
    document.getElementById('editUsername').value = 'Maurinex Editor';
    document.getElementById('editEmail').value = 'editor@maurinex.com';
  }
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
window.saveProfile = (e) => {
  e.preventDefault();
  
  const newName = document.getElementById('editUsername').value;
  const newEmail = document.getElementById('editEmail').value;

  // Update localStorage
  let auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{"isLoggedIn":true, "user":{}}');
  if(!auth.user) auth.user = {};
  
  auth.user.username = newName;
  auth.user.email = newEmail;
  localStorage.setItem('maurinex_auth', JSON.stringify(auth));

  loadUserData();
  window.toggleEdit();
  
  alert('Profile updated successfully.');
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