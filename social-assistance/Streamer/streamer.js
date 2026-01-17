// Streamer Cockpit - Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Cockpit Revamp Initialized.');
  populateMiniSchedulers();
  generatePatchCalendar();
});

// View Switching
window.switchView = (viewId) => {
  document.querySelectorAll('.nav-pill').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');

  document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
  const target = document.getElementById(`${viewId}View`);
  if (target) target.classList.add('active');
};

// Populate Mini Schedulers in Host Boxes
function populateMiniSchedulers() {
  const containers = document.querySelectorAll('.mini-grid-view');
  containers.forEach(container => {
    container.innerHTML = '';
    // Generate 28 mini cells (representing a simplified grid)
    for (let i = 0; i < 28; i++) {
      const cell = document.createElement('div');
      const state = Math.random() > 0.7 ? 'x' : 'v';
      cell.className = `m-cell ${state}`;
      container.appendChild(cell);
    }
  });
}

// Patch Modal Logic
window.showPatchConfig = (name) => {
  const title = document.getElementById('patchTargetHost');
  if (title) title.innerText = name;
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