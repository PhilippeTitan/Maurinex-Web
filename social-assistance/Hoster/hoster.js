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

window.toggleTagInput = () => {
    const container = document.getElementById('tagAdderCompact');
    container.classList.toggle('active');
    if(container.classList.contains('active')) {
        document.getElementById('newTagInput').focus();
    }
};

window.handleTagKey = (event) => {
    if(event.key === 'Enter') {
        const input = document.getElementById('newTagInput');
        if(input.value.trim() !== "") {
            createTagElement(input.value.trim());
            input.value = "";
            window.toggleTagInput(); // Hide after add
        }
    }
};

// --- LINKED PLATFORMS LOGIC ---
window.togglePlatformInput = () => {
    const box = document.getElementById('platformInputBox');
    box.classList.toggle('active');
    if(box.classList.contains('active')) {
        document.getElementById('newPlatformUrl').focus();
    }
};

window.handlePlatformKey = (event) => {
    if(event.key === 'Enter') {
        const input = document.getElementById('newPlatformUrl');
        if(input.value.trim() !== "") {
            fetchSimulatedPfp(input.value.trim());
            input.value = "";
            window.togglePlatformInput();
        }
    }
};

function fetchSimulatedPfp(url) {
    const grid = document.getElementById('linkedPlatformsGrid');
    
    // Create new PFP frame
    const frame = document.createElement('div');
    frame.className = 'platform-pfp-frame';
    
    // Determine platform icon for simulation
    let icon = '🔗';
    if(url.includes('youtube')) icon = '🎬';
    if(url.includes('tiktok')) icon = '📱';
    if(url.includes('twitch')) icon = '🎮';

    frame.innerHTML = `<span class="pfp-placeholder" style="color: #ffd700; opacity: 1;">${icon}</span>`;
    frame.title = url; // Show link on hover
    
    // Add remove on right-click for management
    frame.oncontextmenu = (e) => { e.preventDefault(); frame.remove(); };

    grid.appendChild(frame);
    
    // Remove the "empty" placeholder if it exists
    const empty = grid.querySelector('.empty');
    if(empty) empty.remove();
}

let currentTargetDayColumn = null;

function generateEditableScheduler() {
  const grid = document.getElementById('editableSchedulerGrid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  days.forEach(day => {
    const col = document.createElement('div');
    col.className = 'calendar-day-column';
    col.id = `col-${day}`;
    
    // Header for internal reference if needed
    // Add (+) button at the top of each day
    const addBtn = document.createElement('button');
    addBtn.className = 'add-slot-btn';
    addBtn.innerHTML = '+';
    addBtn.onclick = () => openAddSlot(day);
    
    col.appendChild(addBtn);
    grid.appendChild(col);
  });
}

window.openAddSlot = (day) => {
    document.getElementById('slotTargetDay').textContent = day;
    currentTargetDayColumn = `col-${day}`;
    document.getElementById('timeSlotModal').classList.add('active');
};

window.saveTimeSlot = () => {
    const start = document.getElementById('slotStartTime').value;
    const end = document.getElementById('slotEndTime').value;
    const status = document.getElementById('slotStatus').value;
    const col = document.getElementById(currentTargetDayColumn);

    if(!start || !end) return;

    const slot = document.createElement('div');
    slot.className = `time-slot-box ${status}`;
    slot.innerHTML = `
        <button class="remove-slot-btn" onclick="this.parentElement.remove()">×</button>
        <span class="slot-time">${start} - ${end}</span>
        <span class="slot-status">${status === 'available' ? 'Free' : 'Private'}</span>
    `;

    // Append after the add button
    col.appendChild(slot);
    
    closeModal('timeSlotModal');
};

window.saveHosterConfig = () => {
    alert('Channel Protocol and Availability Map synchronized with SERVER.');
    closeModal('hostConfigModal');
};