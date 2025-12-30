document.addEventListener('DOMContentLoaded', () => {
    console.log('admin.js: DOMContentLoaded fired.');

    // --- Constants & State ---
    const API_ENDPOINT = '/api/update-translations';
    let originalTranslationsData = null;
    let currentEditLang = 'en';

    // --- Main UI Carousel/List State ---
    let currentIndex = 0;
    let cards = [];
    let totalCards = 0;

    // --- DOM Elements ---
    const editorContainer = document.getElementById('editor-container');
    const cardsContainer = document.querySelector('.cards-container'); // This might need to be adjusted later if a new main content container is introduced
    const saveAllButton = document.getElementById('save-all-button');
    const saveStatus = document.getElementById('save-status');
    const addCategoryButton = document.getElementById('add-category-button');

    // --- LibreTranslate System Control Elements (now in sidebar) ---
    const startLibreTranslateButton = document.getElementById('start-libreTranslate-button');
    const stopLibreTranslateButton = document.getElementById('stop-libreTranslate-button');
    const restartLibreTranslateButton = document.getElementById('restart-libreTranslate-button');
    const getLibreTranslateStatusButton = document.getElementById('get-libreTranslate-status-button');
    const libretranslateStatusDisplay = document.getElementById('libreTranslate-status-display');
    // The dot and text itself are not part of this specific structure in this older version, so their selection is not needed here.

    // Function to update the LibreTranslate status display
    async function updateLibreTranslateStatusDisplay() {
        if (!libretranslateStatusDisplay) return; // Only check libretranslateStatusDisplay
        libretranslateStatusDisplay.textContent = 'Fetching status...';
        libretranslateStatusDisplay.style.color = ''; // Reset color
        try {
            const response = await fetch('/api/system/libretranslate/status');
            const result = await response.json();
            if (response.ok) {
                libretranslateStatusDisplay.textContent = `LibreTranslate Status: ${result.status.toUpperCase()} (${result.health ? result.health.toUpperCase() : 'N/A'}) - ${result.message}`;
                libretranslateStatusDisplay.style.color = (result.status === 'running' && result.health === 'ok') ? '#48bb78' : '#e53e3e';
            } else {
                libretranslateStatusDisplay.textContent = `Error fetching status: ${result.message || 'Unknown error.'}`;
                libretranslateStatusDisplay.style.color = '#e53e3e';
            }
        } catch (error) {
            console.error('Error fetching LibreTranslate status:', error);
            libretranslateStatusDisplay.textContent = `Network error: ${error.message}`;
            libretranslateStatusDisplay.style.color = '#e53e3e';
        }
    }

    // --- State for Detail View Modal Change Tracking ---
    let categoryPropertiesChanged = false;
    let categoryServicesChanged = false;
    let initialPropertyValues = {};

    // --- Detail View Modal Elements ---
    const detailViewBackdrop = document.getElementById('detail-view-backdrop');
    const detailViewModal = document.getElementById('detail-view-modal');
    const detailViewTitle = document.getElementById('detail-view-title');
    const detailViewContent = document.getElementById('detail-view-content');
    const detailViewCloseButton = document.getElementById('detail-view-close-button');

    // Function to update button states in the detail modal
    function updateDetailModalButtonStates() {
        const applyPropertiesBtn = detailViewModal.querySelector('.apply-properties-button');
        const deleteCategoryBtn = detailViewModal.querySelector('.delete-category-button');

        if (applyPropertiesBtn) {
            applyPropertiesBtn.disabled = !categoryPropertiesChanged;
        }
        if (deleteCategoryBtn) {
            deleteCategoryBtn.disabled = false; // Always enabled
        }
    }

    // --- Service Edit Modal Elements ---
    const serviceEditBackdrop = document.getElementById('service-edit-backdrop');
    const serviceEditModal = document.getElementById('service-edit-modal');
    const serviceEditTitle = document.getElementById('service-edit-title');
    const serviceEditContent = document.getElementById('service-edit-content');
    const serviceSaveButton = document.getElementById('service-save-button');
    const serviceDeleteButton = document.getElementById('service-delete-button');
    const serviceEditCloseButton = document.getElementById('service-edit-close-button');
    
    // --- Initialize inert state for elements that should be hidden ---
    // The loginContainer and related elements are now in login.html and handled by login.js
    // This script should only run when the dashboard is meant to be visible.
    if (editorContainer) { 
        editorContainer.classList.remove('hidden'); 
        editorContainer.inert = false; 
        editorContainer.style.display = 'flex'; // Use flex for editor-container now
        initializeApp(); // Initialize the main app view
    } 
    if (detailViewModal) { 
        detailViewModal.classList.add('hidden'); 
        detailViewModal.inert = true; 
        detailViewModal.style.visibility = 'hidden';
        detailViewModal.style.height = '0px';
        detailViewModal.style.overflow = 'hidden';
    }
    if (detailViewBackdrop) { 
        detailViewBackdrop.classList.add('hidden'); 
        detailViewBackdrop.inert = true; 
        detailViewBackdrop.style.visibility = 'hidden';
        detailViewBackdrop.style.height = '0px';
        detailViewBackdrop.style.overflow = 'hidden';
    }
    if (serviceEditModal) { 
        serviceEditModal.classList.add('hidden'); 
        serviceEditModal.inert = true; 
        serviceEditModal.style.visibility = 'hidden';
        serviceEditModal.style.height = '0px';
        serviceEditModal.style.overflow = 'hidden';
    }
    if (serviceEditBackdrop) { 
        serviceEditBackdrop.classList.add('hidden'); 
        serviceEditBackdrop.inert = true; 
        serviceEditBackdrop.style.visibility = 'hidden';
        serviceEditBackdrop.style.height = '0px';
        serviceEditBackdrop.style.overflow = 'hidden';
    }

    // --- Critical Elements Check ---
    const criticalElements = {
        'editorContainer': editorContainer,
        'detailViewBackdrop': detailViewBackdrop, 'detailViewModal': detailViewModal, 'detailViewCloseButton': detailViewCloseButton,
        'serviceEditBackdrop': serviceEditBackdrop, 'serviceEditModal': serviceEditModal, 'serviceEditCloseButton': serviceEditCloseButton,
        'saveStatus': saveStatus, 'sidebar': document.getElementById('sidebar'), // Check for the new sidebar
        'startLibreTranslateButton': startLibreTranslateButton,
        'stopLibreTranslateButton': stopLibreTranslateButton, 'restartLibreTranslateButton': restartLibreTranslateButton,
        'getLibreTranslateStatusButton': getLibreTranslateStatusButton, 'libretranslateStatusDisplay': libretranslateStatusDisplay
    };
    for (const key in criticalElements) {
        if (!criticalElements[key]) {
            console.error(`admin.js: ERROR: Critical DOM element '${key}' not found!`);
        } else {
             console.log(`admin.js: Element '${key}' found.`);
        }
    }
    
    // --- Initialization ---
    async function initializeApp() {
        cardsContainer.innerHTML = '<p>Loading content from local server...</p>';
        await updateLibreTranslateStatusDisplay(); // Call status update on app init
        try {
            // Fetch initial data from the local server's API
            const response = await fetch('/api/translations');
            if (!response.ok) {
                const errorResult = await response.json();
                throw new Error(errorResult.message || 'Failed to fetch translations.');
            }
            originalTranslationsData = await response.json();

            if (!originalTranslationsData) {
                throw new Error('Translations object from server is empty or invalid.');
            }
            
            // Once data is loaded, set up the UI
            setupDeviceClass();
            renderAdminUI(); // Initial render of UI components after data load
        } catch (error) {
            console.error('Error loading or parsing translations in initializeApp:', error);
            cardsContainer.innerHTML = `<p class="error-message">Could not load content. Error: ${error.message}</p>`;
        }
    }


    // --- Main Admin UI Rendering (Category Cards) ---
    function renderAdminUI() {
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
             console.error('renderAdminUI: originalTranslationsData or serviceDetails is missing/null.');
             cardsContainer.innerHTML = `<p class="error-message">Error rendering UI: Translations data not loaded correctly.</p>`;
             return;
        }
        const lang = currentEditLang;
        const serviceCategories = originalTranslationsData.serviceDetails[lang] || [];
        cardsContainer.innerHTML = '';

        if (serviceCategories.length === 0) {
            cardsContainer.innerHTML = `<p style="text-align: center; margin-top: 2rem;">No service categories found. Add one!</p>`;
        }

        serviceCategories.forEach((category, catIndex) => {
            const cardEl = document.createElement('div');
            cardEl.className = 'service-card';
            cardEl.dataset.lang = lang;
            cardEl.dataset.catIndex = catIndex;

            let itemsHtml = (category.services || []).map(service => `
                <div class="service-item">
                    <div class="service-title">${service.h3 || ''}</div>
                    <p>${service.summary || ''}</p>
                </div>
            `).join('');

            cardEl.innerHTML = `
                <div class="service-category">${category.category_title || ''}</div>
                ${itemsHtml}
            `;
            cardEl.addEventListener('click', () => openDetailViewModal(lang, catIndex));
            cardsContainer.appendChild(cardEl);
        });

        initCarousel();
    }

    function initCarousel() {
        const oldCards = Array.from(cardsContainer.querySelectorAll('.service-card'));
        oldCards.forEach(oldCard => {
            const newCard = oldCard.cloneNode(true);
            oldCard.parentNode.replaceChild(newCard, oldCard);
            const lang = newCard.dataset.lang;
            const catIndex = parseInt(newCard.dataset.catIndex);
            newCard.addEventListener('click', () => openDetailViewModal(lang, catIndex));
        });

        cards = document.querySelectorAll('.service-card');
        totalCards = cards.length;
        currentIndex = 0;
        if (!document.body.classList.contains('is-mobile')) {
            updateCards();
        }
    }

    function updateCards() {
        if (!document.body.classList.contains('is-mobile')) {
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
    }

    function nextCard() { 
        if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { 
            currentIndex = (currentIndex + 1) % totalCards; 
            updateCards(); 
        } 
    } 
    
    function prevCard() { 
        if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { 
            currentIndex = (currentIndex - 1 + totalCards) % totalCards; 
            updateCards(); 
        } 
    } 
    
    document.addEventListener('keydown', (e) => {
        if (detailViewModal.classList.contains('active') || serviceEditModal.classList.contains('active')) return;
        if (document.body.classList.contains('is-mobile')) return;
        if (e.key === 'ArrowLeft') prevCard();
        if (e.key === 'ArrowRight') nextCard();
    });

    // --- Detail View Modal Logic ---
    function openDetailViewModal(lang, catIndex) {
        // Reset change tracking state for a new modal opening
        categoryPropertiesChanged = false;
        categoryServicesChanged = false;
        initialPropertyValues = {};
        
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails || 
            !originalTranslationsData.serviceDetails[lang] || isNaN(catIndex) || catIndex < 0 || 
            !originalTranslationsData.serviceDetails[lang][catIndex]) {
            console.error('openDetailViewModal: Invalid state.');
            return;
        }

        const category = originalTranslationsData.serviceDetails[lang][catIndex];
        detailViewTitle.textContent = `Editing: ${category.category_title} (${lang.toUpperCase()})`;
        detailViewContent.innerHTML = '';

        const categoryEditSection = document.createElement('div');
        categoryEditSection.className = 'category-edit-section';
        categoryEditSection.innerHTML = '<h3>Category Properties</h3>';

        // Store initial values and create form groups
        const cardTitlePath = `serviceDetails.${lang}.${catIndex}.category_title`;
        const detailTitlePath = `serviceDetails.${lang}.${catIndex}.title`;
        const detailSubtitlePath = `serviceDetails.${lang}.${catIndex}.subtitle`;
        const detailDescPath = `serviceDetails.${lang}.${catIndex}.description`;

        initialPropertyValues[cardTitlePath] = category.category_title || '';
        initialPropertyValues[detailTitlePath] = category.title || '';
        initialPropertyValues[detailSubtitlePath] = category.subtitle || '';
        initialPropertyValues[detailDescPath] = category.description || '';

        const cardTitleFormGroup = createFormGroup(cardTitlePath, 'Card Title', category.category_title);
        categoryEditSection.appendChild(cardTitleFormGroup);
        const detailPanelTitleFormGroup = createFormGroup(detailTitlePath, 'Detail Panel Title', category.title);
        categoryEditSection.appendChild(detailPanelTitleFormGroup);
        const detailPanelSubtitleFormGroup = createFormGroup(detailSubtitlePath, 'Detail Panel Subtitle', category.subtitle, 'textarea');
        categoryEditSection.appendChild(detailPanelSubtitleFormGroup);
        const detailPanelDescriptionFormGroup = createFormGroup(detailDescPath, 'Detail Panel Description', category.description, 'textarea');
        categoryEditSection.appendChild(detailPanelDescriptionFormGroup);

        // Attach event listeners to track changes in category properties
        [cardTitleFormGroup, detailPanelTitleFormGroup, detailPanelSubtitleFormGroup, detailPanelDescriptionFormGroup].forEach(formGroup => {
            const inputElement = formGroup.querySelector('input, textarea');
            if (inputElement) {
                inputElement.addEventListener('input', () => {
                    const path = inputElement.dataset.path;
                    const currentValue = inputElement.value;
                    categoryPropertiesChanged = (currentValue !== initialPropertyValues[path]);
                    updateDetailModalButtonStates();
                });
            }
        });

        detailViewContent.appendChild(categoryEditSection);

        const serviceCardsWrapper = document.createElement('div');
        serviceCardsWrapper.className = 'admin-detail-cards-wrapper';
        serviceCardsWrapper.innerHTML = '<h3>Services in this Category</h3>';
        
        (category.services || []).forEach((service, serviceIndex) => {
            const art = document.createElement('article');
            art.className = 'detail-card admin-editable-card';
            art.innerHTML = `
                <div class="detail-card-header">
                    <div class="detail-icon">${service.icon || '🛠️'}</div>
                    <div class="detail-title-section">
                        <h3>${service.h3 || ''}</h3>
                        <div class="detail-subtitle">${service.subtitle || ''}</div>
                    </div>
                    ${service.badge ? `<div class="detail-badge">${service.badge}</div>` : ''}
                </div>
                <p>${service.summary || ''}</p>
                <div class="admin-detail-card-actions">
                    <button class="action-button admin-edit-button mobile-service-action-icon edit-service-action-icon"></button>
                    <button class="action-button admin-delete-button mobile-service-action-icon delete-service-action-icon"></button>
                </div>
            `;
            art.querySelector('.admin-edit-button').addEventListener('click', (e) => {
                e.stopPropagation();
                openServiceEditModal(lang, catIndex, serviceIndex);
            });
            art.querySelector('.admin-delete-button').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this service?')) {
                    deleteService(lang, catIndex, serviceIndex);
                }
            });
            serviceCardsWrapper.appendChild(art);
        });
        
        detailViewContent.appendChild(serviceCardsWrapper);

        // Modal footer with buttons
        const detailViewFooter = detailViewModal.querySelector('.modal-footer');
        if (detailViewFooter) {
            detailViewFooter.innerHTML = '';

            // Add New Service button
            const addServiceButton = document.createElement('button');
            addServiceButton.className = 'action-button gold mobile-float-icon add-service-icon';
            addServiceButton.textContent = 'Add Service';
            addServiceButton.addEventListener('click', () => addService(lang, catIndex));
            detailViewFooter.appendChild(addServiceButton);

            // "Propose Translations" button (now combines previous "Test" button functionality)
            const applyPropertiesButton = document.createElement('button');
            applyPropertiesButton.className = 'action-button apply-properties-button gold mobile-float-icon apply-properties-icon';
            applyPropertiesButton.textContent = 'Propose Translations';
            applyPropertiesButton.disabled = true;
            applyPropertiesButton.addEventListener('click', async () => {
                const lang = detailViewModal.dataset.lang;
                if (lang !== 'en') {
                    alert("Global edits must be made from English (EN). Please switch to the EN version to propose translations for all languages.");
                    return;
                }

                // Find all changed inputs
                const changedInputs = Array.from(detailViewContent.querySelectorAll('.category-edit-section [data-path]'))
                    .filter(input => input.value !== initialPropertyValues[input.dataset.path]);
                
                if (changedInputs.length === 0) {
                    console.log("No changes to propose.");
                    return;
                }

                if (changedInputs.length > 1) {
                    alert("Please propose changes for only one English field at a time.");
                    return;
                }

                const inputToProcess = changedInputs[0];
                const path = inputToProcess.dataset.path;
                const newText = inputToProcess.value;

                // Make the key generic by removing the language part
                const genericKey = path.replace(`.${lang}.`, '.');

                console.log(`[PROPOSAL] Requesting translation for key: ${genericKey}`);
                
                try {
                    const response = await fetch('/api/get_translation', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        let errorDetail;
                        try {
                            const errorResult = JSON.parse(errorText);
                            errorDetail = errorResult.message || JSON.stringify(errorResult);
                            console.error('Server returned an error:', errorResult);
                        } catch (e) {
                            errorDetail = errorText;
                            console.error('Server returned a non-JSON response. Full response body logged below:');
                            console.log(errorDetail);
                        }
                        throw new Error(`Failed to get translation proposals. Status: ${response.status}. See console for details.`);
                    }

                    const responseText = await response.text();
                    console.log("Received response text from server:", responseText);
                    try {
                        const result = JSON.parse(responseText);
                        sessionStorage.setItem("translationProposal", JSON.stringify(result));
                        window.location.href = "/admin-proposals.html";
                    } catch (e) {
                        console.error("Failed to parse successful response from server as JSON.", e);
                        console.error("Raw response that failed to parse:", responseText);
                        alert("Received an invalid response from the server. See console for details.");
                    }

                } catch (error) {
                    console.error("Error getting translation proposals:", error);
                    alert(`Error: ${error.message}`);
                }
            });
            detailViewFooter.appendChild(applyPropertiesButton);
        }

        detailViewModal.dataset.lang = lang;
        detailViewModal.dataset.catIndex = catIndex;
        
        updateDetailModalButtonStates();

        detailViewModal.classList.remove('hidden');
        detailViewModal.inert = false;
        detailViewModal.style.visibility = '';
        detailViewModal.style.height = '';
        detailViewModal.style.overflow = '';
        
        detailViewBackdrop.classList.remove('hidden');
        detailViewBackdrop.inert = false;
        detailViewBackdrop.style.visibility = '';
        detailViewBackdrop.style.height = '';
        detailViewBackdrop.style.overflow = '';
        setTimeout(() => detailViewModal.classList.add('active'), 10);
    }

    function closeDetailViewModal() {
        if (!detailViewModal.classList.contains('active')) return;
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
            detailViewModal.classList.remove('active');
            setTimeout(() => {
                detailViewModal.classList.add('hidden');
                detailViewBackdrop.classList.add('hidden');
                detailViewModal.inert = true;
                detailViewBackdrop.inert = true;
            }, 300);
            return;
        }

        detailViewModal.classList.remove('active');
        setTimeout(() => {
            detailViewModal.classList.add('hidden');
            detailViewBackdrop.classList.add('hidden');
            detailViewModal.inert = true;
            detailViewBackdrop.inert = true;
            detailViewModal.style.visibility = 'hidden';
            detailViewModal.style.height = '0px';
            detailViewModal.style.overflow = 'hidden';
            detailViewBackdrop.style.visibility = 'hidden';
            detailViewBackdrop.style.height = '0px';
            detailViewBackdrop.style.overflow = 'hidden';
        }, 300);
        renderAdminUI();
    }
    
    if (detailViewCloseButton) {
        detailViewCloseButton.addEventListener('click', closeDetailViewModal);
    }
    if (detailViewBackdrop) {
        detailViewBackdrop.addEventListener('click', closeDetailViewModal);
    }

    // --- Service Edit Modal Logic ---
    function openServiceEditModal(lang, catIndex, serviceIndex) {
        if (!originalTranslationsData?.serviceDetails?.[lang]?.[catIndex]?.services?.[serviceIndex]) {
            console.error('openServiceEditModal: Invalid state.');
            return;
        }

        const service = originalTranslationsData.serviceDetails[lang][catIndex].services[serviceIndex];
        serviceEditTitle.textContent = `Edit Service: ${service.h3}`;
        serviceEditContent.innerHTML = '';

        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.icon`, 'Icon (e.g., 🎬)', service.icon));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.h3`, 'Service Title', service.h3));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.subtitle`, 'Subtitle', service.subtitle));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.summary`, 'Card Summary', service.summary, 'textarea'));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.badge`, 'Badge (e.g., Popular)', service.badge));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.description`, 'Detail Description', service.description, 'textarea'));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.features`, 'Features (comma-separated)', (service.features || []).join(', '), 'textarea'));
        serviceEditContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.priceRanges`, 'Price Ranges (one per line)', (service.priceRanges || []).join('\n'), 'textarea'));
        
        serviceEditModal.dataset.lang = lang;
        serviceEditModal.dataset.catIndex = catIndex;
        serviceEditModal.dataset.serviceIndex = serviceIndex;

        serviceEditModal.classList.remove('hidden');
        serviceEditModal.inert = false;
        serviceEditModal.style.visibility = '';
        serviceEditModal.style.height = '';
        serviceEditModal.style.overflow = '';

        serviceEditBackdrop.classList.remove('hidden');
        serviceEditBackdrop.inert = false;
        serviceEditBackdrop.style.visibility = '';
        serviceEditBackdrop.style.height = '';
        serviceEditBackdrop.style.overflow = '';
        setTimeout(() => serviceEditModal.classList.add('active'), 10);
    }

    function closeServiceEditModal() {
        if (!serviceEditModal.classList.contains('active')) return;
        
        const lang = serviceEditModal.dataset.lang;
        const catIndex = parseInt(serviceEditModal.dataset.catIndex);

        serviceEditModal.classList.remove('active');
        setTimeout(() => {
            serviceEditModal.classList.add('hidden');
            serviceEditBackdrop.classList.add('hidden');
            serviceEditModal.inert = true;
            serviceEditBackdrop.inert = true;
            serviceEditModal.style.visibility = 'hidden';
            serviceEditModal.style.height = '0px';
            serviceEditModal.style.overflow = 'hidden';
            serviceEditBackdrop.style.visibility = 'hidden';
            serviceEditBackdrop.style.height = '0px';
            serviceEditBackdrop.style.overflow = 'hidden';
        }, 300);
        openDetailViewModal(lang, catIndex);
    }

    if (serviceEditCloseButton) {
        serviceEditCloseButton.addEventListener('click', closeServiceEditModal);
    }
    if (serviceEditBackdrop) {
        serviceEditBackdrop.addEventListener('click', closeServiceEditModal);
    }
    
    serviceDeleteButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this service?')) {
            const { lang, catIndex, serviceIndex } = serviceEditModal.dataset;
            deleteService(lang, parseInt(catIndex), parseInt(serviceIndex));
            closeServiceEditModal();
        }
    });

    serviceSaveButton.addEventListener('click', () => {
        const { lang, catIndex, serviceIndex } = serviceEditModal.dataset;
        serviceEditContent.querySelectorAll('[data-path]').forEach(input => {
            let value = input.value;
            const path = input.dataset.path;
            
            if (path.endsWith('.features') || path.endsWith('.priceRanges')) {
                const separator = path.endsWith('.features') ? ',' : '\n';
                value = value.split(separator).map(s => s.trim()).filter(Boolean);
            }
            if (input.type === 'checkbox') value = input.checked;

            setProperty(originalTranslationsData, path, value);
        });
        categoryServicesChanged = true;
        updateDetailModalButtonStates();
        closeServiceEditModal();
    });

    // --- Global Actions ---
    addCategoryButton.addEventListener('click', () => {
        const newCategoryTemplate = {
            icon: "✨",
            h3: "New Service",
            subtitle: "Brief description",
            summary: "Short summary for card",
            badge: "",
            description: "Detailed description of the new service.",
            features: [],
            priceRanges: []
        };
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            if (!originalTranslationsData.serviceDetails[l][catIndex].services) {
                originalTranslationsData.serviceDetails[l][catIndex].services = [];
            }
            originalTranslationsData.serviceDetails[l][catIndex].services.push(JSON.parse(JSON.stringify(newCategoryTemplate)));
        });
        renderAdminUI();
        const newCatIndex = originalTranslationsData.serviceDetails['en'].length - 1;
        openDetailViewModal('en', newCatIndex);
    });

    if (startLibreTranslateButton) {
        startLibreTranslateButton.addEventListener('click', async () => {
            const originalButtonText = startLibreTranslateButton.textContent;
            startLibreTranslateButton.textContent = 'Starting...';
            startLibreTranslateButton.disabled = true;
            libretranslateStatusDisplay.textContent = ''; // Clear previous status

            try {
                const response = await fetch('/api/system/libretranslate/start', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    libretranslateStatusDisplay.textContent = 'LibreTranslate container is starting...';
                    libretranslateStatusDisplay.style.color = '#48bb78';
                } else {
                    libretranslateStatusDisplay.textContent = `Error starting LibreTranslate: ${result.message || 'Unknown error.'}`;
                    libretranslateStatusDisplay.style.color = '#e53e3e';
                }
            } catch (error) {
                console.error('Error starting LibreTranslate:', error);
                libretranslateStatusDisplay.textContent = `Network error or server unavailable: ${error.message}`;
                libretranslateStatusDisplay.style.color = '#e53e3e';
            } finally {
                startLibreTranslateButton.textContent = originalButtonText;
                startLibreTranslateButton.disabled = false;
                await updateLibreTranslateStatusDisplay(); // Refresh status after action
            }
        });
    }

    if (stopLibreTranslateButton) {
        stopLibreTranslateButton.addEventListener('click', async () => {
            const originalButtonText = stopLibreTranslateButton.textContent;
            stopLibreTranslateButton.textContent = 'Stopping...';
            stopLibreTranslateButton.disabled = true;
            libretranslateStatusDisplay.textContent = ''; // Clear previous status

            try {
                const response = await fetch('/api/system/libretranslate/stop', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    libretranslateStatusDisplay.textContent = 'LibreTranslate container is stopping...';
                    libretranslateStatusDisplay.style.color = '#48bb78';
                } else {
                    libretranslateStatusDisplay.textContent = `Error stopping LibreTranslate: ${result.message || 'Unknown error.'}`;
                    libretranslateStatusDisplay.style.color = '#e53e3e';
                }
            } catch (error) {
                console.error('Error stopping LibreTranslate:', error);
                libretranslateStatusDisplay.textContent = `Network error or server unavailable: ${error.message}`;
                libretranslateStatusDisplay.style.color = '#e53e3e';
            } finally {
                stopLibreTranslateButton.textContent = originalButtonText;
                stopLibreTranslateButton.disabled = false;
                await updateLibreTranslateStatusDisplay(); // Refresh status after action
            }
        });
    }

    if (restartLibreTranslateButton) {
        restartLibreTranslateButton.addEventListener('click', async () => {
            const originalButtonText = restartLibreTranslateButton.textContent;
            restartLibreTranslateButton.textContent = 'Restarting...';
            restartLibreTranslateButton.disabled = true;
            libretranslateStatusDisplay.textContent = ''; // Clear previous status

            try {
                const response = await fetch('/api/system/libretranslate/restart', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    libretranslateStatusDisplay.textContent = 'LibreTranslate container is restarting...';
                    libretranslateStatusDisplay.style.color = '#48bb78';
                } else {
                    libretranslateStatusDisplay.textContent = `Error restarting LibreTranslate: ${result.message || 'Unknown error.'}`;
                    libretranslateStatusDisplay.style.color = '#e53e3e';
                }
            } catch (error) {
                console.error('Error restarting LibreTranslate:', error);
                libretranslateStatusDisplay.textContent = `Network error or server unavailable: ${error.message}`;
                libretranslateStatusDisplay.style.color = '#e53e3e';
            } finally {
                restartLibreTranslateButton.textContent = originalButtonText;
                restartLibreTranslateButton.disabled = false;
                await updateLibreTranslateStatusDisplay(); // Refresh status after action
            }
        });
    }

    if (getLibreTranslateStatusButton) {
        getLibreTranslateStatusButton.addEventListener('click', async () => {
            getLibreTranslateStatusButton.textContent = 'Refreshing...';
            getLibreTranslateStatusButton.disabled = true;
            await updateLibreTranslateStatusDisplay(); // Just refresh the display
            getLibreTranslateStatusButton.textContent = 'Get LibreTranslate Status'; // Revert text
            getLibreTranslateStatusButton.disabled = false;
        });
    }

    // Call status display on page load to show initial status
    updateLibreTranslateStatusDisplay();

    function addService(lang, catIndex) {
        const newServiceTemplate = {
            icon: "✨",
            h3: "New Service",
            subtitle: "Brief description",
            summary: "Short summary for card",
            badge: "",
            description: "Detailed description of the new service.",
            features: [],
            priceRanges: []
        };
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            if (!originalTranslationsData.serviceDetails[l][catIndex].services) {
                originalTranslationsData.serviceDetails[l][catIndex].services = [];
            }
            originalTranslationsData.serviceDetails[l][catIndex].services.push(JSON.parse(JSON.stringify(newServiceTemplate)));
        });
        categoryServicesChanged = true;
        updateDetailModalButtonStates();
        openDetailViewModal(lang, catIndex);
    }

    function deleteService(lang, catIndex, serviceIndex) {
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            originalTranslationsData.serviceDetails[l][catIndex].services.splice(serviceIndex, 1);
        });
        categoryServicesChanged = true;
        updateDetailModalButtonStates();
        openDetailViewModal(lang, catIndex);
    }

    // --- Global Save ---
    saveAllButton.addEventListener('click', async () => {
        saveStatus.textContent = 'Saving...';
        saveStatus.style.color = '#fff';

        try {
            const response = await fetch('/api/translations', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(originalTranslationsData),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Server error occurred.');
            saveStatus.textContent = 'Successfully saved!';
            saveStatus.style.color = '#48bb78';
        } catch (error) {
            console.error('Error saving changes:', error);
            saveStatus.textContent = `Error: ${error.message}`;
            saveStatus.style.color = '#e53e3e';
        }
    });

    // --- Utility Functions ---
    function createFormGroup(path, labelText, value, type = 'text') {
        const group = document.createElement('div');
        group.className = 'form-group';
        
        const label = document.createElement('label');
        label.textContent = labelText;
        
        const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
        input.dataset.path = path;
        input.value = value || '';

        if (type === 'textarea') {
            input.rows = 4;
        } else if (type === 'checkbox') {
            input.type = 'checkbox';
            input.checked = !!value;
            group.appendChild(input);
            group.appendChild(label);
            return group;
        } else {
            input.type = type;
        }

        group.appendChild(label);
        group.appendChild(input);
        return group;
    }

    function setProperty(obj, path, value) {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            if (i === keys.length - 1) {
                current[key] = value;
            } else {
                if (!current[key]) {
                    current[key] = isNaN(parseInt(keys[i+1])) ? {} : [];
                }
                current = current[key];
            }
        }
    }

    // --- Device Class Helper ---
    function setupDeviceClass() {
        const update = () => {
            const isMobile = window.matchMedia('(max-width: 700px)').matches;
            document.body.classList.toggle('is-mobile', isMobile);
            renderAdminUI();
        };
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(update, 100);
        });
        update();
    }
});
// LibreTranslate Control Center functionality
document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('open-system-controls');
    const modal = document.getElementById('lt-control-modal');
    const backdrop = document.getElementById('lt-control-backdrop');
    const closeBtn = document.getElementById('lt-control-close');

    // Open modal
    if (openBtn) {
        openBtn.addEventListener('click', () => {
            modal.classList.add('active');
            backdrop.classList.add('active');
        });
    }

    // Close modal
    const closeModal = () => {
        modal.classList.remove('active');
        backdrop.classList.remove('active');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    // Control button handlers
    const controlButtons = document.querySelectorAll('.lt-control-btn');
    controlButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const action = btn.dataset.action;
            const command = btn.dataset.command;
            
            // Update console
            const lastCommandEl = document.getElementById('lt-last-command');
            const commandOutputEl = document.getElementById('lt-command-output');
            
            if (lastCommandEl) {
                lastCommandEl.textContent = `docker-compose ${command} libretranslate`;
            }
            
            if (commandOutputEl) {
                commandOutputEl.textContent = 'Processing...';
            }

            // Make API call
            try {
                const response = await fetch(`/api/libretranslate/${action}`, {
                    method: 'POST'
                });
                const data = await response.json();
                
                if (commandOutputEl) {
                    commandOutputEl.textContent = data.message || 'Command executed successfully';
                }
                
                // Update status card
                const statusValue = document.getElementById('lt-status-value');
                if (statusValue && data.status) {
                    statusValue.textContent = data.status;
                }
            } catch (error) {
                if (commandOutputEl) {
                    commandOutputEl.textContent = `Error: ${error.message}`;
                }
            }
        });
    });

    // Quick control buttons (in header)
    const quickButtons = document.querySelectorAll('.quick-control-btn');
    quickButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const command = btn.dataset.command;
            // Same logic as above but without opening modal
            console.log(`Executing quick command: ${command}`);
        });
    });
});
