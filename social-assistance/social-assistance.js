// Social Assistance Hub Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Stream Marketplace initialized.');
  
  // Handle Filter clicks
  const filters = document.querySelectorAll('.filter-btn');
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(f => f.classList.remove('active'));
      btn.classList.add('active');
      const category = btn.textContent.toLowerCase();
      console.log('Filtering by:', category);
      // Filter logic will be implemented with real data
    });
  });
});

// View Grid logic (Streamer side)
function viewHosterGrid(hosterId) {
  window.location.href = `Streamer/index.html?hoster=${hosterId}`;
}