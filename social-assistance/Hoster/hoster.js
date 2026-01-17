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

window.createNewVirginChannel = () => {
    const grid = document.getElementById('mainChannelsGrid');
    const newCard = document.createElement('div');
    newCard.className = 'channel-card glass';
    
    // Virgin State Data
    const name = "Untitled Channel";
    const icon = "📡";
    const owner = "@hostUser";
    const accepted = ["All Content"];

    newCard.onclick = () => openHosterConfig(name, icon, owner, accepted);
    
    newCard.innerHTML = `
        <div class="status-badge offline">OFFLINE</div>
        <div class="channel-card-header">
            <div class="channel-icon">${icon}</div>
            <div class="channel-name">${name}</div>
        </div>
        <div class="channel-platforms">
            <span class="platform-tag" style="color: #71717a;">No Platforms Linked</span>
        </div>
        <div class="channel-stats">
            <div class="stat"><div class="stat-value">0</div><div class="stat-label">Subs</div></div>
            <div class="stat"><div class="stat-value">Pending</div><div class="stat-label">Uplink</div></div>
        </div>
    `;

    // Insert at beginning, before the "Add Channel" button
    grid.insertBefore(newCard, grid.firstChild);
    
    // Auto-open config for the fresh channel
    openHosterConfig(name, icon, owner, accepted);
    
    console.log('Virgin channel spawned and config opened.');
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
    
    // Extract domain for a real-ish icon look
    let domain = "link";
    try {
        const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
        domain = urlObj.hostname;
    } catch(e) { domain = url; }

    // Use Google's favicon service for a "real pfp" feel
    const iconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

    frame.innerHTML = `
        <button class="remove-platform-btn" onclick="this.parentElement.remove()">×</button>
        <img src="${iconUrl}" alt="platform" onerror="this.src='https://api.dicebear.com/7.x/identicon/svg?seed=${domain}'">
    `;
    frame.title = url;
    
    const addBtn = grid.querySelector('.grid-add-btn');
    grid.insertBefore(frame, addBtn);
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