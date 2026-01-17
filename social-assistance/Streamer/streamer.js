// Streamer Portal Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Streamer Portal initialized.');
  generateMockCalendar();
});

// Toggle Booking Overlay
window.toggleBooking = (show) => {
  const overlay = document.getElementById('bookingOverlay');
  if (!overlay) return;

  if (show) {
    overlay.style.display = 'flex';
    setTimeout(() => overlay.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';
  } else {
    overlay.classList.remove('active');
    setTimeout(() => overlay.style.display = 'none', 400);
    document.body.style.overflow = '';
  }
};

// Show Booking for a specific host
window.showBooking = (hostName) => {
  const title = document.getElementById('targetHostName');
  if (title) title.innerText = hostName;
  window.toggleBooking(true);
};

// Mock Calendar Generation
function generateMockCalendar() {
  const grid = document.getElementById('mockCalendar');
  if (!grid) return;

  // Clear existing cells but keep labels (labels are first 7 children)
  const labelsCount = 7;
  while (grid.children.length > labelsCount) {
    grid.removeChild(grid.lastChild);
  }

  // Generate 35 cells (5 weeks)
  for (let i = 0; i < 35; i++) {
    const cell = document.createElement('div');
    const isBooked = Math.random() > 0.75;
    cell.className = `grid-cell ${isBooked ? 'booked' : ''}`;
    cell.innerText = isBooked ? 'X' : 'V';
    
    if (!isBooked) {
      cell.onclick = () => {
        // Simple selection toggle logic
        document.querySelectorAll('.grid-cell').forEach(c => c.style.borderColor = '');
        cell.style.borderColor = '#ffd700';
        console.log('Slot selected:', i);
      };
    }
    
    grid.appendChild(cell);
  }
}

// Finish Booking
window.finishBooking = () => {
  alert('Booking submitted to SERVER and Hoster. Redirection to payment would happen here.');
  window.toggleBooking(false);
};