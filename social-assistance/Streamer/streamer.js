// Streamer Portal - Dashboard Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit initialized.');
  generatePatchCalendar();
});

// View Switching Logic
window.switchView = (viewId) => {
  // Update Buttons
  document.querySelectorAll('.nav-icon-btn').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');

  // Update Views
  document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
  const targetView = document.getElementById(`${viewId}View`);
  if (targetView) targetView.classList.add('active');
};

// Patch Modal Logic
window.showPatchConfig = (hostName) => {
  const target = document.getElementById('patchTargetHost');
  if (target) target.innerText = hostName;
  togglePatchModal(true);
};

window.togglePatchModal = (show) => {
  const modal = document.getElementById('patchModal');
  if (!modal) return;

  if (show) {
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);
  } else {
    modal.classList.remove('active');
    setTimeout(() => modal.style.display = 'none', 400);
  }
};

function generatePatchCalendar() {
  const grid = document.getElementById('patchCalendar');
  if (!grid) return;

  grid.innerHTML = '';
  // Add Day Labels
  ['M','T','W','T','F','S','S'].forEach(day => {
    const d = document.createElement('div');
    d.className = 'day-label-mini';
    d.innerText = day;
    grid.appendChild(d);
  });

  for (let i = 0; i < 28; i++) {
    const cell = document.createElement('div');
    const isBooked = Math.random() > 0.8;
    cell.className = `grid-cell-mini ${isBooked ? 'booked' : ''}`;
    cell.innerText = isBooked ? '×' : '•';
    grid.appendChild(cell);
  }
}

window.commitPatch = () => {
  alert('Mission Log updated. Technical bridge requested via SERVER.');
  togglePatchModal(false);
};