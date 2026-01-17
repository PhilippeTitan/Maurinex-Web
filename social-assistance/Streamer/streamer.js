// Streamer Portal - 3-Stage Booking Flow Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit 3-Stage Flow Initialized.');
});

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
};

// --- STAGE 0: STATIC DISCOVERY ---
window.openChannelInfo = (name, icon, platforms, followers, price, owner, acceptedContent) => {
  document.getElementById('modalName').textContent = name;
  document.getElementById('modalIcon').textContent = icon;
  document.getElementById('modalPrice').textContent = price;
  document.getElementById('modalOwner').textContent = owner;
  
  // Render Platform Tags
  const platContainer = document.getElementById('modalPlatforms');
  platContainer.innerHTML = '';
  platforms.forEach(p => {
    const span = document.createElement('span');
    span.className = `platform-tag ${p}`;
    span.textContent = p.charAt(0).toUpperCase() + p.slice(1);
    platContainer.appendChild(span);
  });

  // Render Accepted Content List
  const list = document.getElementById('modalAcceptedList');
  list.innerHTML = '';
  acceptedContent.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  });

  generateScheduler('staticSchedulerGrid', false);
  document.getElementById('hostDetailModal').classList.add('active');
  document.body.style.overflow = 'hidden';
};

// --- STAGE 1: INTERACTIVE SELECTION ---
window.startRequestFlow = () => {
    const targetName = document.getElementById('modalName').textContent;
    document.getElementById('requestTargetName').textContent = targetName;
    
    // Close static info, open interactive step 1
    document.getElementById('hostDetailModal').classList.remove('active');
    document.getElementById('requestStep1Modal').classList.add('active');
    
    generateScheduler('interactiveSchedulerGrid', true);
};

window.goToStep2 = () => {
    document.getElementById('requestStep1Modal').classList.remove('active');
    document.getElementById('requestStep2Modal').classList.add('active');
};

// --- STAGE 2: CONFIGURATION ---
window.backToStep1 = () => {
    document.getElementById('requestStep2Modal').classList.remove('active');
    document.getElementById('requestStep1Modal').classList.add('active');
};

window.submitMissionRequest = () => {
  alert('Mission Request dispatched to Hoster & SERVER. Awaiting approval for payment uplink.');
  closeModal('requestStep2Modal');
};

// Dynamic Socials
window.addSocialField = () => {
    const box = document.getElementById('socialsBox');
    if (!box) return;

    const row = document.createElement('div');
    row.className = 'social-input-row';
    
    const icons = ['🔗', '📱', '🐦', '📸', '🎮'];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];

    row.innerHTML = `
        <span class="social-icon">${randomIcon}</span>
        <input type="text" class="form-input" placeholder="Additional Social Link / Info">
        <button type="button" class="remove-social-btn" onclick="removeSocialField(this)">×</button>
    `;
    
    box.appendChild(row);
};

window.removeSocialField = (btn) => {
    const row = btn.parentElement;
    row.style.opacity = '0';
    row.style.transform = 'translateX(20px)';
    setTimeout(() => row.remove(), 300);
};

// Unified Scheduler Generator
function generateScheduler(containerId, isInteractive) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = '';
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  days.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    
    const slotsCount = 6; // Standardize for visual consistency
    let availableCount = 0;
    
    for (let i = 0; i < slotsCount; i++) {
      const startTime = 10 + i;
      const endTime = startTime + 1;
      const timeStr = `${startTime}:00 - ${endTime}:00`;
      
      const rand = Math.random();
      const status = rand > 0.6 ? 'available' : (rand > 0.3 ? 'rented' : 'private');
      
      // Stage 1 (Interactive) logic: Only show available slots
      if (isInteractive && status !== 'available') continue;
      
      availableCount++;
      const slot = document.createElement('div');
      slot.className = `time-slot-box ${status}`;
      slot.innerHTML = `
        <span class="slot-time">${timeStr}</span>
        <span class="slot-status">${status}</span>
      `;
      
      if (isInteractive && status === 'available') {
        slot.onclick = () => {
          slot.classList.toggle('selected');
          if(slot.classList.contains('selected')) {
              slot.style.borderColor = '#ffd700';
              slot.style.background = 'rgba(212, 133, 15, 0.15)';
          } else {
              slot.style.borderColor = '';
              slot.style.background = '';
          }
        };
      }
      
      col.appendChild(slot);
    }

    if (isInteractive && availableCount === 0) {
      const none = document.createElement('div');
      none.className = 'none-label';
      none.textContent = 'None';
      col.appendChild(none);
    }

    grid.appendChild(col);
  });
}