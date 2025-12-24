document.addEventListener('DOMContentLoaded', () => {
    console.log('admin.js: DOMContentLoaded fired.');

    // --- Constants & State ---
    const ADMIN_PASSWORD = 'maurinexadmin';
    const API_ENDPOINT = '/api/update-translations';
    let originalTranslationsData = null; // The master object from all.js
    let currentEditLang = 'en'; // The language currently being edited/displayed in the main UI

    // --- Main UI Carousel/List State ---
    let currentIndex = 0;
    let cards = []; // References to the service category cards
    let totalCards = 0;

    // --- DOM Elements ---
    const loginContainer = document.getElementById('login-container');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const editorContainer = document.getElementById('editor-container');
    const cardsContainer = document.querySelector('.cards-container');
    const saveAllButton = document.getElementById('save-all-button');
    const saveStatus = document.getElementById('save-status');
    const addCategoryButton = document.getElementById('add-category-button');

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
        const saveCategoryBtn = detailViewModal.querySelector('.save-category-button');
        const deleteCategoryBtn = detailViewModal.querySelector('.delete-category-button');

        if (applyPropertiesBtn) {
            applyPropertiesBtn.disabled = !categoryPropertiesChanged;
        }
        if (saveCategoryBtn) {
            saveCategoryBtn.disabled = !(categoryPropertiesChanged || categoryServicesChanged);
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
    
    // --- NEW LOGIC: Initialize inert state for elements that should be hidden ---
    // Ensure login is visible and interactive
    if (loginContainer) { 
        loginContainer.classList.remove('hidden'); 
        loginContainer.inert = false; 
        loginContainer.style.visibility = ''; // Ensure visibility is not hidden
        loginContainer.style.height = '';     // Ensure height is not 0
    } 

    // Hide and make inert for other elements using direct style manipulation
    if (editorContainer) { 
        editorContainer.classList.add('hidden'); 
        editorContainer.inert = true; 
        editorContainer.style.visibility = 'hidden';
        // editorContainer.style.height = '0px'; // REMOVED
        // editorContainer.style.overflow = 'hidden'; // REMOVED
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
    // --- END NEW ---

    // --- Critical Elements Check (simplified logs) ---
    const criticalElements = {
        'loginContainer': loginContainer, 'loginForm': loginForm, 'editorContainer': editorContainer,
        'detailViewBackdrop': detailViewBackdrop, 'detailViewModal': detailViewModal, 'detailViewCloseButton': detailViewCloseButton,
        'serviceEditBackdrop': serviceEditBackdrop, 'serviceEditModal': serviceEditModal, 'serviceEditCloseButton': serviceEditCloseButton,
        'saveStatus': saveStatus 
    };
    for (const key in criticalElements) {
        if (!criticalElements[key]) {
            console.error(`admin.js: ERROR: Critical DOM element '${key}' not found! This will likely cause issues.`);
        } else {
             console.log(`admin.js: Element '${key}' found.`);
        }
    }

    // --- Debug Logging after Critical Elements Check ---
    logElementStatus(loginContainer, 'Initial State: loginContainer');
    logElementStatus(editorContainer, 'Initial State: editorContainer');
    logElementStatus(document.querySelector('.admin-header'), 'Initial State: .admin-header');
    logElementStatus(document.querySelector('.admin-body main'), 'Initial State: .admin-body main');
    logElementStatus(document.body, 'Initial State: document.body');


    // --- Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (e.target.password.value === ADMIN_PASSWORD) {
            loginContainer.classList.add('hidden');
            loginContainer.inert = true; // Make login container inert after successful login
            loginContainer.style.visibility = 'hidden';
            loginContainer.style.height = '0px';
            loginContainer.style.overflow = 'hidden';
            loginContainer.style.display = 'none'; // Add this line to remove it from flow
            editorContainer.classList.remove('hidden');
            editorContainer.inert = false; // Make interactive
            editorContainer.style.visibility = '';
            // editorContainer.style.height = ''; // REMOVED
            // editorContainer.style.overflow = ''; // REMOVED
            initializeApp();

            // --- Debug Logging after successful login ---
            setTimeout(() => { // Log after a short delay to allow DOM to settle
                logElementStatus(loginContainer, 'After Login: loginContainer (should be hidden)');
                logElementStatus(editorContainer, 'After Login: editorContainer (should be visible)');
                logElementStatus(document.querySelector('.admin-header'), 'After Login: .admin-header');
                logElementStatus(document.querySelector('.admin-body main'), 'After Login: .admin-body main');
                logElementStatus(document.body, 'After Login: document.body');
            }, 100);
        } else {
            loginError.textContent = 'Incorrect password.';
        }
    });

    // --- Initialization ---
    async function initializeApp() {
        cardsContainer.innerHTML = '<p>Loading content...</p>';
        try {
            originalTranslationsData = window.MaurinexTranslations;
            if (!originalTranslationsData) throw new Error('Translations object not found.');
            
            setupDeviceClass();
        } catch (error) {
            console.error('Error loading or parsing translations in initializeApp:', error);
            cardsContainer.innerHTML = `<p class="error-message">Could not load content. See console.</p>`;
        }
    }

    // --- Main Admin UI Rendering (Category Cards) ---
    function renderAdminUI() {
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
             console.error('renderAdminUI: originalTranslationsData or serviceDetails is missing/null. Aborting renderAdminUI.');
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

    // --- Main UI Carousel Logic (Adapted from services.js) ---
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
        if (!document.body.classList.contains('is-mobile')) { // Only update if not mobile (carousel)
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

    function nextCard() { if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { currentIndex = (currentIndex + 1) % totalCards; updateCards(); } }
    function prevCard() { if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { currentIndex = (currentIndex - 1 + totalCards) % totalCards; updateCards(); } }
    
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
        
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails || !originalTranslationsData.serviceDetails[lang] || isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex]) {
            console.error('openDetailViewModal: Invalid state. originalTranslationsData or category data missing/invalid. Aborting.');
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
                    <button class="action-button admin-edit-button">Edit Service</button>
                    <button class="action-button admin-delete-button">Delete Service</button>
                </div>
            `;
            art.querySelector('.admin-edit-button').addEventListener('click', (e) => {
                e.stopPropagation();
                openServiceEditModal(lang, catIndex, serviceIndex);
            });
            art.querySelector('.admin-delete-button').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
                    deleteService(lang, catIndex, serviceIndex);
                }
            });
            serviceCardsWrapper.appendChild(art);
        });
        
        detailViewContent.appendChild(serviceCardsWrapper);

        // Get reference to the modal footer and clear its content
        const detailViewFooter = detailViewModal.querySelector('.modal-footer');
        if (detailViewFooter) {
            detailViewFooter.innerHTML = ''; // Clear existing content if any

            // Add New Service button
            const addServiceButton = document.createElement('button');
            addServiceButton.className = 'action-button gold'; // Changed to gold class
            addServiceButton.textContent = 'Add New Service';
            addServiceButton.addEventListener('click', () => addService(lang, catIndex));
            detailViewFooter.appendChild(addServiceButton);

            // Apply Properties button (moved from categoryEditSection)
            const applyPropertiesButton = document.createElement('button');
            applyPropertiesButton.className = 'action-button apply-properties-button gold'; // Changed to gold class
            applyPropertiesButton.textContent = 'Apply Properties';
            applyPropertiesButton.disabled = true; // Start disabled
            applyPropertiesButton.addEventListener('click', () => {
                detailViewContent.querySelectorAll('.category-edit-section [data-path]').forEach(input => {
                    let value = input.value;
                    const path = input.dataset.path;
                    if (input.type === 'textarea' && (path.endsWith('.features') || path.endsWith('.priceRanges'))) {
                        const separator = path.endsWith('.features') ? ',' : '\n';
                        value = value.split(separator).map(s => s.trim()).filter(Boolean);
                    }
                    if (input.type === 'checkbox') value = input.checked;
                    setProperty(originalTranslationsData, path, value);
                    // Update initial values after apply
                    initialPropertyValues[path] = input.value;
                });
                categoryPropertiesChanged = false; // Reset after applying
                updateDetailModalButtonStates();
                console.log('Category properties applied from footer!');
            });
            detailViewFooter.appendChild(applyPropertiesButton);

            // Save Category button
            const saveCategoryButton = document.createElement('button');
            saveCategoryButton.className = 'action-button save-category-button gold'; // Changed to gold class
            saveCategoryButton.textContent = 'Save Category Changes';
            saveCategoryButton.disabled = true; // Start disabled
            saveCategoryButton.addEventListener('click', () => {
                // Logic to save category-level data
                detailViewContent.querySelectorAll('[data-path]').forEach(input => {
                    let value = input.value;
                    const path = input.dataset.path;
                    if (input.type === 'textarea' && (path.endsWith('.features') || path.endsWith('.priceRanges'))) {
                        const separator = path.endsWith('.features') ? ',' : '\n';
                        value = value.split(separator).map(s => s.trim()).filter(Boolean);
                    }
                    if (input.type === 'checkbox') value = input.checked;
                    setProperty(originalTranslationsData, path, value);
                });
                closeDetailViewModal(); // Close after saving
            });
            detailViewFooter.appendChild(saveCategoryButton);

            // Delete Category button
            const deleteCategoryButton = document.createElement('button');
            deleteCategoryButton.className = 'action-button delete-category-button delete';
            deleteCategoryButton.textContent = 'Delete Category';
            deleteCategoryButton.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this category and all its services? This action cannot be undone.')) {
                    Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
                        originalTranslationsData.serviceDetails[l].splice(catIndex, 1);
                    });
                    closeDetailViewModal(); // Close after deleting
                }
            });
            detailViewFooter.appendChild(deleteCategoryButton);
        }

        detailViewModal.dataset.lang = lang;
        detailViewModal.dataset.catIndex = catIndex;
        
        // Update button states initially (all should be disabled except delete)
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
        updateDetailModalButtonStates(); // Call to reset/update button states on close
        if (!detailViewModal.classList.contains('active')) {
            console.warn('closeDetailViewModal: Modal not active, aborting closure.');
            return;
        }

        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
            console.warn('closeDetailViewModal: originalTranslationsData not initialized, aborting re-render.');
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
    
    console.log('admin.js: Attaching detailViewCloseButton listener.');
    if (detailViewCloseButton) {
        detailViewCloseButton.addEventListener('click', closeDetailViewModal);
    } else {
        console.error('admin.js: detailViewCloseButton not found!');
    }
    console.log('admin.js: Attaching detailViewBackdrop listener.');
    if (detailViewBackdrop) {
        detailViewBackdrop.addEventListener('click', closeDetailViewModal);
    } else {
        console.error('admin.js: detailViewBackdrop not found!');
    }


    // --- Service Edit Modal Logic ---
    function openServiceEditModal(lang, catIndex, serviceIndex) {
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails || !originalTranslationsData.serviceDetails[lang] || isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex] || !originalTranslationsData.serviceDetails[lang][catIndex].services || isNaN(serviceIndex) || serviceIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex].services[serviceIndex]) {
            console.error('openServiceEditModal: Invalid state. Translations data or service data missing/invalid. Aborting.');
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
        if (!serviceEditModal.classList.contains('active')) {
            console.warn('closeServiceEditModal: Modal not active, aborting closure.');
            return;
        }
        
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
            console.warn('closeServiceEditModal: originalTranslationsData not initialized, aborting re-render.');
            serviceEditModal.classList.remove('active');
            setTimeout(() => {
                serviceEditModal.classList.add('hidden');
                serviceEditBackdrop.classList.add('hidden');
                serviceEditModal.inert = true;
                serviceEditBackdrop.inert = true;
            }, 300);
            return;
        }

        const lang = serviceEditModal.dataset.lang;
        const catIndex = parseInt(serviceEditModal.dataset.catIndex);
        
        if (isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex]) {
            console.warn('closeServiceEditModal: Invalid catIndex or category data missing, aborting re-render.');
            serviceEditModal.classList.remove('active');
            setTimeout(() => {
                serviceEditModal.classList.add('hidden');
                serviceEditBackdrop.classList.add('hidden');
                serviceEditModal.inert = true;
                serviceEditBackdrop.inert = true;
            }, 300);
            return;
        }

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

    console.log('admin.js: Attaching serviceEditCloseButton listener.');
    if (serviceEditCloseButton) {
        serviceEditCloseButton.addEventListener('click', closeServiceEditModal);
    } else { console.error('admin.js: serviceEditCloseButton not found!'); }
    console.log('admin.js: Attaching serviceEditBackdrop listener.');
    if (serviceEditBackdrop) {
        serviceEditBackdrop.addEventListener('click', closeServiceEditModal);
    } else { console.error('admin.js: serviceEditBackdrop not found!'); }
    
    serviceDeleteButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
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
        categoryServicesChanged = true; // Mark services as changed
        updateDetailModalButtonStates(); // Update button states
        closeServiceEditModal();
    });


    // --- Global Actions (Add/Delete/Save) ---
    addCategoryButton.addEventListener('click', () => {
        const newCategoryTemplate = {
            icon: "🆕",
            title: "New Category",
            subtitle: "New services available",
            description: "Description for the new category.",
            services: [],
            category_title: "New Category"
        };
        Object.keys(originalTranslationsData.serviceDetails).forEach(lang => {
            originalTranslationsData.serviceDetails[lang].push(JSON.parse(JSON.stringify(newCategoryTemplate)));
        });
        renderAdminUI();
        const newCatIndex = originalTranslationsData.serviceDetails['en'].length - 1;
        openDetailViewModal('en', newCatIndex);
    });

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
        categoryServicesChanged = true; // Mark services as changed
        updateDetailModalButtonStates(); // Update button states
        openDetailViewModal(lang, catIndex);
    }

    function deleteService(lang, catIndex, serviceIndex) {
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            originalTranslationsData.serviceDetails[l][catIndex].services.splice(serviceIndex, 1);
        });
        categoryServicesChanged = true; // Mark services as changed
        updateDetailModalButtonStates(); // Update button states
        openDetailViewModal(lang, catIndex);
    }

    // --- Global Save ---
    saveAllButton.addEventListener('click', async () => {
        saveStatus.textContent = 'Saving...';
        saveStatus.style.color = '#fff';
        try {
            const dataToSave = {
                translations: originalTranslationsData.translations,
                serviceDetails: originalTranslationsData.serviceDetails
            };

            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: ADMIN_PASSWORD,
                    data: dataToSave,
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'An unknown error occurred on the server.');
            saveStatus.textContent = 'Successfully saved! Netlify is rebuilding the site.';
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

    // --- Device Class Helper (Adapted from app.js) ---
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

    // --- Debug Logging Utility Function ---
    function logElementStatus(element, message) {
        if (!element) {
            console.warn(`logElementStatus: Element not found for message: "${message}"`);
            return;
        }
        const rect = element.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(element);

        console.log(`--- ${message} ---`);
        console.log(`  ID/Class: ${element.id || element.className}`);
        console.log(`  Position: (Top: ${rect.top}, Left: ${rect.left}, Width: ${rect.width}, Height: ${rect.height})`);
        console.log(`  Computed Styles:`);
        console.log(`    display: ${computedStyle.display}`);
        console.log(`    position: ${computedStyle.position}`);
        console.log(`    top: ${computedStyle.top}`);
        console.log(`    left: ${computedStyle.left}`);
        console.log(`    right: ${computedStyle.right}`);
        console.log(`    paddingTop: ${computedStyle.paddingTop}`);
        console.log(`    visibility: ${computedStyle.visibility}`);
        console.log(`    height: ${computedStyle.height}`);
        console.log(`    overflow: ${computedStyle.overflow}`);
        console.log(`    opacity: ${computedStyle.opacity}`);
        console.log(`    zIndex: ${computedStyle.zIndex}`);
        console.log(`    transform: ${computedStyle.transform}`);
        console.log('--------------------');
    }
});
