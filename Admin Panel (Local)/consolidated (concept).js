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
    const stagedChanges = new Map();

    // Carousel state
    let currentIndex = 0;
    let totalCards = 0;
    let cards = [];

    // Detail Panel state
    let openDetailIndex = null;
    let detailPanel, detailContent, detailTitle, detailBackdrop;

    // --- 1. Initialization ---

    document.addEventListener('DOMContentLoaded', () => {
        initApp();
    });

    async function initApp() {
        const urlParams = new URLSearchParams(window.location.search);
        const isHardRefresh = urlParams.has('hard-refresh');

        // Fetch fresh data from server immediately on load
        await refreshDataFromDisk(isHardRefresh);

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
        setupTabs();
        setupDeviceClass(); // Initialize device responsiveness helper
        
        setInterval(updateMetricsUI, 5000);
        document.addEventListener('keydown', handleGlobalKeyboard);
    }

    async function refreshDataFromDisk(showLogs = false) {
        if (showLogs) {
            terminalLines.push({ type: 'info', text: '[SYSTEM] Initiating deep re-analysis of all.js...' });
            renderTerminal(true);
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
                terminalLines.push({ type: 'success', text: '[SUCCESS] Re-analysis complete. UI synchronized with disk state.' });
                renderTerminal(true);
            }
            console.log('[SYSTEM] Translation data refreshed. EN LAW ENFORCED.');
        } catch (e) {
            console.warn('[SYSTEM] Data refresh failed. Falling back to local data.', e);
            if (showLogs) {
                terminalLines.push({ type: 'error', text: '[CRITICAL] Re-analysis failed. Check server status.' });
                renderTerminal(true);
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

      if (newValueStr === originalValueStr) {
          stagedChanges.delete(key);
          if (parentContainer) parentContainer.classList.remove('field-modified');
      } else {
          stagedChanges.set(key, {
              key,
              originalLang,
              isArray,
              originalValue: originalValueStr,
              currentValue: newValue
          });
          
          if (parentContainer) parentContainer.classList.add('field-modified');
      }

      updateProposeButtonState();
      renderVaultItems();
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
                .replace(/\./g, ' > ')
                .toUpperCase();

            const oldVal = (change.originalValue && String(change.originalValue).trim() !== "") ? change.originalValue : '(empty)';
            const newVal = Array.isArray(change.currentValue) ? change.currentValue.join(' | ') : change.currentValue;
            const newValDisplay = (newVal && String(newVal).trim() !== "") ? newVal : '(empty)';

            return `
                <div class="vault-item">
                    <span class="vault-item-key">${prettyKey}</span>
                    <div class="vault-item-delta">
                        <span class="delta-old">${oldVal}</span>
                        <span class="delta-arrow">➔</span>
                        <span class="delta-new">${newValDisplay}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function discardAllChanges() {
        if (!confirm('Discard all pending changes? This cannot be undone.')) return;
        
        stagedChanges.clear();
        updateProposeButtonState();
        renderVaultItems();
        
        // Refresh views to restore original text
        const controlTab = document.getElementById('controlTab');
        if (controlTab && controlTab.classList.contains('active')) {
            const workspace = document.getElementById('controlWorkspace');
            if (workspace && workspace.classList.contains('active')) {
                const title = document.getElementById('activeSectionTitle').innerText;
                const sectionId = title.replace(' WORKSPACE', '').toLowerCase();
                renderSectionEditor(sectionId);
            }
        }
        
        if (detailPanel?.classList.contains('active')) {
            openDetail(openDetailIndex);
        }

        renderServicesEditor();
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

                return `
                    <div class="editor-group ${stagedChange ? 'field-modified' : ''}" style="background: rgba(255,255,255,0.02); padding: 1.5rem; border-radius: 1rem; border: 1px solid rgba(255,255,255,0.05);">
                        <label for="${elementId}">${key.replace(/\./g, ' > ').toUpperCase()}</label>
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

      container.innerHTML = langServices.map((category, idx) => `
          <div class="service-card" data-index="${idx}" onclick="handleCardActivation(${idx})">
            <div class="service-category">${category.category_title || ''}</div>
            ${(category.services || []).map(s => `<div class="service-item"><div class="service-title">${s.h3 || ''}</div><p class="service-desc">${s.summary || ''}</p></div>`).join('')}
          </div>
      `).join('');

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

    function handleCardActivation(index) {
        if (detailPanel?.classList.contains('active') && openDetailIndex === index) closeDetail();
        else openDetail(index);
    }

    // --- 6. Primary Modal (Category Detail) Logic ---

    function openDetail(index) {
        const lang = 'en'; 
        const category = serviceDetailsData[lang]?.[index];
        if (!category) return;

        openDetailIndex = index;
        const detailTitleEl = document.getElementById('detailViewTitle');
        if (detailTitleEl) detailTitleEl.textContent = `Editing: ${category.category_title || category.title}`;

        let fields = [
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

            propertiesHtml += `
                <div class="form-group ${stagedChange ? 'field-modified' : ''}">
                    <label for="${elementId}">${f.label}</label>
                    ${f.type === 'textarea' 
                        ? `<textarea id="${elementId}" name="${f.key}" data-path="${f.key}" rows="4" onchange="handleServiceChange(event, '${f.key}', '${lang}', false)">${displayValue}</textarea>` 
                        : `<input id="${elementId}" name="${f.key}" data-path="${f.key}" type="text" value="${displayValue}" onchange="handleServiceChange(event, '${f.key}', '${lang}', false)">`}
                </div>`;
        });
        propertiesHtml += '</div>';

        detailContent.innerHTML = propertiesHtml + `<div class="admin-detail-cards-wrapper"><h3>Services</h3>${renderDetailCardsFromData(category.services, index)}</div>`;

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
        if (!Array.isArray(cardsData)) return '<div class="empty-state">No services found.</div>';
        return cardsData.map((card, index) => `
            <article class="detail-card admin-editable-card" data-card-index="${index}" onclick="handleDetailCardClick(event, ${catIndex}, ${index})">
                <div class="detail-card-header">
                    <div class="detail-icon">${card.icon || '✦'}</div>
                    <div class="detail-title-section"><h3>${card.h3 || ''}</h3><div class="detail-subtitle">${card.subtitle || ''}</div></div>
                    ${card.badge ? `<div class="detail-badge">${card.badge}</div>` : ''}
                </div>
                <p>${card.summary || card.description || ''}</p>
                <div class="admin-detail-card-actions">
                    <button class="action-button save" onclick="openServiceEditModal(${catIndex}, ${index})">Edit Details</button>
                    <button class="action-button delete" onclick="deleteService(${catIndex}, ${index})">Delete</button>
                </div>
            </article>`).join('');
    }

    function handleDetailCardClick(event, catIndex, serviceIndex) {
        if (event.target.closest('.action-button')) return;
        if (isEditModeActive) openServiceEditModal(catIndex, serviceIndex);
    }

    // --- 7. Secondary Modal Logic ---

    function openServiceEditModal(catIndex, serviceIndex) {
        const lang = 'en';
        const service = serviceDetailsData[lang][catIndex].services[serviceIndex];
        if (!service) return;

        const modal = document.getElementById('serviceEditModal');
        const backdrop = document.getElementById('serviceEditBackdrop');
        const editContent = document.getElementById('serviceEditContent');
        
        document.getElementById('serviceEditTitle').textContent = `Edit Service: ${service.h3 || 'New Service'}`;
        if (editContent) editContent.innerHTML = '';

        const fields = [
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].icon`, label: 'Icon', value: service.icon },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].h3`, label: 'Title', value: service.h3 },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].subtitle`, label: 'Subtitle', value: service.subtitle },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].summary`, label: 'Summary', value: service.summary, type: 'textarea' },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].badge`, label: 'Badge', value: service.badge },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].description`, label: 'Description', value: service.description, type: 'textarea' },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].features`, label: 'Features', value: (service.features || []).join(', '), type: 'textarea', isArray: true },
            { key: `serviceDetails.${lang}[${catIndex}].services[${serviceIndex}].priceRanges`, label: 'Price Ranges', value: (service.priceRanges || []).join('\n'), type: 'textarea', isArray: true }
        ];

        fields.forEach(f => {
            const stagedChange = stagedChanges.get(f.key);
            const displayValue = stagedChange ? (Array.isArray(stagedChange.currentValue) ? stagedChange.currentValue.join('\n') : stagedChange.currentValue) : f.value;
            const elementId = f.key.replace(/[[\]\.]/g, '_');

            if (editContent) {
                editContent.innerHTML += `
                    <div class="form-group ${stagedChange ? 'field-modified' : ''}">
                        <label for="${elementId}">${f.label}</label>
                        ${f.type === 'textarea' 
                            ? `<textarea id="${elementId}" name="${f.key}" data-path="${f.key}" rows="4" onchange="handleServiceChange(event, '${f.key}', '${lang}', ${f.isArray || false})">${displayValue}</textarea>` 
                            : `<input id="${elementId}" name="${f.key}" data-path="${f.key}" type="text" value="${displayValue}" onchange="handleServiceChange(event, '${f.key}', '${lang}', ${f.isArray || false})">`}
                    </div>`;
            }
        });

        modal.style.display = 'flex';
        backdrop.style.display = 'block';
        setTimeout(() => { modal.classList.add('active'); backdrop.classList.add('active'); }, 10);
    }

    function closeServiceEditModal() {
        const modal = document.getElementById('serviceEditModal');
        const backdrop = document.getElementById('serviceEditBackdrop');
        modal.classList.remove('active');
        backdrop.classList.remove('active');
        setTimeout(() => { modal.style.display = 'none'; backdrop.style.display = 'none'; }, 400);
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

        terminalLines.push({ type: 'info', text: `[QUEUE] Processing ${stagedChanges.size} changes through LibreTranslate...` });
        renderTerminal(true);

        const proposalQueue = [];
        const availableLangs = ['fr', 'es']; // Target languages

        try {
            for (const change of stagedChanges.values()) {
                const { key, originalLang, isArray, currentValue, originalValue } = change;
                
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
                        const res = await fetch('/api/translate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ text: textToTranslate, source: 'en', target: target })
                        });
                        const data = await res.json();
                        suggestions[target] = data.translatedText || "";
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
        const t = { icon: "✨", h3: "New Service", subtitle: "", summary: "", badge: "", description: "", features: [], priceRanges: [] };
        Object.keys(serviceDetailsData).forEach(l => {
            if (!serviceDetailsData[l][catIndex].services) serviceDetailsData[l][catIndex].services = [];
            serviceDetailsData[l][catIndex].services.push(JSON.parse(JSON.stringify(t)));
        });
        openDetail(catIndex);
    }

    function deleteCategory(catIndex) {
        if (confirm('Delete category?')) {
            Object.keys(serviceDetailsData).forEach(l => serviceDetailsData[l].splice(catIndex, 1));
            closeDetail(); renderServicesEditor();
        }
    }

    function deleteService(catIndex, serviceIndex) {
        if (confirm('Delete service?')) {
            Object.keys(serviceDetailsData).forEach(l => serviceDetailsData[l][catIndex].services.splice(serviceIndex, 1));
            closeServiceEditModal(); openDetail(catIndex);
        }
    }

    function updateProposeButtonState() {
        const btn = document.getElementById('proposeAllChangesBtn');
        const counter = document.getElementById('changeCounter');
        
        const count = stagedChanges.size;
        if (counter) counter.innerText = count;
        
        if (btn) btn.disabled = !(isEditModeActive && count > 0);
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

    // --- 10. Utilities (Terminal, Metrics, etc.) ---

    function renderTerminal(forceScroll = false) {
      const term = document.getElementById('terminalContent');
      if (!term) return;
      const wasAtBottom = term.scrollHeight - term.scrollTop <= term.clientHeight + 50;
      term.innerHTML = terminalLines.map(l => `<div class="terminal-line ${l.type}">${l.text}</div>`).join('');
      if (wasAtBottom || forceScroll) term.scrollTop = term.scrollHeight;
    }

    // Command Parser logic
    async function processCommand(cmdText) {
        const cmd = cmdText.trim().toLowerCase();
        if (!cmd) return;

        terminalLines.push({ type: 'command', text: cmd });
        renderTerminal(true);

        switch (cmd) {
            case 'help':
                terminalLines.push({ type: 'info', text: 'Available commands:' });
                terminalLines.push({ type: 'info', text: '  docker-start  - Launch Docker Desktop app' });
                terminalLines.push({ type: 'info', text: '  libre-start   - Start LibreTranslate container' });
                terminalLines.push({ type: 'info', text: '  status        - Check infrastructure health' });
                terminalLines.push({ type: 'info', text: '  sync-verify   - Check missing translation keys' });
                terminalLines.push({ type: 'info', text: '  backup        - Create a timestamped backup of all.js' });
                terminalLines.push({ type: 'info', text: '  clear         - Wipe terminal screen' });
                break;

            case 'clear':
                terminalLines = [];
                break;

            case 'docker-start':
                terminalLines.push({ type: 'info', text: 'Initializing Docker Desktop launch sequence...' });
                try {
                    const res = await fetch('/api/docker/start-app', { method: 'POST' });
                    const data = await res.json();
                    terminalLines.push({ type: data.ok ? 'success' : 'error', text: data.message });
                } catch (e) { terminalLines.push({ type: 'error', text: 'Server communication failed.' }); }
                break;

            case 'libre-start':
                terminalLines.push({ type: 'info', text: 'Starting LibreTranslate container...' });
                try {
                    const res = await fetch('/api/container/start', { method: 'POST', body: JSON.stringify({ name: 'libretranslate' }), headers: {'Content-Type': 'application/json'} });
                    const data = await res.json();
                    terminalLines.push({ type: 'success', text: 'Container start command sent.' });
                } catch (e) { terminalLines.push({ type: 'error', text: 'Server communication failed.' }); }
                break;

            case 'status':
                terminalLines.push({ type: 'info', text: 'Fetching infrastructure metrics...' });
                try {
                    const res = await fetch('/api/metrics');
                    const data = await res.json();
                    terminalLines.push({ type: 'success', text: `Docker: ${data.dockerOk ? 'ONLINE' : 'OFFLINE'}` });
                    terminalLines.push({ type: 'success', text: `LibreTranslate: ${data.container?.running ? 'RUNNING' : 'STOPPED'}` });
                    terminalLines.push({ type: 'success', text: `Memory: ${data.memory?.usedPercent}% usage` });
                } catch (e) { terminalLines.push({ type: 'error', text: 'Metrics service unreachable.' }); }
                break;

            case 'sync-verify':
                terminalLines.push({ type: 'info', text: 'Scanning all.js for missing keys...' });
                try {
                    const res = await fetch('/api/translations/sync-verify');
                    const data = await res.json();
                    if (data.ok) {
                        const m = data.report.missing;
                        if (Object.keys(m).length === 0) {
                            terminalLines.push({ type: 'success', text: `[OK] All ${data.report.total} keys are perfectly synced across EN, FR, and ES.` });
                        } else {
                            if (m.fr) terminalLines.push({ type: 'error', text: `[MISSING] FR is missing ${m.fr.length} keys: ${m.fr.slice(0,3).join(', ')}...` });
                            if (m.es) terminalLines.push({ type: 'error', text: `[MISSING] ES is missing ${m.es.length} keys: ${m.es.slice(0,3).join(', ')}...` });
                        }
                    }
                } catch (e) { terminalLines.push({ type: 'error', text: 'Scan failed.' }); }
                break;

            case 'backup':
                terminalLines.push({ type: 'info', text: 'Creating atomic backup of all.js...' });
                try {
                    const res = await fetch('/api/translations/backup', { method: 'POST' });
                    const data = await res.json();
                    terminalLines.push({ type: 'success', text: `[SAVED] Created: ${data.filename}` });
                } catch (e) { terminalLines.push({ type: 'error', text: 'Backup failed.' }); }
                break;

            default:
                terminalLines.push({ type: 'error', text: `Unknown command: '${cmd}'. Type 'help' for options.` });
        }
        renderTerminal(true);
    }

    // Attach listener to input
    document.addEventListener('DOMContentLoaded', () => {
        const input = document.getElementById('terminalInput');
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const cmd = input.value;
                    input.value = '';
                    processCommand(cmd);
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
        if (data.container?.running) {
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