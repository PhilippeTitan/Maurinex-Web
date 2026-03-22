/* --- ADMIN LOGIC (Unified Concept - Simplified) --- */
    
    let coreTranslations = [];
    let serviceDetailsData = {};
    let terminalLines = [
        { type: 'command', text: 'systemctl status maurinex-server' },
        { type: 'success', text: 'ACTIVE (RUNNING) - Port 5173 secured' },
        { type: 'command', text: 'docker-compose ps' },
        { type: 'success', text: 'LibreTranslate: Up and Healthy' }
    ];
    let translationSuggestions = {};
    let selectedLang = null;
    
    // --- State Variables ---
    let isEditModeActive = false;
    let stagedChanges = new Map(); // Changed to let to allow reassignment on load

    // Carousel state
    let currentIndex = 0;
    let totalCards = 0;
    let cards = [];

    // Detail Panel state
    let openDetailIndex = null;
    let detailPanel, detailContent, detailTitle, detailBackdrop;
    
    // Agent State
    let isSummoning = false;

    function pushTerminalLog(type, text) {
        // Prevent duplicate consecutive messages
        if (terminalLines.length > 0) {
            const lastLine = terminalLines[terminalLines.length - 1];
            if (lastLine.type === type && lastLine.text === text) return;
        }
        terminalLines.push({ type, text, timestamp: Date.now() });
        renderTerminal(true);
    }

    async function syncSystemBoot() {
        try {
            const res = await fetch('/api/system/info');
            const data = await res.json();
            const lastBoot = localStorage.getItem('lastBootId');
            
            if (data.bootId && data.bootId !== lastBoot) {
                // Server has restarted! Clear terminal logs.
                terminalLines = [];
                localStorage.removeItem('terminalHistory');
                localStorage.setItem('lastBootId', data.bootId);
                console.log('[SYSTEM] Backend restart detected. Terminal cleared.');
            }
        } catch (e) {
            console.warn('[SYSTEM] Failed to sync boot ID');
        }
    }

    function saveStagedChanges() {
        const serializable = Array.from(stagedChanges.entries());
        localStorage.setItem('adminStagedChanges', JSON.stringify(serializable));
        updateProposeButtonState();
    }

    function loadStagedChanges() {
        const stored = localStorage.getItem('adminStagedChanges');
        if (stored) {
            try {
                const entries = JSON.parse(stored);
                stagedChanges = new Map(entries);
                if (stagedChanges.size > 0) {
                    isEditModeActive = true;
                    // Auto-enable edit mode UI
                    const servicesTabEl = document.getElementById('servicesTab');
                    const fabContainer = document.getElementById('fab-container');
                    if (servicesTabEl) servicesTabEl.classList.add('in-edit-mode');
                    if (fabContainer) fabContainer.classList.add('active');
                    updateProposeButtonState();
                    renderVaultItems();
                }
            } catch (e) {
                console.error('Failed to load staged changes', e);
            }
        }
    }

    // --- 1. Initialization ---

    document.addEventListener('DOMContentLoaded', () => {
        initApp();
    });

    async function checkAgentStatus() {
        try {
            const res = await fetch('/api/agent/status');
            const data = await res.json();
            const btn = document.getElementById('headerSummonBtn');
            const sidebar = document.querySelector('.terminal-sidebar');
            
            // Check if terminal history shows a previous successful handshake in this session
            const hasSuccessfulHandshake = terminalLines.some(l => l.text && l.text.includes('Handshake Verified'));

            if (data.active && hasSuccessfulHandshake) {
                if (btn) {
                    btn.classList.remove('summon-starting', 'summon-inactive');
                    btn.classList.add('summon-active');
                    btn.innerText = 'Agent Online';
                    btn.disabled = true;
                }
                if (sidebar) sidebar.classList.add('active-ai');
                isGeminiActive = true;
            } else if (data.active && !hasSuccessfulHandshake) {
                // Process exists but we haven't handshaked in this browser session yet
                if (btn && !btn.classList.contains('summon-starting')) {
                    btn.classList.remove('summon-active');
                    btn.classList.add('summon-inactive');
                    btn.innerText = '[!] Reconnect Agent';
                    btn.disabled = false;
                }
                isGeminiActive = false;
            } else {
                // Only reset if we aren't currently waiting for it to start
                if (btn && !btn.classList.contains('summon-starting')) {
                    btn.classList.remove('summon-active', 'summon-starting');
                    btn.classList.add('summon-inactive');
                    btn.innerText = '[+] Call Agent';
                    btn.disabled = false;
                }
                isGeminiActive = false;
            }
        } catch (e) {
            console.error('Agent heartbeat failed', e);
        }
    }

    let lastProcessedLogTime = null;

    async function syncSystemLogs() {
        try {
            const res = await fetch('/api/system/logs');
            const data = await res.json();
            
            // Merge and sort all logs by timestamp
            const allLogs = [
                ...data.server.map(l => ({ ...l, type: 'server' })),
                ...data.manager.map(l => ({ ...l, type: 'manager' }))
            ].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

            allLogs.forEach(log => {
                if (!lastProcessedLogTime || new Date(log.timestamp) > new Date(lastProcessedLogTime)) {
                    displaySystemLog(log);
                    lastProcessedLogTime = log.timestamp;
                }
            });
        } catch (e) {
            // Silence errors during shutdown
        }
    }

    function displaySystemLog(log) {
        const stream = document.getElementById('rawStreamContent');
        if (!stream) return;

        const line = document.createElement('div');
        line.className = 'stream-line';
        const time = new Date(log.timestamp).toLocaleTimeString();
        
        let color = '#a1a1aa';
        let label = 'SYS';
        
        if (log.source === 'server') { color = '#60a5fa'; label = 'SRV'; }
        if (log.source === 'manager') { color = '#facc15'; label = 'MGR'; }

        line.innerHTML = `<span style="color: #71717a;">[${time}]</span> <span style="color: ${color}; font-weight: bold;">${label}:</span> ${log.text}`;
        
        stream.appendChild(line);
        stream.scrollTop = stream.scrollHeight;
        if (stream.children.length > 100) stream.removeChild(stream.firstChild);
    }

    async function initApp() {
        const urlParams = new URLSearchParams(window.location.search);
        const isHardRefresh = urlParams.has('hard-refresh');

        await syncSystemBoot(); // Check for backend restart
        loadTerminalHistory(); // Restore logs if valid
        await refreshDataFromDisk(isHardRefresh);
        
        loadStagedChanges(); // Restore work-in-progress

        detailPanel = document.getElementById('detailContent');
        detailContent = document.getElementById('detail-view-content');
        detailTitle = document.getElementById('detailViewTitle');
        detailBackdrop = document.getElementById('detailViewBackdrop');

        const fabContainer = document.getElementById('fab-container');
        const editModeFAB = document.getElementById('editModeFAB');

        if (editModeFAB && fabContainer) {
            editModeFAB.addEventListener('click', () => {
                if (isEditModeActive && stagedChanges.size > 0) {
                    if (!confirm(`Discard ${stagedChanges.size} unsaved changes?`)) return;
                }

                isEditModeActive = !isEditModeActive;
                const servicesTabEl = document.getElementById('servicesTab');
                if (servicesTabEl) servicesTabEl.classList.toggle('in-edit-mode', isEditModeActive);
                fabContainer.classList.toggle('active', isEditModeActive);
                
                if (!isEditModeActive) stagedChanges.clear();
                updateProposeButtonState();
                renderServicesEditor(); 
            });
        }

        renderTerminal();
        updateMetricsUI();
        checkAgentStatus(); // Initial check
        setupTabs();
        setupDeviceClass(); 
        
        setInterval(updateMetricsUI, 5000);
        setInterval(checkAgentStatus, 5000); // Poll agent status
        setInterval(syncSystemLogs, 2000); // Poll server/manager logs
        document.addEventListener('keydown', handleGlobalKeyboard);
    }

    async function refreshDataFromDisk(showLogs = false) {
        if (showLogs) {
            pushTerminalLog('info', '[SYSTEM] Initiating deep re-analysis of all.js...');
        }

        try {
            const res = await fetch('/api/translations/current');
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            const freshData = await res.json();
            
            // Update global data structures - FORCE EN ONLY
            window.MaurinexTranslations = freshData;
            serviceDetailsData = { en: freshData.serviceDetails.en }; // Law: Only EN details
            
            coreTranslations = [{
                name: "EN Strings",
                id: "en",
                data: freshData.translations.en
            }];
            
            if (showLogs) {
                pushTerminalLog('success', '[SUCCESS] Re-analysis complete. UI synchronized with disk state.');
            }
            console.log('[SYSTEM] Translation data refreshed. EN LAW ENFORCED.');
        } catch (e) {
            console.warn('[SYSTEM] Data refresh failed. Falling back to local data.', e);
            if (showLogs) {
                pushTerminalLog('error', '[CRITICAL] Re-analysis failed. Check server status.');
            }
            if (window.MaurinexTranslations) {
                serviceDetailsData = { en: window.MaurinexTranslations.serviceDetails.en };
                coreTranslations = [{
                    name: "EN Strings",
                    id: "en",
                    data: window.MaurinexTranslations.translations.en
                }];
            }
        }
    }

    // --- 2. Tab Logic ---

    function setupTabs() {
        const tabs = document.querySelectorAll('.tab');
        const fabContainer = document.getElementById('fab-container');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                cleanupAllUIState();
                document.querySelectorAll('.tab, .tab-content').forEach(el => el.classList.remove('active'));
                tab.classList.add('active');
                const tabName = tab.dataset.tab;
                const targetTab = document.getElementById(`${tabName}Tab`);
                if (targetTab) targetTab.classList.add('active');
                
                if (fabContainer) {
                    if (tabName === 'services') {
                        fabContainer.classList.add('active');
                        updateProposeButtonState();
                    } else {
                        fabContainer.classList.remove('active');
                    }
                }

                if (tabName === 'terminal') renderTerminal();
                if (tabName === 'metrics') updateMetricsUI();
                if (tabName === 'services') renderServicesEditor();
            });
        });
    }

    function cleanupAllUIState() {
        if (isEditModeActive) {
            stagedChanges.clear();
            isEditModeActive = false;
            document.getElementById('servicesTab')?.classList.remove('in-edit-mode');
            document.getElementById('fab-container')?.classList.remove('active');
            updateProposeButtonState();
        }
        if (detailPanel?.classList.contains('active')) closeDetail();
        
        // Reset Control Panel state
        exitControlWorkspace();

        currentIndex = 0;
        selectedLang = null;
    }

    function handleGlobalKeyboard(e) {
        const activeEl = document.activeElement;
        const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable);
        
        if (document.getElementById('servicesTab')?.classList.contains('active') && !detailPanel.classList.contains('active')) {
            if (isEditModeActive && isTyping) return;
            if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); }
            if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); }
        }

        if (e.key === 'Escape') {
            if (document.getElementById('serviceEditModal').classList.contains('active')) closeServiceEditModal();
            else if (detailPanel.classList.contains('active')) closeDetail();
        }
    }

    // --- 3. Change Tracking & History Vault ---

    function handleServiceChange(event, key, originalLang, isArray) {
      const target = event.target;
      const rawValue = (target.value !== undefined) ? target.value : target.innerText;
      
      const newValue = isArray 
        ? rawValue.split('\n').map(l => l.trim()).filter(l => l !== "") 
        : rawValue;
      
      const newValueStr = isArray ? newValue.join('\n') : String(newValue).trim();
      
      // Get original value with fixed greedy logic
      let originalValue = getNestedValue(window.MaurinexTranslations, key);
      if (isArray && Array.isArray(originalValue)) originalValue = originalValue.join('\n');
      const originalValueStr = String(originalValue || "").trim();

      const parentContainer = target.closest('.editor-group') || target.closest('.form-group');

      // History / Staging Logic
      let change = stagedChanges.get(key);
      if (!change) {
          change = {
              key,
              originalLang,
              isArray,
              originalValue: originalValueStr,
              currentValue: isArray ? (originalValue || []) : (originalValueStr || ""),
              history: [originalValueStr],
              currentIndex: 0
          };
      }

      // Only push if different from current history pointer
      const currentHistoryVal = change.history[change.currentIndex];
      if (newValueStr !== currentHistoryVal) {
          // Truncate future history if we diverge
          change.history = change.history.slice(0, change.currentIndex + 1);
          change.history.push(newValueStr);
          change.currentIndex++;
      }

      change.currentValue = newValue;

      // Determine if effectively dirty (differs from disk)
      const isDirty = (newValueStr !== originalValueStr);

      // If matches original AND no history to redo, clean up
      if (!isDirty && change.history.length <= 1) {
          stagedChanges.delete(key);
          if (parentContainer) parentContainer.classList.remove('field-modified');
      } else {
          stagedChanges.set(key, change);
          if (parentContainer) {
              // Mark visually modified only if value differs from original
              if (isDirty) parentContainer.classList.add('field-modified');
              else parentContainer.classList.remove('field-modified');
          }
      }

      updateHistoryUI(key);
      updateProposeButtonState();
      renderVaultItems();
      saveStagedChanges(); // Persist

      // UI Polish: Update Icon Preview in Title if changed
      if (key.endsWith('.icon')) {
          const preview = document.getElementById('titleIconPreview');
          if (preview) preview.textContent = newValueStr;
      }
    }

    function navigateHistory(key, direction) {
        const change = stagedChanges.get(key);
        if (!change) return;

        let newIndex = change.currentIndex + direction;
        if (newIndex < 0) newIndex = 0;
        if (newIndex >= change.history.length) newIndex = change.history.length - 1;

        if (newIndex !== change.currentIndex) {
            change.currentIndex = newIndex;
            const valStr = change.history[newIndex];
            change.currentValue = change.isArray ? valStr.split('\n') : valStr;

            // Update Input DOM
            const input = document.querySelector(`[data-path="${key}"]`);
            if (input) input.value = valStr;
            
            // Visual feedback for dirty state
            const parentContainer = input ? (input.closest('.editor-group') || input.closest('.form-group')) : null;
            if (parentContainer) {
                if (valStr !== change.originalValue) parentContainer.classList.add('field-modified');
                else parentContainer.classList.remove('field-modified');
            }

            updateHistoryUI(key);
            renderVaultItems();
            updateProposeButtonState();
        }
    }

    function updateHistoryUI(key) {
        // Find the history controls container for this key
        // IDs are sanitized: key.replace(/[\[\].]/g, '_') -> "history_controls_" + sanitized
        const sanitizedKey = key.replace(/[\[\].]/g, '_');
        const container = document.getElementById(`history_${sanitizedKey}`);
        if (!container) return;

        const change = stagedChanges.get(key);
        const btnPrev = container.querySelector('.history-prev');
        const btnNext = container.querySelector('.history-next');
        const counter = container.querySelector('.history-counter');

        if (!change || change.history.length <= 1) {
            if (btnPrev) btnPrev.disabled = true;
            if (btnNext) btnNext.disabled = true;
            if (counter) counter.innerText = ''; // Hide counter if no history
            return;
        }

        if (btnPrev) btnPrev.disabled = (change.currentIndex <= 0);
        if (btnNext) btnNext.disabled = (change.currentIndex >= change.history.length - 1);
        if (counter) counter.innerText = `(${change.currentIndex + 1}/${change.history.length})`;
    }

    function toggleHistoryVault() {
        const vault = document.getElementById('historyVaultDropdown');
        if (vault) vault.classList.toggle('active');
    }

    function renderVaultItems() {
        const list = document.getElementById('vaultList');
        if (!list) return;

        if (stagedChanges.size === 0) {
            list.innerHTML = '<div class="empty-vault-msg">No changes staged yet.</div>';
            return;
        }

        list.innerHTML = Array.from(stagedChanges.values()).map(change => {
            // Precision breadcrumb logic
            let prettyKey = change.key
                .replace('translations.en.', 'SITE > ')
                .replace('serviceDetails.en', 'SERVICES')
                .replace(/\.services\[/g, ' > ITEM [')
                .replace(/\[(\d+)\]/g, '[$1]')
                .replace(/\.(\w+)/g, ' > $1')
                .toUpperCase();

            let deltaHtml = '';
            if (change.type === 'delete') {
                deltaHtml = `<span class="delta-old" style="text-decoration: line-through; opacity: 0.5;">${change.originalValue}</span> <span class="status-pill offline" style="margin-left: 10px; background: rgba(248, 113, 113, 0.1); color: #f87171; border: 1px solid rgba(248, 113, 113, 0.3);">REMOVAL</span>`;
            } else if (change.type === 'add') {
                deltaHtml = `<span class="status-pill online" style="background: rgba(74, 222, 128, 0.1); color: #4ade80; border: 1px solid rgba(74, 222, 128, 0.3);">NEW ITEM</span>`;
            } else {
                const oldVal = (change.originalValue && String(change.originalValue).trim() !== "") ? change.originalValue : '(empty)';
                const newVal = Array.isArray(change.currentValue) ? change.currentValue.join(' | ') : change.currentValue;
                deltaHtml = `<span class="delta-old">${oldVal.substring(0, 15)}${oldVal.length>15?'...':''}</span> <span class="delta-arrow">➔</span> <span class="delta-new">${newVal.substring(0, 15)}${newVal.length>15?'...':''}</span>`;
            }

            return `
                <div class="vault-item" onclick="jumpToChange('${change.key}')" title="Click to jump to this field">
                    <div style="flex: 1;">
                        <span class="vault-item-key">${prettyKey}</span>
                        <div class="vault-item-delta">${deltaHtml}</div>
                    </div>
                    <button class="vault-undo-btn" onclick="event.stopPropagation(); undoChange('${change.key}')" title="Undo this change">↺</button>
                </div>`;
        }).join('');
    }

    function undoChange(key) {
        if (!stagedChanges.has(key)) return;
        
        stagedChanges.delete(key);
        saveStagedChanges(); // Persist removal
        
        // Refresh UI components to reflect revert
        updateProposeButtonState();
        renderVaultItems();
        
        // If we are currently looking at this field, refresh the editor
        if (document.getElementById('servicesTab').classList.contains('active')) {
            renderServicesEditor();
            if (detailPanel.classList.contains('active') && openDetailIndex !== null) {
                // Re-render modal to show reverted state
                openDetail(openDetailIndex);
            }
        } else if (document.getElementById('controlWorkspace')?.classList.contains('active')) {
            // Find which section we are in and re-render
            const visibleSection = document.getElementById('activeSectionTitle').innerText.split(' ')[0].toLowerCase();
            renderSectionEditor(visibleSection);
        }
    }

    function jumpToChange(key) {
        const vault = document.getElementById('historyVaultDropdown');
        if (vault) vault.classList.remove('active');

        // Logic to determine destination
        if (key.startsWith('serviceDetails')) {
            // Switch to services tab
            document.querySelector('[data-tab="services"]').click();
            
            // Parse Index: serviceDetails.en[0]...
            const match = key.match(/\[(\d+)\]/);
            if (match) {
                const catIndex = parseInt(match[1]);
                openDetail(catIndex);
                
                // Wait for modal render then scroll
                setTimeout(() => {
                    const elId = key.replace(/[\[\].]/g, '_');
                    const target = document.getElementById(elId);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        target.parentElement.classList.add('pulse-highlight');
                        setTimeout(() => target.parentElement.classList.remove('pulse-highlight'), 1000);
                    }
                }, 300);
            }
        } else if (key.startsWith('translations')) {
            // Switch to control tab
            document.querySelector('[data-tab="control"]').click();
            
            // Map key to section
            let section = 'home';
            if (key.includes('about.')) section = 'about';
            if (key.includes('contact.')) section = 'contact';
            
            focusControlSection(section);
            
            setTimeout(() => {
                const elId = key.replace(/[\[\].]/g, '_');
                const target = document.getElementById(elId);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    target.parentElement.classList.add('pulse-highlight');
                    setTimeout(() => target.parentElement.classList.remove('pulse-highlight'), 1000);
                }
            }, 300);
        }
    }

    async function discardAllChanges() {
        if (!confirm('Discard all pending changes? This cannot be undone.')) return;
        
        stagedChanges.clear();
        localStorage.removeItem('adminStagedChanges'); // Wipe persistence
        
        // LAW: Full reset from disk to wipe structural additions/removals
        await refreshDataFromDisk(true);
        
        updateProposeButtonState();
        renderVaultItems();
        
        // Close modal if open
        if (detailPanel?.classList.contains('active')) {
            closeDetail();
        }

        renderServicesEditor();
        exitControlWorkspace();
        
        const vault = document.getElementById('historyVaultDropdown');
        if (vault) vault.classList.remove('active');
    }

    // Close vault when clicking outside
    document.addEventListener('click', (e) => {
        const vault = document.getElementById('historyVaultDropdown');
        const button = document.getElementById('vaultToggleButton');
        if (vault && button && !vault.contains(e.target) && !button.contains(e.target)) {
            vault.classList.remove('active');
        }
    });

    // --- 4. Control Panel (Content Vault) Logic ---

    const SECTION_MAP = {
        home: ['nav.', 'h1.', 'main.'],
        about: ['about.'],
        contact: ['contact.']
    };

    function focusControlSection(sectionId) {
        const stage = document.getElementById('controlSelectionStage');
        const workspace = document.getElementById('controlWorkspace');
        const title = document.getElementById('activeSectionTitle');
        
        if (stage) stage.style.display = 'none';
        if (workspace) {
            workspace.style.display = 'flex';
            setTimeout(() => workspace.classList.add('active'), 10);
        }
        if (title) title.innerText = sectionId.toUpperCase() + " Workspace";
        
        renderSectionEditor(sectionId);
    }

    function exitControlWorkspace() {
        const stage = document.getElementById('controlSelectionStage');
        const workspace = document.getElementById('controlWorkspace');
        
        if (workspace) {
            workspace.classList.remove('active');
            setTimeout(() => workspace.style.display = 'none', 500);
        }
        if (stage) stage.style.display = 'grid';
    }

    function renderSectionEditor(sectionId) {
        const container = document.getElementById('controlEditorArea');
        if (!container) return;

        const lang = 'en'; 
        const data = window.MaurinexTranslations.translations[lang];
        const prefixes = SECTION_MAP[sectionId];
        
        container.innerHTML = Object.entries(data)
            .filter(([key]) => prefixes.some(p => key.startsWith(p)))
            .map(([key, value]) => {
                const fieldKey = `translations.${lang}.${key}`; 
                const elementId = fieldKey.replace(/[\[\].]/g, '_'); // Sanitize ID
                const stagedChange = stagedChanges.get(fieldKey);
                const displayValue = stagedChange ? (Array.isArray(stagedChange.currentValue) ? stagedChange.currentValue.join('\n') : stagedChange.currentValue) : String(value);
                const isLong = displayValue.length > 60;

                // Check for history to pre-enable buttons if re-rendering
                let counterText = '';
                let prevDisabled = 'disabled';
                let nextDisabled = 'disabled';
                if (stagedChange && stagedChange.history && stagedChange.history.length > 1) {
                    counterText = `(${stagedChange.currentIndex + 1}/${stagedChange.history.length})`;
                    if (stagedChange.currentIndex > 0) prevDisabled = '';
                    if (stagedChange.currentIndex < stagedChange.history.length - 1) nextDisabled = '';
                }

                return `
                    <div class="editor-group ${stagedChange && displayValue !== stagedChange.originalValue ? 'field-modified' : ''}" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 1rem; border: 1px solid rgba(255,255,255,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <label for="${elementId}" style="margin:0;">${key.replace(/\./g, ' > ').toUpperCase()}</label>
                            <div class="history-controls" id="history_${elementId}">
                                <button class="history-btn history-prev" onclick="navigateHistory('${fieldKey}', -1)" ${prevDisabled}>&lt;</button>
                                <span class="history-counter">${counterText}</span>
                                <button class="history-btn history-next" onclick="navigateHistory('${fieldKey}', 1)" ${nextDisabled}>&gt;</button>
                            </div>
                        </div>
                        ${isLong 
                            ? `<textarea id="${elementId}" name="${fieldKey}" rows="4" data-path="${fieldKey}" onchange="handleServiceChange(event, '${fieldKey}', '${lang}', false)">${displayValue}</textarea>` 
                            : `<input id="${elementId}" name="${fieldKey}" type="text" value="${displayValue}" data-path="${fieldKey}" onchange="handleServiceChange(event, '${fieldKey}', '${lang}', false)">`}
                    </div>`;
            }).join('');
    }

    // --- 5. Services Tab (3D Carousel) Logic ---

    function renderServicesEditor() {
      const container = document.getElementById('simpleCardsContainer');
      if (!container) return;

      const langServices = serviceDetailsData['en'];
      if (!langServices) return;

      // Filter out staged deletions
      const visibleCategories = langServices.filter(c => c && !c._staged_deleted);

      container.innerHTML = visibleCategories.map((category) => {
          const actualIdx = serviceDetailsData['en'].indexOf(category);
          return `
          <div class="service-card" data-index="${actualIdx}" onclick="handleCardActivation(${actualIdx})">
            <div class="service-card-icon" style="font-size: 2rem; margin-bottom: 1rem;">${category.icon || '✦'}</div>
            <div class="service-category">${category.category_title || ''}</div>
            ${(category.services || []).filter(s => s && !s._staged_deleted).map(s => {
                if ((s.h3 && s.h3.trim() !== '') || (s.summary && s.summary.trim() !== '')) {
                    return `<div class="service-item"><div class="service-title">${s.h3 || ''}</div><p class="service-desc">${s.summary || ''}</p></div>`;
                }
                return '';
            }).join('')}
          </div>`;
      }).join('');

      cards = Array.from(container.querySelectorAll('.service-card'));
      totalCards = cards.length;
      updateCards();
    }

    function updateCards() {
      if (!cards.length) return;
      cards.forEach((card, index) => {
        card.classList.remove('active', 'prev', 'next', 'hidden', 'hidden-right');
        if (index === currentIndex) card.classList.add('active');
        else if (index === (currentIndex - 1 + totalCards) % totalCards) card.classList.add('prev');
        else if (index === (currentIndex + 1) % totalCards) card.classList.add('next');
        else if (index < currentIndex) card.classList.add('hidden');
        else card.classList.add('hidden-right');
      });
    }

    function nextCard() { currentIndex = (currentIndex + 1) % (totalCards || 1); updateCards(); }
    function prevCard() { currentIndex = (currentIndex - 1 + totalCards) % (totalCards || 1); updateCards(); }

    // --- Carousel Auto-Test System ---
    let carouselTestInterval = null;
    function runCarouselTest() {
        if (carouselTestInterval) return;
        pushTerminalLog('info', '[DEBUG] Starting Carousel Stress Test (3s intervals)...');
        carouselTestInterval = setInterval(() => {
            nextCard();
            const card = cards[currentIndex];
            if (card) {
                const title = card.querySelector('.service-category')?.innerText || 'Untitled';
                pushTerminalLog('info', `[CAROUSEL] Cycling to: ${title}`);
            }
        }, 3000);
        
        const testBtn = document.getElementById('carouselTestBtn');
        if (testBtn) {
            testBtn.innerText = 'Stop Test Cycle';
            testBtn.classList.add('delete');
            testBtn.onclick = stopCarouselTest;
        }
    }

    function stopCarouselTest() {
        if (!carouselTestInterval) return;
        clearInterval(carouselTestInterval);
        carouselTestInterval = null;
        pushTerminalLog('success', '[DEBUG] Carousel Stress Test Halting.');
        
        const testBtn = document.getElementById('carouselTestBtn');
        if (testBtn) {
            testBtn.innerText = 'Test Cycle';
            testBtn.classList.remove('delete');
            testBtn.onclick = runCarouselTest;
        }
    }

    function handleCardActivation(index) {
        if (detailPanel?.classList.contains('active') && openDetailIndex === index) closeDetail();
        else openDetail(index);
    }

    // --- 6. Primary Modal (Category Detail) Logic ---

    function openDetail(index) {
        const lang = 'en'; 
        const category = serviceDetailsData[lang]?.[index];
        if (!category || category._staged_deleted) return;

                openDetailIndex = index;

                const detailTitleEl = document.getElementById('detailViewTitle');

                if (detailTitleEl) {

                    const icon = stagedChanges.get(`serviceDetails.${lang}.${index}.icon`)?.currentValue || category.icon || '✦';

                    detailTitleEl.innerHTML = `<span id="titleIconPreview" style="margin-right: 10px;">${icon}</span> Editing: ${category.category_title || category.title}`;

                }

        let fields = [
            { key: `serviceDetails.${lang}.${index}.icon`, label: 'Category Icon (Emoji)', value: category.icon },
            { key: `serviceDetails.${lang}.${index}.category_title`, label: 'Card Title', value: category.category_title },
            { key: `serviceDetails.${lang}.${index}.title`, label: 'Detail Panel Title', value: category.title },
            { key: `serviceDetails.${lang}.${index}.subtitle`, label: 'Detail Panel Subtitle', value: category.subtitle, type: 'textarea' },
            { key: `serviceDetails.${lang}.${index}.description`, label: 'Detail Panel Description', value: category.description, type: 'textarea' }
        ];

        let propertiesHtml = '<div class="category-edit-section"><h3>Category Properties</h3>';
        fields.forEach(f => {
            const stagedChange = stagedChanges.get(f.key);
            const displayValue = stagedChange ? (Array.isArray(stagedChange.currentValue) ? stagedChange.currentValue.join('\n') : stagedChange.currentValue) : f.value;
            const elementId = f.key.replace(/[\[\].]/g, '_');

            // History Controls State
            let counterText = '';
            let prevDisabled = 'disabled';
            let nextDisabled = 'disabled';
            if (stagedChange && stagedChange.history && stagedChange.history.length > 1) {
                counterText = `(${stagedChange.currentIndex + 1}/${stagedChange.history.length})`;
                if (stagedChange.currentIndex > 0) prevDisabled = '';
                if (stagedChange.currentIndex < stagedChange.history.length - 1) nextDisabled = '';
            }

            propertiesHtml += `
                <div class="form-group ${stagedChange && displayValue !== stagedChange.originalValue ? 'field-modified' : ''}">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <label for="${elementId}" style="margin:0;">${f.label}</label>
                        <div class="history-controls" id="history_${elementId}">
                            <button class="history-btn history-prev" onclick="navigateHistory('${f.key}', -1)" ${prevDisabled}>&lt;</button>
                            <span class="history-counter">${counterText}</span>
                            <button class="history-btn history-next" onclick="navigateHistory('${f.key}', 1)" ${nextDisabled}>&gt;</button>
                        </div>
                    </div>
                    ${f.type === 'textarea' 
                        ? `<textarea id="${elementId}" name="${f.key}" data-path="${f.key}" rows="4" onchange="handleServiceChange(event, '${f.key}', '${lang}', false)">${displayValue}</textarea>` 
                        : `<input id="${elementId}" name="${f.key}" data-path="${f.key}" type="text" value="${displayValue}" onchange="handleServiceChange(event, '${f.key}', '${lang}', false)">`}
                </div>`;
        });
        propertiesHtml += '</div>';

        // LAW: Filter deleted services from the list
        const visibleServices = (category.services || []).filter(s => !s._staged_deleted);
        detailContent.innerHTML = propertiesHtml + `<div class="admin-detail-cards-wrapper"><h3>Services</h3>${renderDetailCardsFromData(visibleServices, index)}</div>`;

        const footer = document.querySelector('.hero-detail-modal .modal-footer');
        if (footer) footer.innerHTML = `
            <button class="action-button gold" onclick="addService(${index})">Add Service</button>
            <button class="action-button delete" onclick="deleteCategory(${index})">Delete Category</button>`;

        detailPanel.style.display = 'flex';
        detailBackdrop.style.display = 'block';
        setTimeout(() => { detailPanel.classList.add('active'); detailBackdrop.classList.add('active'); }, 10);
    }

    function closeDetail() {
        detailPanel.classList.remove('active');
        detailBackdrop.classList.remove('active');
        setTimeout(() => {
            detailPanel.style.display = 'none';
            detailBackdrop.style.display = 'none';
        }, 400);
        openDetailIndex = null;
    }

    function renderDetailCardsFromData(cardsData, catIndex) {
        if (!Array.isArray(cardsData) || cardsData.length === 0) return '<div class="empty-state">No active services.</div>';
        const lang = 'en';

        return cardsData.map((card) => {
            // NOTE: We must find the original index in the true data structure for the key
            const actualIndex = serviceDetailsData[lang][catIndex].services.indexOf(card);
            const serviceKeyPrefix = `serviceDetails.${lang}[${catIndex}].services[${actualIndex}]`;
            
            // Helper to generate an inline field
            const getField = (subKey, label, value, type = 'text', isArray = false) => {
                const fieldKey = `${serviceKeyPrefix}.${subKey}`;
                const stagedChange = stagedChanges.get(fieldKey);
                const displayValue = stagedChange ? (Array.isArray(stagedChange.currentValue) ? stagedChange.currentValue.join('\n') : stagedChange.currentValue) : value;
                const elementId = fieldKey.replace(/[\[\].]/g, '_');

                // History Controls State
                let counterText = '';
                let prevDisabled = 'disabled';
                let nextDisabled = 'disabled';
                if (stagedChange && stagedChange.history && stagedChange.history.length > 1) {
                    counterText = `(${stagedChange.currentIndex + 1}/${stagedChange.history.length})`;
                    if (stagedChange.currentIndex > 0) prevDisabled = '';
                    if (stagedChange.currentIndex < stagedChange.history.length - 1) nextDisabled = '';
                }

                return `
                    <div class="form-group ${stagedChange && displayValue !== stagedChange.originalValue ? 'field-modified' : ''}" style="margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.2rem;">
                            <label for="${elementId}" style="font-size: 0.65rem; margin:0;">${label}</label>
                            <div class="history-controls" id="history_${elementId}" style="margin-left: 0.5rem;">
                                <button class="history-btn history-prev" onclick="navigateHistory('${fieldKey}', -1)" ${prevDisabled}>&lt;</button>
                                <span class="history-counter">${counterText}</span>
                                <button class="history-btn history-next" onclick="navigateHistory('${fieldKey}', 1)" ${nextDisabled}>&gt;</button>
                            </div>
                        </div>
                        ${type === 'textarea' 
                            ? `<textarea id="${elementId}" data-path="${fieldKey}" rows="3" onchange="handleServiceChange(event, '${fieldKey}', '${lang}', ${isArray})" style="padding: 0.5rem; font-size: 0.85rem;">${displayValue}</textarea>` 
                            : `<input id="${elementId}" type="text" data-path="${fieldKey}" value="${displayValue}" onchange="handleServiceChange(event, '${fieldKey}', '${lang}', ${isArray})" style="padding: 0.5rem; font-size: 0.85rem;">`}
                    </div>`;
            };

            return `
                <article class="detail-card admin-editable-card" style="padding: 1.5rem; margin-bottom: 2rem; border-left: 4px solid #ff8c00; text-align: left; position: relative;">
                    <div class="detail-card-header" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                        <div class="card-column">
                            ${getField('icon', 'Icon', card.icon || '✦')}
                            ${getField('h3', 'Title', card.h3 || '')}
                        </div>
                        <div class="card-column">
                            ${getField('subtitle', 'Subtitle', card.subtitle || '')}
                            ${getField('badge', 'Badge', card.badge || '')}
                        </div>
                    </div>
                    
                    <div class="detail-body">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                            <div class="card-column">
                                ${getField('summary', 'Summary', card.summary || '', 'textarea')}
                            </div>
                            <div class="card-column">
                                ${getField('description', 'Full Description', card.description || '', 'textarea')}
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1rem;">
                            ${getField('features', 'Features (one per line)', (card.features || []).join('\n'), 'textarea', true)}
                            ${getField('priceRanges', 'Prices (one per line)', (card.priceRanges || []).join('\n'), 'textarea', true)}
                        </div>
                    </div>

                    <div class="admin-detail-card-actions" style="margin-top: 1.5rem; display: flex; justify-content: flex-end;">
                        <button class="action-button delete" onclick="deleteService(${catIndex}, ${actualIndex})">Delete Service</button>
                    </div>
                </article>`;
        }).join('');
    }

    function handleDetailCardClick(event, catIndex, serviceIndex) {
        // No-op: Inline editing replaces click-to-modal logic
    }

    // --- 8. Data Modification Helpers ---

    function addCategory() {
        const newCategoryTemplate = {
            icon: "🆕",
            title: "New Category",
            subtitle: "New services available",
            description: "Description for the new category.",
            services: [],
            category_title: "New Category"
        };
        Object.keys(serviceDetailsData).forEach(lang => {
            serviceDetailsData[lang].push(JSON.parse(JSON.stringify(newCategoryTemplate)));
        });
        renderServicesEditor();
        const newCatIndex = serviceDetailsData['en'].length - 1;
        openDetail(newCatIndex);
    }

    async function reviewAllChanges() {
        if (stagedChanges.size === 0) {
            alert('No changes staged to review.');
            return;
        }

        const btn = document.getElementById('review-changes-button');
        const originalText = btn.innerText;
        btn.innerText = 'Translating...';
        btn.disabled = true;

        terminalLines.push({ type: 'info', text: `[QUEUE] Analyzing ${stagedChanges.size} changes for structural safety...` });
        renderTerminal(true);

        // --- STRUCTURAL SORTING LAW ---
        // 1. Edits (no index shift) -> Safe to run first
        // 2. Deletions (REVERSE index order) -> Must be done last to not break edit indices
        // 3. Additions (end of array) -> Can be anywhere, but after deletes is safer for visual logic
        const sortedChanges = Array.from(stagedChanges.values()).sort((a, b) => {
            if (a.type === b.type) {
                if (a.type === 'delete') {
                    // Extract indices and sort descending
                    const idxA = parseInt(a.key.match(/\[(\d+)\]/)?.[1] || 0);
                    const idxB = parseInt(b.key.match(/\[(\d+)\]/)?.[1] || 0);
                    return idxB - idxA;
                }
                return 0;
            }
            // Deletes go LAST (return 1 if a is delete)
            if (a.type === 'delete') return 1; 
            if (b.type === 'delete') return -1;
            return 0;
        });

        const proposalQueue = [];
        const availableLangs = ['fr', 'es']; // Target languages

        try {
            for (const change of sortedChanges) {
                const { key, originalLang, isArray, currentValue, originalValue, type } = change;
                
                if (type === 'delete') {
                    terminalLines.push({ type: 'error', text: `  > Staging removal for: ${key.split('.').pop()}` });
                    proposalQueue.push({
                        key: key,
                        isDeletion: true,
                        old: { en: originalValue },
                        proposals: { fr: 'REMOVED', es: 'REMOVED' },
                        original: 'REMOVED',
                        originalLang: 'en'
                    });
                    continue;
                }

                if (type === 'add') {
                    terminalLines.push({ type: 'success', text: `  > Staging addition for: ${key.split('.').pop()}` });
                    // Capture the full new object from the working data
                    const pathParts = key.replace('serviceDetails.en', '').split(/[[\]\.]+/).filter(Boolean);
                    let newObj = serviceDetailsData['en'];
                    pathParts.forEach(p => { if(newObj) newObj = newObj[p]; });

                    proposalQueue.push({
                        key: key,
                        isAddition: true,
                        newObject: newObj,
                        old: { en: '(none)' },
                        proposals: { fr: 'NEW_ITEM', es: 'NEW_ITEM' },
                        original: 'NEW ITEM',
                        originalLang: 'en'
                    });
                    continue;
                }

                terminalLines.push({ type: 'info', text: `  > Fetching suggestions for: ${key.split('.').pop()}` });
                renderTerminal(true);

                const oldValues = {};
                // Pre-populate old values for comparison on the proposal page
                ['en', 'fr', 'es'].forEach(l => {
                    let langKey = key.replace(`.en`, `.${l}`).replace(`translations.en`, `translations.${l}`);
                    let ov = getNestedValue(window.MaurinexTranslations, langKey);
                    oldValues[l] = (isArray && Array.isArray(ov)) ? ov.join('\n') : ov;
                });

                const suggestions = {};
                const textToTranslate = Array.isArray(currentValue) ? currentValue.join('\n') : currentValue;

                // Call translate for each target language
                for (const target of availableLangs) {
                    try {
                        // Skip translation for technical fields (email, WhatsApp number)
                        const isTechnicalField = key.includes('contact.email') || key.includes('contact.whatsapp');
                        
                        if (isTechnicalField && !key.endsWith('_label')) {
                            suggestions[target] = textToTranslate;
                        } else {
                            const res = await fetch('/api/translate', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ text: textToTranslate, source: 'en', target: target })
                            });
                            const data = await res.json();
                            suggestions[target] = data.translatedText || "";
                        }
                    } catch (err) {
                        console.error(`Translation failed for ${target}:`, err);
                        suggestions[target] = "[Translation Error]";
                    }
                }

                proposalQueue.push({
                    key: key,
                    old: oldValues,
                    proposals: suggestions,
                    original: textToTranslate,
                    originalLang: 'en',
                    isArray: isArray,
                    warnings: []
                });
            }

            terminalLines.push({ type: 'success', text: '[COMPLETE] Proposal queue generated. Redirecting to review...' });
            renderTerminal(true);

            // Store in session and redirect
            sessionStorage.setItem('translationProposalQueue', JSON.stringify(proposalQueue));
            
            // Short delay to let user see success message in terminal
            setTimeout(() => {
                window.location.href = '/admin-proposals.html';
            }, 800);

        } catch (error) {
            console.error('Review process failed:', error);
            alert('The review process encountered an error. Check terminal logs.');
            btn.innerText = originalText;
            btn.disabled = false;
        }
    }

    function setupDeviceClass() {
        const update = () => {
            const isMobile = window.matchMedia('(max-width: 700px)').matches;
            document.body.classList.toggle('is-mobile', isMobile);
            renderServicesEditor();
        };
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(update, 100);
        });
        update();
    }

    function addService(catIndex) {
        const t = { 
            icon: "✨", h3: "New Service", subtitle: "", summary: "", badge: "", description: "", 
            features: [], priceRanges: [], _is_new: true 
        };
        if (!serviceDetailsData['en'][catIndex].services) serviceDetailsData['en'][catIndex].services = [];
        serviceDetailsData['en'][catIndex].services.push(t);
        
        const svcIndex = serviceDetailsData['en'][catIndex].services.length - 1;
        stagedChanges.set(`serviceDetails.en[${catIndex}].services[${svcIndex}]`, {
            key: `serviceDetails.en[${catIndex}].services[${svcIndex}]`,
            type: 'add',
            currentValue: 'New Service Added'
        });

        saveStagedChanges(); // Persist
        updateProposeButtonState();
        renderVaultItems();
        openDetail(catIndex);
    }

    function deleteCategory(catIndex) {
        const cat = serviceDetailsData['en'][catIndex];
        if (confirm(`Stage '${cat.category_title}' for removal?`)) {
            // Garbage Collect: Remove all staged edits for this category and its services
            const prefix = `serviceDetails.en[${catIndex}]`;
            for (const key of stagedChanges.keys()) {
                if (key.startsWith(prefix)) stagedChanges.delete(key);
            }

            cat._staged_deleted = true;
            stagedChanges.set(prefix, {
                key: prefix,
                type: 'delete',
                originalValue: cat.category_title,
                currentValue: 'REMOVED'
            });
            saveStagedChanges(); // Persist
            closeDetail(); 
            renderServicesEditor();
            updateProposeButtonState();
            renderVaultItems();
        }
    }

    function deleteService(catIndex, serviceIndex) {
        const svc = serviceDetailsData['en'][catIndex].services[serviceIndex];
        if (confirm(`Stage service '${svc.h3}' for removal?`)) {
            // Garbage Collect: Remove all staged edits for this specific service
            const prefix = `serviceDetails.en[${catIndex}].services[${serviceIndex}]`;
            for (const key of stagedChanges.keys()) {
                if (key.startsWith(prefix)) stagedChanges.delete(key);
            }

            svc._staged_deleted = true;
            stagedChanges.set(prefix, {
                key: prefix,
                type: 'delete',
                originalValue: svc.h3,
                currentValue: 'REMOVED'
            });
            saveStagedChanges(); // Persist
            openDetail(catIndex);
            updateProposeButtonState();
            renderVaultItems();
        }
    }

    function updateProposeButtonState() {
        const btn = document.getElementById('review-changes-button');
        const counter = document.getElementById('changeCounter');
        
        const count = stagedChanges.size;
        if (counter) counter.innerText = count;
        
        if (btn) btn.disabled = (count === 0);
    }

    function buildAndProposeQueue() {
      if (stagedChanges.size === 0) return;
      const q = [];
      for (const c of stagedChanges.values()) {
        const old = {};
        Object.keys(window.MaurinexTranslations.translations).forEach(l => {
            let lk = c.key.replace(`.en[`, `.${l}[`).replace(`translation.en`, `translation.${l}`);
            let ov = getNestedValue(window.MaurinexTranslations, lk);
            old[l] = (c.isArray && Array.isArray(ov)) ? ov.join('\n') : ov;
        });
        q.push({ key: c.key, old, original: c.currentValue, originalLang: c.originalLang, textToTranslate: c.currentValue, isArray: c.isArray, warnings: [] });
      }
      sessionStorage.setItem('translationProposalQueue', JSON.stringify(q));
      window.location.href = '/admin-proposals.html';
    }

    // --- 10. AI & Terminal Logic ---

    // Chat History State
    let aiChatHistory = [];

    function saveTerminalHistory() {
        // Keep last 50 lines to avoid bloat
        const history = terminalLines.slice(-50);
        localStorage.setItem('terminalHistory', JSON.stringify(history));
    }

    function loadTerminalHistory() {
        const stored = localStorage.getItem('terminalHistory');
        if (stored) {
            try {
                terminalLines = JSON.parse(stored);
                // Ensure legacy logs don't break rendering
                if (!Array.isArray(terminalLines)) terminalLines = [];
            } catch (e) {
                console.warn('Failed to load terminal history', e);
                terminalLines = [];
            }
        }
    }

    function renderTerminal(forceScroll = false) {
      const term = document.getElementById('terminalContent');
      if (!term) return;
      
      saveTerminalHistory(); // Auto-save on render
      
      // If empty (first load), show welcome msg
      if (terminalLines.length === 0) {
          term.innerHTML = `
            <div class="terminal-line system-msg">📡 UPLINK STATUS: WAITING FOR SUMMONS</div>
            <div class="terminal-line system-msg">Click "CALL AGENT" to establish connection.</div>`;
          return;
      }

      const wasAtBottom = term.scrollHeight - term.scrollTop <= term.clientHeight + 50;
      
      term.innerHTML = terminalLines.map(l => {
          if (l.type === 'ai-response') {
              // Advanced markdown-lite for AI long-form responses
              let formatted = l.text
                .replace(/\r\n/g, '<br>')
                .replace(/\n/g, '<br>')
                // Code blocks with syntax hinting
                .replace(/```[a-z]*<br>([\s\S]*?)<br>```/g, '<pre class="terminal-code-block">$1</pre>')
                .replace(/```([\s\S]*?)```/g, '<pre class="terminal-code-block">$1</pre>')
                // Inline code
                .replace(/`([^`]+)`/g, '<code class="terminal-code-inline">$1</code>')
                // Bold
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
              
              return `<div class="terminal-line ai-msg"><span class="ai-label">AI:</span> <div class="ai-text-content">${formatted}</div></div>`;
          } else if (l.type === 'user') {
              return `<div class="terminal-line user-msg">${l.text}</div>`;
          } else if (l.type === 'error') {
              return `<div class="terminal-line error-msg">❌ ${l.text}</div>`;
          } else if (l.type === 'success') {
              return `<div class="terminal-line success-msg">✅ ${l.text}</div>`;
          } else {
              return `<div class="terminal-line ${l.type}">${l.text}</div>`;
          }
      }).join('');

      if (wasAtBottom || forceScroll) term.scrollTop = term.scrollHeight;
    }

    // Main AI Entry Point
    async function checkAndResumeLibre() {
        terminalLines.push({ type: 'info', text: '⚙️ Analyzing LibreTranslate health...' });
        renderTerminal(true);

        try {
            const res = await fetch('/api/metrics');
            const data = await res.json();
            const container = data.container;

            if (container && container.exists) {
                if (container.paused) {
                    terminalLines.push({ type: 'info', text: '⚠️ Container is SUSPENDED. Sending thaws signal...' });
                    renderTerminal(true);
                    await executeTerminalCommand('docker unpause libretranslate', 'direct');
                } else if (container.running) {
                    terminalLines.push({ type: 'success', text: '✅ LibreTranslate is ONLINE and healthy.' });
                } else {
                    terminalLines.push({ type: 'info', text: '❌ Container is STOPPED. Initiating cold start...' });
                    renderTerminal(true);
                    await executeTerminalCommand('docker start libretranslate', 'direct');
                }
            } else {
                terminalLines.push({ type: 'error', text: '❌ LibreTranslate container not found.' });
            }
        } catch (e) {
            terminalLines.push({ type: 'error', text: 'Health check failed: ' + e.message });
        }
        renderTerminal(true);
    }

    async function summonAgent() {
        if (isSummoning || isGeminiActive) return;
        isSummoning = true;

        const btn = document.getElementById('headerSummonBtn');
        if (btn) btn.disabled = true;
        
        // 1. Check if already running first
        const statusRes = await fetch('/api/agent/status');
        const statusData = await statusRes.json();
        
        if (btn) {
            btn.classList.remove('summon-inactive');
            btn.classList.add('summon-starting');
            btn.innerText = 'Handshaking...';
        }

        if (statusData.active) {
            pushTerminalLog('info', '📡 Process detected. Verifying logic loop...');
            updateRawStream({ activity: "Existing process detected. Verifying..." });
        } else {
            pushTerminalLog('info', 'Initiating summon sequence (Cold Start)...');
            updateRawStream({ activity: "Cold Start: Summoning Agent..." });
            try {
                await fetch('/api/agent/summon', { method: 'POST' });
            } catch (e) {
                pushTerminalLog('error', 'Summon failed: ' + e.message);
                updateRawStream({ activity: "ERROR: Summon command failed." });
                isSummoning = false;
                if (btn) btn.disabled = false;
                return; // Stop if summon fails
            }
        }

        // 2. Perform Active Handshake (Ping)
        // Wait small delay for process to spin up if cold start
        setTimeout(async () => {
             // Send PING via the standard agent channel
             // We manually inject this into the shadow inbox via our API
             updateRawStream({ activity: "Sending Handshake Ping..." });
             await fetch('/api/terminal/agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: '__SYSTEM_PING__' })
            });
            
            // The polling loop (executeTerminalCommand logic) isn't running for this specific call,
            // so we start a temporary poller just for the handshake
            let attempts = 0;
            const handshakeInterval = setInterval(async () => {
                attempts++;
                if (attempts > 20) { // Timeout after 20s
                    clearInterval(handshakeInterval);
                    pushTerminalLog('error', 'Handshake Timeout. Agent Unresponsive.');
                    if (btn) {
                        btn.classList.remove('summon-starting');
                        btn.classList.add('summon-inactive');
                        btn.innerText = 'Call Agent';
                        btn.disabled = false;
                    }
                    isSummoning = false;
                    return;
                }

                try {
                    const res = await fetch('/api/terminal/outbox');
                    const data = await res.json();
                    
                    if (data.status === 'replied' && data.reply.includes('__SYSTEM_PONG__')) {
                        clearInterval(handshakeInterval);
                        pushTerminalLog('success', 'Uplink Secure: Handshake Verified.');
                        
                        // Log to raw stream
                        updateRawStream({ activity: "Uplink Secure: Connection established." });
                        
                        // Force status active
                        if (btn) {
                            btn.classList.remove('summon-starting', 'summon-inactive');
                            btn.classList.add('summon-active');
                            btn.innerText = 'Agent Online';
                            btn.disabled = true;
                        }
                        document.querySelector('.terminal-sidebar')?.classList.add('active-ai');
                        isGeminiActive = true;
                        isSummoning = false;
                    }
                } catch(e) {}
            }, 1000);

        }, 2000);
    }

    let thinkingStartTime = null;
    let thinkingInterval = null;

    function updateRawStream(data) {
        const stream = document.getElementById('rawStreamContent');
        if (!stream) return;
        
        // Update header button if handshake detected
        const headerBtn = document.getElementById('headerSummonBtn');
        if (data.status === 'replied' && data.reply.includes('__SYSTEM_PONG__') && headerBtn && !headerBtn.disabled) {
            headerBtn.classList.remove('summon-starting', 'summon-inactive');
            headerBtn.classList.add('summon-active');
            headerBtn.innerText = 'Agent Online';
            headerBtn.disabled = true;
            isGeminiActive = true;
        }

        const time = new Date().toLocaleTimeString();

        // 1. Handle "Thinking" state with timer
        if (data.activity && data.activity.includes("thinking")) {
            if (!thinkingStartTime) {
                thinkingStartTime = Date.now();
                const line = document.createElement('div');
                line.className = 'stream-line thinking-line';
                line.id = 'activeThinkingLine';
                line.innerHTML = `<span style="color: #71717a;">[${time}]</span> <span style="color: #ffd700;">➜</span> VIP Agent is thinking... <span class="thinking-timer" style="color: var(--gold); font-weight: 800;">[0s]</span>`;
                stream.appendChild(line);
                
                thinkingInterval = setInterval(() => {
                    const elapsed = Math.floor((Date.now() - thinkingStartTime) / 1000);
                    const timerEl = document.querySelector('#activeThinkingLine .thinking-timer');
                    if (timerEl) timerEl.innerText = `[${elapsed}s]`;
                }, 1000);
            }
            stream.scrollTop = stream.scrollHeight;
            return;
        }

        // 2. Clear thinking state if a new different activity or reply arrives
        if (thinkingStartTime && (data.status === 'replied' || (data.activity && !data.activity.includes("thinking")))) {
            clearInterval(thinkingInterval);
            const timerEl = document.querySelector('#activeThinkingLine .thinking-timer');
            if (timerEl) timerEl.style.opacity = "0.5"; // Dim the final time
            
            thinkingStartTime = null;
            thinkingInterval = null;
            const activeLine = document.getElementById('activeThinkingLine');
            if (activeLine) activeLine.id = ''; // Unset ID so next thinking starts fresh
        }

        const line = document.createElement('div');
        line.className = 'stream-line';

        if (data.activity) {
            line.innerHTML = `<span style="color: #71717a;">[${time}]</span> <span style="color: #4ade80;">➜</span> ${data.activity}`;
        } else if (data.status === 'activity' && data.activity) {
             line.innerHTML = `<span style="color: #71717a;">[${time}]</span> <span style="color: #4ade80;">➜</span> ${data.activity}`;
        } else if (data.status !== 'waiting') {
            line.innerHTML = `<span style="color: #71717a;">[${time}]</span> <span style="color: #60a5fa;">SYS:</span> ${data.status}`;
        } else {
            return; // Skip "waiting" spam
        }
        
        stream.appendChild(line);
        stream.scrollTop = stream.scrollHeight;
        
        // Limit lines
        if (stream.children.length > 100) stream.removeChild(stream.firstChild);
    }

    async function executeTerminalCommand(cmd, type = 'agent') {
        if (!cmd.trim()) return;
        
        terminalLines.push({ type: 'user', text: `<span class="prompt-arrow">➜</span> ${cmd}` });
        renderTerminal(true);

        const loadingId = Date.now();
        const loadingText = type === 'agent' ? '📡 Transmitting...' : (type === 'elevated' ? '🛡️ Awaiting Admin...' : '⚙️ Executing...');
        terminalLines.push({ type: 'info', text: loadingText, id: loadingId });
        renderTerminal(true);

        try {
            if (type === 'agent') {
                // ... (Agent logic remains the same)
                await fetch('/api/terminal/agent', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ command: cmd })
                });

                const pollInterval = setInterval(async () => {
                    const res = await fetch('/api/terminal/outbox');
                    const data = await res.json();
                    updateRawStream(data);
                    if (data.status === 'replied') {
                        clearInterval(pollInterval);
                        terminalLines = terminalLines.filter(l => l.id !== loadingId);
                        if (data.reply) {
                            const formatted = data.reply.replace(/\n/g, '<br>');
                            terminalLines.push({ type: 'ai-response', text: formatted });
                        }
                        renderTerminal(true);
                    }
                }, 2000);
            } else if (type === 'elevated') {
                // Trigger UAC Prompt
                const res = await fetch('/api/terminal/elevated', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ command: cmd })
                });
                const data = await res.json();
                terminalLines = terminalLines.filter(l => l.id !== loadingId);
                if (data.ok) {
                    terminalLines.push({ type: 'success', text: '🛡️ Admin request sent. Please accept the UAC prompt on your taskbar.' });
                } else {
                    terminalLines.push({ type: 'error', text: 'Elevation failed: ' + data.error });
                }
                renderTerminal(true);
            } else {
                // Direct System Command
                const res = await fetch('/api/terminal/run', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ command: cmd })
                });
                const data = await res.json();
                terminalLines = terminalLines.filter(l => l.id !== loadingId);
                if (data.stdout) terminalLines.push({ type: 'ai-response', text: data.stdout.replace(/\n/g, '<br>') });
                if (data.stderr || data.error) terminalLines.push({ type: 'error', text: data.stderr || data.error });
                renderTerminal(true);
            }
        } catch (err) {
            terminalLines = terminalLines.filter(l => l.id !== loadingId);
            terminalLines.push({ type: 'error', text: `Uplink Failed: ${err.message}` });
            renderTerminal(true);
        }
    }

    function sendFromSidebar(text, type = 'agent') {
        const input = document.getElementById('terminalInput');
        if (!input) return;
        
        if (type === 'direct' || type === 'elevated') {
            executeTerminalCommand(text, type);
            return;
        }

        input.value = text;
        input.focus();
        
        if (isGeminiActive) {
            executeTerminalCommand(text, 'agent');
            input.value = '';
        } else {
            input.classList.add('pulse-highlight');
            setTimeout(() => input.classList.remove('pulse-highlight'), 500);
        }
    }

    function clearTerminal() {
        terminalLines = [];
        localStorage.removeItem('terminalHistory');
        // Removed isGeminiActive = false to keep connection
        renderTerminal();
    }

    // Attach listener to input
    document.addEventListener('DOMContentLoaded', () => {
        const input = document.getElementById('terminalInput');
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const cmd = input.value;
                    input.value = '';
                    executeTerminalCommand(cmd);
                }
            });
        }
    });

    async function updateMetricsUI() {
      const ring = document.getElementById('engineStatusRing');
      const statusText = document.getElementById('engineStatusText');
      const uptimeDisplay = document.getElementById('uptimeDisplay');
      
      const memBar = document.getElementById('memBar');
      const memValue = document.getElementById('memValue');

      const ltPortStatus = document.getElementById('ltPortStatus');
      const idDisplay = document.getElementById('containerIdDisplay');
      const dockerStatus = document.getElementById('dockerStatusDisplay');

      try {
        const res = await fetch('/api/metrics');
        const data = await res.json();

        // 1. Update Health Pulse
        if (data.container?.paused) {
            ring.className = 'status-ring amber';
            statusText.innerText = 'SUSPENDED';
            ltPortStatus.innerText = 'PAUSED';
            ltPortStatus.classList.remove('active');
        } else if (data.container?.running) {
            ring.className = 'status-ring online';
            statusText.innerText = 'ACTIVE';
            ltPortStatus.innerText = 'ACTIVE';
            ltPortStatus.classList.add('active');
        } else if (data.container?.exists) {
            ring.className = 'status-ring amber';
            statusText.innerText = 'STOPPED';
            ltPortStatus.innerText = 'IDLE';
            ltPortStatus.classList.remove('active');
        } else {
            ring.className = 'status-ring offline';
            statusText.innerText = 'OFFLINE';
            ltPortStatus.innerText = 'CLOSED';
            ltPortStatus.classList.remove('active');
        }

        // 2. Update Uptime
        if (data.containerUptimeSeconds) {
            const h = Math.floor(data.containerUptimeSeconds / 3600);
            const m = Math.floor((data.containerUptimeSeconds % 3600) / 60);
            uptimeDisplay.innerText = `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m`;
        } else {
            uptimeDisplay.innerText = '00h 00m';
        }

        // 3. Update Resources
        const mem = data.memory?.usedPercent || 0;
        
        memBar.style.width = `${mem}%`;
        memValue.innerText = `${mem}%`;

        // 4. Update Meta
        idDisplay.innerText = data.container?.id ? data.container.id.slice(0, 12).toUpperCase() : '---';
        
        dockerStatus.innerText = data.dockerOk ? 'ONLINE' : 'DISCONNECTED';
        dockerStatus.style.color = data.dockerOk ? '#4ade80' : '#f87171';

      } catch (e) {
          console.error('Metrics update failed:', e);
          if (statusText) statusText.innerText = 'ERROR';
          if (ring) ring.className = 'status-ring offline';
      }
    }

    const getNestedValue = (obj, path) => {
      if (!obj || !path) return undefined;
      const parts = path.split('.');
      
      // Greedy logic for 'translations' object which uses flat keys with dots
      if (parts[0] === 'translations' && parts.length > 2) {
          const lang = parts[1];
          const key = parts.slice(2).join('.');
          return obj.translations[lang] ? obj.translations[lang][key] : undefined;
      }

      return parts.reduce((acc, part) => {
        if (acc === undefined || acc === null) return undefined;
        const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
        if (arrayMatch) return acc[arrayMatch[1]] ? acc[arrayMatch[1]][parseInt(arrayMatch[2], 10)] : undefined;
        if (Number.isInteger(Number(part)) && !isNaN(Number(part))) return Array.isArray(acc) ? acc[parseInt(part, 10)] : undefined;
        return acc[part];
      }, obj);
    };

    function destroyDetailCarousel() { }

    // --- 11. KILL INSTANCE LOGIC ---
    function showKillPrompt() {
        document.getElementById('killPromptBackdrop').classList.add('active');
        document.getElementById('killPromptModal').classList.add('active');
    }

    function hideKillPrompt() {
        document.getElementById('killPromptBackdrop').classList.remove('active');
        document.getElementById('killPromptModal').classList.remove('active');
    }

    async function killSelection(choice) {
        hideKillPrompt();
        
        const commands = {
            docker: { endpoint: '/api/terminal/run', body: { command: 'taskkill /IM "Docker Desktop.exe" /F' }, label: 'DOCKER' },
            ai: { endpoint: '/api/agent/kill', body: {}, label: 'AI AGENT' },
            server: { endpoint: '/api/server/kill', body: {}, label: 'NODE SERVER' }
        };

        const processKill = async (type) => {
            const cmd = commands[type];
            pushTerminalLog('info', `💀 Terminating ${cmd.label} Instance...`);
            try {
                await fetch(cmd.endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(cmd.body)
                });
                pushTerminalLog('success', `${cmd.label} terminated.`);
            } catch (e) {
                // If it's the server, the fetch will fail because it's shutting down, 
                // which is actually a sign of success.
                if (type === 'server') {
                    pushTerminalLog('success', 'NODE SERVER shutting down. Connection will be lost.');
                } else {
                    pushTerminalLog('error', `Failed to kill ${cmd.label}.`);
                }
            }
        };

        if (choice === 'docker' || choice === 'all') await processKill('docker');
        if (choice === 'ai' || choice === 'all') await processKill('ai');
        if (choice === 'server' || choice === 'all') await processKill('server');
        
        // Refresh status after kill (unless we killed the server)
        if (choice !== 'server' && choice !== 'all') {
            setTimeout(checkAgentStatus, 2000);
        }
    }