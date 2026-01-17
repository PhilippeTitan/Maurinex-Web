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

  generateCalendar();
  document.getElementById('hostDetailModal').classList.add('active');
  document.body.style.overflow = 'hidden';
};

window.closeModal = () => {
  document.getElementById('hostDetailModal').classList.remove('active');
  document.body.style.overflow = '';
};

function generateCalendar() {
  const grid = document.getElementById('fullScheduler');
  if (!grid) return;
  grid.innerHTML = '';
  
  for (let i = 0; i < 21; i++) {
    const cell = document.createElement('div');
    const isBooked = Math.random() > 0.7;
    cell.className = `calendar-day ${isBooked ? 'booked' : 'available'}`;
    cell.innerText = isBooked ? '×' : '✓';
    
    if (!isBooked) {
      cell.onclick = () => {
        document.querySelectorAll('.calendar-day').forEach(c => c.style.borderColor = '');
        cell.style.borderColor = '#ffd700';
      };
    }
    grid.appendChild(cell);
  }
}

window.commitPatch = () => {
  alert('Mission Authorization code sent to Hoster. Connecting via SERVER bridge...');
  closeModal();
};