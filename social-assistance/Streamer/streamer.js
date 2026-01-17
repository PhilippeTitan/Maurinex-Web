// Streamer Portal - Dashboard & Modal Logic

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

function generateDetailedScheduler() {
  const container = document.getElementById('schedulerContent');
  if (!container) return;
  container.innerHTML = '';
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  days.forEach(day => {
    const dayCol = document.createElement('div');
    dayCol.className = 'day-column';
    
    dayCol.innerHTML = `
      <div class="day-header">${day}</div>
      <div class="windows-list"></div>
    `;
    
    const list = dayCol.querySelector('.windows-list');
    
    // Generate some mock windows for each day
    // We'll simulate some being available, some rented, some private
    const mockWindows = [
      { time: '09:00 - 11:00', status: 'available' },
      { time: '12:00 - 15:00', status: Math.random() > 0.5 ? 'rented' : 'private' },
      { time: '16:00 - 18:00', status: Math.random() > 0.3 ? 'available' : 'rented' },
      { time: '20:00 - 22:00', status: 'available' }
    ];

    mockWindows.forEach(win => {
      const winEl = document.createElement('div');
      winEl.className = `time-window ${win.status}`;
      winEl.innerHTML = `
        <span class="window-time">${win.time}</span>
        <span class="window-status">${win.status}</span>
      `;
      
      if (win.status === 'available') {
        winEl.onclick = () => {
          document.querySelectorAll('.time-window').forEach(w => w.style.borderColor = '');
          winEl.style.borderColor = '#ffd700';
          console.log(`Selected ${day} @ ${win.time}`);
        };
      }
      
      list.appendChild(winEl);
    });

    container.appendChild(dayCol);
  });
}

window.commitPatch = () => {
  alert('Mission Authorization code sent to Hoster. Connecting via SERVER bridge...');
  closeModal();
};