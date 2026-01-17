/* Streamer Portal - Dashboard & Modal Logic */

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit Revamp Initialized.');
});

// View Switching
window.switchView = (viewId) => {
  document.querySelectorAll('.nav-pill').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');

  document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
  const target = document.getElementById(`${viewId}View`);
  if (target) target.classList.add('active');
};

// Modal Logic
window.openModal = (name, icon, platforms, followers, price, owner, acceptedContent) => {
  document.getElementById('modalName').textContent = name;
  document.getElementById('modalIcon').textContent = icon;
  document.getElementById('modalPrice').textContent = price;
  document.getElementById('modalOwner').textContent = owner;
  
  // Render Platform Tags in Modal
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

  generateDetailedScheduler();
  document.getElementById('hostDetailModal').classList.add('active');
  document.body.style.overflow = 'hidden';
};

window.closeModal = () => {
  document.getElementById('hostDetailModal').classList.remove('active');
  document.body.style.overflow = '';
};

// Step 2 Flow
window.openRequestSetup = () => {
    // Hide details, open setup
    document.getElementById('hostDetailModal').classList.remove('active');
    document.getElementById('requestSetupModal').classList.add('active');
};

window.closeRequestSetup = () => {
    document.getElementById('requestSetupModal').classList.remove('active');
    document.body.style.overflow = '';
};

window.backToStep1 = () => {
    document.getElementById('requestSetupModal').classList.remove('active');
    document.getElementById('hostDetailModal').classList.add('active');
};

function generateDetailedScheduler() {
  const grid = document.getElementById('schedulerGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  days.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    
    // Simulate hoster-defined slots for each day
    const slotsCount = Math.floor(Math.random() * 5) + 3; // 3 to 8 slots
    
    for (let i = 0; i < slotsCount; i++) {
      const startTime = 9 + i;
      const endTime = startTime + 1;
      const timeStr = `${startTime}:00 - ${endTime}:00`;
      
      const rand = Math.random();
      const status = rand > 0.6 ? 'available' : (rand > 0.3 ? 'rented' : 'private');
      
      const slot = document.createElement('div');
      slot.className = `time-slot-box ${status}`;
      slot.innerHTML = `
        <span class="slot-time">${timeStr}</span>
        <span class="slot-status">${status}</span>
      `;
      
      if (status === 'available') {
        slot.onclick = () => {
          document.querySelectorAll('.time-slot-box').forEach(s => s.style.borderColor = '');
          slot.style.borderColor = '#ffd700';
          console.log(`Mission Window Selected: ${day} ${timeStr}`);
        };
      }
      
      col.appendChild(slot);
    }
    
    grid.appendChild(col);
  });
}

window.submitMissionRequest = () => {
  alert('Mission Request dispatched to Hoster & SERVER. Awaiting approval for payment uplink.');
  closeRequestSetup();
};