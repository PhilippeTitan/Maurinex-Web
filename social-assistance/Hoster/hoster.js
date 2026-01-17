// Hoster Portal - Management Cockpit Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Hoster Management Cockpit Initialized.');
});

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
};

window.toggleOnboarding = (show) => {
    const el = document.getElementById('onboardingOverlay');
    if(show) el.classList.add('active');
    else el.classList.remove('active');
};

// --- HOSTER CONFIGURATION ---
window.openHosterConfig = (name, icon, owner, acceptedContent) => {
  document.getElementById('cfgName').textContent = name;
  document.getElementById('cfgIcon').textContent = icon;
  
  // Render Tags
  const tagBox = document.getElementById('cfgAcceptedTags');
  tagBox.innerHTML = '';
  acceptedContent.forEach(tag => {
      createTagElement(tag);
  });

  generateEditableScheduler();
  document.getElementById('hostConfigModal').classList.add('active');
  document.body.style.overflow = 'hidden';
};

function createTagElement(text) {
    const tagBox = document.getElementById('cfgAcceptedTags');
    const div = document.createElement('div');
    div.className = 'accepted-tag';
    div.innerHTML = `${text} <span class="tag-remove" onclick="this.parentElement.remove()">×</span>`;
    tagBox.appendChild(div);
}

window.addAcceptedTag = () => {
    const input = document.getElementById('newTagInput');
    if(input.value.trim() !== "") {
        createTagElement(input.value.trim());
        input.value = "";
    }
};

function generateEditableScheduler() {
  const grid = document.getElementById('editableSchedulerGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  days.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    
    // Generate standard 24-hour slots or a focused range
    for (let i = 0; i < 8; i++) {
      const startTime = 10 + i;
      const endTime = startTime + 1;
      const timeStr = `${startTime}:00 - ${endTime}:00`;
      
      // Default to private/unavailable for management
      const status = Math.random() > 0.5 ? 'available' : 'private';
      
      const slot = document.createElement('div');
      slot.className = `time-slot-box ${status}`;
      slot.innerHTML = `
        <span class="slot-time">${timeStr}</span>
        <span class="slot-status">${status === 'available' ? 'Free' : 'Private'}</span>
      `;
      
      slot.onclick = () => {
          if(slot.classList.contains('rented')) return; // Can't toggle if already rented
          
          if(slot.classList.contains('available')) {
              slot.classList.remove('available');
              slot.classList.add('private');
              slot.querySelector('.slot-status').textContent = 'Private';
          } else {
              slot.classList.remove('private');
              slot.classList.add('available');
              slot.querySelector('.slot-status').textContent = 'Free';
          }
      };
      
      col.appendChild(slot);
    }
    grid.appendChild(col);
  });
}

window.saveHosterConfig = () => {
    alert('Channel Protocol and Availability Map synchronized with SERVER.');
    closeModal('hostConfigModal');
};