// Streamer Cockpit - Dashboard & Modal Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit Modularized UI Initialized.');
});

// View Switching
window.switchView = (viewId) => {
  document.querySelectorAll('.nav-pill').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');

  document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
  const target = document.getElementById(`${viewId}View`);
  if (target) target.classList.add('active');
};

// Host Detail Modal Logic
window.showHostDetails = (name, pfp, platforms) => {
  document.getElementById('modalHostName').innerText = name;
  document.getElementById('modalPfp').innerText = pfp;
  document.getElementById('modalPlatforms').innerText = platforms;
  
  generateDetailedScheduler();
  toggleHostModal(true);
};

window.toggleHostModal = (show) => {
  const modal = document.getElementById('hostDetailModal');
  if (!modal) return;

  if (show) {
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';
  } else {
    modal.classList.remove('active');
    setTimeout(() => modal.style.display = 'none', 400);
    document.body.style.overflow = '';
  }
};

// Generate high-detail scheduler inside modal
function generateDetailedScheduler() {
  const grid = document.getElementById('fullScheduler');
  if (!grid) return;

  grid.innerHTML = '';
  
  // Add Day Labels
  ['M','T','W','T','F','S','S'].forEach(day => {
    const d = document.createElement('div');
    d.className = 'day-label-mini'; // Reuse existing mini style or keep consistent
    d.style.marginBottom = '1rem';
    d.innerText = day;
    grid.appendChild(d);
  });

  // Generate 35 cells (5 weeks)
  for (let i = 0; i < 35; i++) {
    const cell = document.createElement('div');
    const isBooked = Math.random() > 0.7;
    cell.className = `grid-cell-full ${isBooked ? 'booked' : ''}`;
    cell.innerText = isBooked ? '×' : '✓';
    
    if (!isBooked) {
      cell.onclick = () => {
        document.querySelectorAll('.grid-cell-full').forEach(c => c.style.borderColor = '');
        cell.style.borderColor = '#ffd700';
        console.log('Detailed slot selected:', i);
      };
    }
    
    grid.appendChild(cell);
  }
}

window.commitPatch = () => {
  alert('Mission Authorization code sent to Hoster. Connecting via SERVER bridge...');
  toggleHostModal(false);
};