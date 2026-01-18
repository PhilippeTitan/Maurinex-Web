// Hoster Portal - Management Cockpit Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Hoster Management Cockpit Initialized.');
});

window.switchHosterView = (viewId) => {
    // Update Pills
    document.querySelectorAll('.cockpit-nav .nav-pill').forEach(btn => btn.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // Update Views
    document.querySelectorAll('.dashboard-view').forEach(view => view.classList.remove('active'));
    const target = document.getElementById(`${viewId}View`);
    if(target) target.classList.add('active');
};

let isCreatingNewChannel = false; // Track if we are in "New" or "Edit" mode

// Modal Controls
window.closeModal = (id) => {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
  isCreatingNewChannel = false; // Reset flag on close
};

window.toggleOnboarding = (show) => {
    const el = document.getElementById('onboardingOverlay');
    if(show) el.classList.add('active');
    else el.classList.remove('active');
};

// --- CHANNEL CREATION FLOW ---
window.createNewVirginChannel = () => {
    isCreatingNewChannel = true;
    document.getElementById('hostConfigModal').dataset.channelId = ""; // Clear for new
    
    // Virgin State Data
    const name = "Untitled Channel";
    const icon = "📡";
    const owner = "@hostUser";
    const accepted = ["All Content"];

    // Open config modal directly with virgin data
    openHosterConfig(name, icon, owner, accepted);
    console.log('Opening configuration for a new virgin channel...');
};

// --- HOSTER CONFIGURATION ---
window.openHosterConfig = (name, icon, owner, acceptedContent, channelId = null) => {
  document.getElementById('cfgNameInput').value = name;
  document.getElementById('cfgIcon').textContent = icon;
  if(channelId) document.getElementById('hostConfigModal').dataset.channelId = channelId;
  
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

window.changeChannelIcon = () => {
    const newEmoji = prompt("Enter a new emoji icon for your channel:", "📡");
    if (newEmoji) {
        document.getElementById('cfgIcon').textContent = newEmoji;
    }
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
    const frame = document.createElement('div');
    frame.className = 'platform-pfp-frame';
    
    let domain = "link";
    try {
        const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
        domain = urlObj.hostname;
    } catch(e) { domain = url; }

    const iconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

    frame.innerHTML = `
        <button class="remove-platform-btn" onclick="this.parentElement.remove()">×</button>
        <img src="${iconUrl}" alt="platform" onerror="this.src='https://api.dicebear.com/7.x/identicon/svg?seed=${domain}'">
    `;
    frame.title = url;
    
    const addBtn = grid.querySelector('.grid-add-btn');
    grid.insertBefore(frame, addBtn);
}

// --- SCHEDULER LOGIC ---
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

    col.appendChild(slot);
    closeModal('timeSlotModal');
};

// --- FINAL SAVE ---
window.saveHosterConfig = async () => {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) {
        alert("Session lost. Please login again.");
        return;
    }

    // Collect all data from UI
    const channelData = {
        id: document.getElementById('hostConfigModal').dataset.channelId || null,
        name: document.getElementById('cfgNameInput').value,
        icon: document.getElementById('cfgIcon').textContent,
        price: document.querySelector('.price-input').value,
        duration: document.querySelector('.time-input').value,
        unit: document.querySelector('.unit-select').value,
        
        // Tags
        tags: Array.from(document.querySelectorAll('.accepted-tag')).map(t => t.textContent.replace('×', '').trim()),
        
        // Platforms
        platforms: Array.from(document.querySelectorAll('.platform-pfp-frame:not(.empty)')).map(f => f.title),
        
        // Slots
        slots: Array.from(document.querySelectorAll('.time-slot-box')).map(box => ({
            day: box.parentElement.id.replace('col-', ''),
            start: box.querySelector('.slot-time').textContent.split(' - ')[0],
            end: box.querySelector('.slot-time').textContent.split(' - ')[1],
            status: box.classList.contains('available') ? 'available' : 'private'
        }))
    };

    try {
        const response = await fetch('/.netlify/functions/save-channel', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${auth.token}`
            },
            body: JSON.stringify(channelData)
        });

        const result = await response.json();

        if (result.success) {
            alert('Channel protocol synchronized with database.');
            // Reload page to show real data (we'll implement get-my-channels next)
            location.reload(); 
        } else {
            alert('Sync failed: ' + result.details);
        }
    } catch (err) {
        console.error('Save error:', err);
        alert('Technical uplink failure during save.');
    }
};

function finalizeNewChannel() {
    const grid = document.getElementById('mainChannelsGrid');
    const newCard = document.createElement('div');
    newCard.className = 'channel-card glass';
    
    const name = document.getElementById('cfgNameInput').value;
    const icon = document.getElementById('cfgIcon').textContent;
    const owner = "@hostUser";
    
    // Get currently linked platforms to show on card
    const linkedPfps = document.querySelectorAll('#linkedPlatformsGrid .platform-pfp-frame:not(.empty)');
    let platformHtml = "";
    linkedPfps.forEach(frame => {
        platformHtml += `<div class="mini-platform-pfp">${frame.innerHTML}</div>`;
    });

    if(platformHtml === "") platformHtml = `<span class="platform-tag" style="color: #71717a;">No Platforms Linked</span>`;

    newCard.onclick = () => openHosterConfig(name, icon, owner, ["Custom Set"]);
    
    newCard.innerHTML = `
        <div class="status-badge offline">OFFLINE</div>
        <div class="channel-card-header">
            <div class="channel-icon">${icon}</div>
            <div class="channel-name">${name}</div>
        </div>
        <div class="channel-platforms">
            ${platformHtml}
        </div>
        <div class="channel-stats">
            <div class="stat"><div class="stat-value">0</div><div class="stat-label">Subs</div></div>
            <div class="stat"><div class="stat-value">Pending</div><div class="stat-label">Uplink</div></div>
        </div>
    `;

    grid.insertBefore(newCard, grid.firstChild);
    console.log('New channel finalized and added to grid.');
}