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

    // --- Detail View Modal Elements ---
    const detailViewBackdrop = document.getElementById('detail-view-backdrop');
    const detailViewModal = document.getElementById('detail-view-modal');
    const detailViewTitle = document.getElementById('detail-view-title');
    const detailViewContent = document.getElementById('detail-view-content');
    const detailViewCloseButton = document.getElementById('detail-view-close-button');

    // --- Service Edit Modal Elements ---
    const serviceEditBackdrop = document.getElementById('service-edit-backdrop');
    const serviceEditModal = document.getElementById('service-edit-modal');
    const serviceEditTitle = document.getElementById('service-edit-title');
    const serviceEditContent = document.getElementById('service-edit-content');
    const serviceSaveButton = document.getElementById('service-save-button');
    const serviceDeleteButton = document.getElementById('service-delete-button');
    const serviceEditCloseButton = document.getElementById('service-edit-close-button');
    
    // --- Check initial visibility of elements that should be hidden ---
    const checkInitialVisibility = () => {
        const checkElements = [
            { id: 'editor-container', el: editorContainer },
            { id: 'detail-view-modal', el: detailViewModal },
            { id: 'detail-view-backdrop', el: detailViewBackdrop },
            { id: 'service-edit-modal', el: serviceEditModal },
            { id: 'service-edit-backdrop', el: serviceEditBackdrop }
        ];
        checkElements.forEach(item => {
            if (item.el && !item.el.classList.contains('hidden') && window.getComputedStyle(item.el).display !== 'none') {
                console.warn(`admin.js: WARNING: Element #${item.id} should be hidden but is visible! Check CSS loading/caching.`);
            }
        });
    };
    checkInitialVisibility(); // Check immediately on DOMContentLoaded

    // --- Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (e.target.password.value === ADMIN_PASSWORD) {
            loginContainer.classList.add('hidden');
            editorContainer.classList.remove('hidden');
            initializeApp();
        } else {
            loginError.textContent = 'Incorrect password.';
        }
    });

    // --- Initialization ---
    async function initializeApp() {
        cardsContainer.innerHTML = '<p>Loading content...</p>';
        try {
            // Data is already available from the script tag in admin.html
            console.log('initializeApp: window.MaurinexTranslations before assignment:', window.MaurinexTranslations);
            originalTranslationsData = window.MaurinexTranslations;
            if (!originalTranslationsData) throw new Error('Translations object not found.');
            console.log('initializeApp: originalTranslationsData after assignment:', originalTranslationsData);
            
            console.log('Calling setupDeviceClass');
            setupDeviceClass(); // This will trigger renderAdminUI on initial setup
        } catch (error) {
            console.error('Error loading or parsing translations in initializeApp:', error);
            cardsContainer.innerHTML = `<p class="error-message">Could not load content. See console.</p>`;
        }
    }

    // --- Main Admin UI Rendering (Category Cards) ---
    function renderAdminUI() {
        console.log('renderAdminUI: Called.');
        console.log('renderAdminUI: originalTranslationsData:', originalTranslationsData);
        console.log('renderAdminUI: currentEditLang:', currentEditLang);
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
             console.error('renderAdminUI: originalTranslationsData or serviceDetails is missing/null. Aborting renderAdminUI.');
             cardsContainer.innerHTML = `<p class="error-message">Error rendering UI: Translations data not loaded correctly.</p>`;
             return;
        }
        console.log('renderAdminUI: serviceDetails for currentEditLang:', originalTranslationsData.serviceDetails[currentEditLang]);


        const lang = currentEditLang;
        const serviceCategories = originalTranslationsData.serviceDetails[lang] || [];
        cardsContainer.innerHTML = ''; // Clear existing cards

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
                    <p class="service-desc">${service.summary || ''}</p>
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
        // Clear previous event listeners by cloning nodes and re-attaching
        const oldCards = Array.from(cardsContainer.querySelectorAll('.service-card'));
        oldCards.forEach(oldCard => {
            const newCard = oldCard.cloneNode(true);
            oldCard.parentNode.replaceChild(newCard, oldCard);
            // Re-attach listener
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
        if (document.body.classList.contains('is-mobile')) return; // Carousel only on desktop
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

    function nextCard() { if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { currentIndex = (currentIndex + 1) % totalCards; updateCards(); } }
    function prevCard() { if (totalCards > 0 && !document.body.classList.contains('is-mobile')) { currentIndex = (currentIndex - 1 + totalCards) % totalCards; updateCards(); } }
    
    document.addEventListener('keydown', (e) => {
        if (detailViewModal.classList.contains('active') || serviceEditModal.classList.contains('active')) return;
        if (document.body.classList.contains('is-mobile')) return; // Disable keyboard nav on mobile
        if (e.key === 'ArrowLeft') prevCard();
        if (e.key === 'ArrowRight') nextCard();
    });

    // --- Detail View Modal Logic (Adapted from services.js detail panel) ---
    function openDetailViewModal(lang, catIndex) {
        console.log('openDetailViewModal: Called with lang:', lang, 'catIndex:', catIndex);
        console.log('openDetailViewModal: originalTranslationsData:', originalTranslationsData);
        console.log('openDetailViewModal: originalTranslationsData.serviceDetails:', originalTranslationsData ? originalTranslationsData.serviceDetails : 'originalTranslationsData is null');
        console.log('openDetailViewModal: originalTranslationsData.serviceDetails[lang]:', originalTranslationsData && originalTranslationsData.serviceDetails ? originalTranslationsData.serviceDetails[lang] : 'serviceDetails[lang] is null/undefined');
        
        // --- ADD GUARD CLAUSE ---
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails || !originalTranslationsData.serviceDetails[lang] || isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex]) {
            console.error('openDetailViewModal: Invalid state. originalTranslationsData or category data missing/invalid. Aborting.');
            return;
        }
        // --- END GUARD CLAUSE ---

        const category = originalTranslationsData.serviceDetails[lang][catIndex]; // LINE 146
        console.log('openDetailViewModal: Category object after line 146:', category);

        detailViewTitle.textContent = `Editing: ${category.category_title} (${lang.toUpperCase()})`;
        detailViewContent.innerHTML = '';

        // Category-level fields (for editing the main category properties)
        const categoryEditSection = document.createElement('div');
        categoryEditSection.className = 'category-edit-section';
        categoryEditSection.innerHTML = '<h3>Category Properties</h3>';
        categoryEditSection.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.category_title`, 'Card Title', category.category_title));
        categoryEditSection.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.title`, 'Detail Panel Title', category.title));
        categoryEditSection.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.subtitle`, 'Detail Panel Subtitle', category.subtitle, 'textarea'));
        categoryEditSection.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.description`, 'Detail Panel Description', category.description, 'textarea'));
        detailViewContent.appendChild(categoryEditSection);

        // Render individual service cards within the detail view modal
        const serviceCardsWrapper = document.createElement('div');
        serviceCardsWrapper.className = 'admin-detail-cards-wrapper'; // New class for styling
        serviceCardsWrapper.innerHTML = '<h3>Services in this Category</h3>';
        
        (category.services || []).forEach((service, serviceIndex) => {
            const art = document.createElement('article');
            art.className = 'detail-card admin-editable-card'; // Add admin-editable-card class
            // Mimic detail card structure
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
            // Add listeners for edit/delete buttons
            art.querySelector('.admin-edit-button').addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click from propagating
                openServiceEditModal(lang, catIndex, serviceIndex);
            });
            art.querySelector('.admin-delete-button').addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click from propagating
                if (confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
                    deleteService(lang, catIndex, serviceIndex);
                }
            });
            serviceCardsWrapper.appendChild(art);
        });
        
        // Add "Add New Service" button
        const addServiceButton = document.createElement('button');
        addServiceButton.className = 'action-button add-service-button';
        addServiceButton.textContent = 'Add New Service';
        addServiceButton.addEventListener('click', () => addService(lang, catIndex));
        serviceCardsWrapper.appendChild(addServiceButton);

        detailViewContent.appendChild(serviceCardsWrapper);

        detailViewModal.dataset.lang = lang;
        detailViewModal.dataset.catIndex = catIndex;
        
        detailViewModal.classList.remove('hidden');
        detailViewBackdrop.classList.remove('hidden');
        setTimeout(() => detailViewModal.classList.add('active'), 10);
    }

    function closeDetailViewModal() {
        console.log('closeDetailViewModal: Called.');
        // --- ADD GUARD CLAUSE ---
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
            console.warn('closeDetailViewModal: originalTranslationsData not initialized, aborting re-render.');
            detailViewModal.classList.remove('active');
            setTimeout(() => {
                detailViewModal.classList.add('hidden');
                detailViewBackdrop.classList.add('hidden');
            }, 300);
            return;
        }
        // --- END GUARD CLAUSE ---

        detailViewModal.classList.remove('active');
        setTimeout(() => {
            detailViewModal.classList.add('hidden');
            detailViewBackdrop.classList.add('hidden');
        }, 300);
        renderAdminUI(); // Re-render main categories in case any category properties were edited
    }
    
    detailViewCloseButton.addEventListener('click', closeDetailViewModal);
    detailViewBackdrop.addEventListener('click', closeDetailViewModal);

    // --- Service Edit Modal Logic ---
    function openServiceEditModal(lang, catIndex, serviceIndex) {
        // --- ADD GUARD CLAUSE ---
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails || !originalTranslationsData.serviceDetails[lang] || isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex] || !originalTranslationsData.serviceDetails[lang][catIndex].services || isNaN(serviceIndex) || serviceIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex].services[serviceIndex]) {
            console.error('openServiceEditModal: Invalid state. Translations data or service data missing/invalid. Aborting.');
            return;
        }
        // --- END GUARD CLAUSE ---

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
        
        // Store current editing context for save/delete
        serviceEditModal.dataset.lang = lang;
        serviceEditModal.dataset.catIndex = catIndex;
        serviceEditModal.dataset.serviceIndex = serviceIndex;

        serviceEditModal.classList.remove('hidden');
        serviceEditBackdrop.classList.remove('hidden');
        setTimeout(() => serviceEditModal.classList.add('active'), 10);
    }

    function closeServiceEditModal() {
        console.log('closeServiceEditModal: Called.');
        
        // --- ADD GUARD CLAUSE ---
        if (!originalTranslationsData || !originalTranslationsData.serviceDetails) {
            console.warn('closeServiceEditModal: originalTranslationsData not initialized, aborting re-render.');
            serviceEditModal.classList.remove('active');
            setTimeout(() => {
                serviceEditModal.classList.add('hidden');
                serviceEditBackdrop.classList.add('hidden');
            }, 300);
            return;
        }
        // --- END GUARD CLAUSE ---

        const lang = serviceEditModal.dataset.lang;
        const catIndex = parseInt(serviceEditModal.dataset.catIndex);
        
        // --- ADD VALIDATION FOR catIndex ---
        if (isNaN(catIndex) || catIndex < 0 || !originalTranslationsData.serviceDetails[lang][catIndex]) {
            console.warn('closeServiceEditModal: Invalid catIndex or category data missing, aborting re-render.');
            serviceEditModal.classList.remove('active');
            setTimeout(() => {
                serviceEditModal.classList.add('hidden');
                serviceEditBackdrop.classList.add('hidden');
            }, 300);
            return;
        }
        // --- END VALIDATION ---

        console.log('closeServiceEditModal: Calling openDetailViewModal with lang:', lang, 'catIndex:', catIndex);
        console.log('closeServiceEditModal: originalTranslationsData.serviceDetails exists?', originalTranslationsData && originalTranslationsData.serviceDetails);

        serviceEditModal.classList.remove('active');
        setTimeout(() => {
            serviceEditModal.classList.add('hidden');
            serviceEditBackdrop.classList.add('hidden');
        }, 300);
        // Re-render the detail view modal content to show updated service
        openDetailViewModal(lang, catIndex);
    }

    serviceEditCloseButton.addEventListener('click', closeServiceEditModal);
    serviceEditBackdrop.addEventListener('click', closeServiceEditModal);
    serviceDeleteButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
            const { lang, catIndex, serviceIndex } = serviceEditModal.dataset;
            deleteService(lang, parseInt(catIndex), parseInt(serviceIndex));
            closeServiceEditModal();
        }
    });

    serviceSaveButton.addEventListener('click', () => {
        const { lang, catIndex, serviceIndex } = serviceEditModal.dataset;
        // Update the in-memory object for the specific service
        serviceEditContent.querySelectorAll('[data-path]').forEach(input => {
            let value = input.value;
            const path = input.dataset.path;
            
            // Handle array fields
            if (path.endsWith('.features') || path.endsWith('.priceRanges')) {
                const separator = path.endsWith('.features') ? ',' : '\n';
                value = value.split(separator).map(s => s.trim()).filter(Boolean);
            }
            // Ensure boolean conversion if needed (e.g., for paged)
            if (input.type === 'checkbox') value = input.checked;

            setProperty(originalTranslationsData, path, value);
        });
        closeServiceEditModal();
    });


    // --- Global Actions (Add/Delete/Save) ---
    addCategoryButton.addEventListener('click', () => {
        // Simple add: create a default new category for each language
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
        renderAdminUI(); // Re-render main categories
        // Open the detail view for the newly created category for immediate editing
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
        // Add to all languages
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            if (!originalTranslationsData.serviceDetails[l][catIndex].services) {
                originalTranslationsData.serviceDetails[l][catIndex].services = [];
            }
            originalTranslationsData.serviceDetails[l][catIndex].services.push(JSON.parse(JSON.stringify(newServiceTemplate)));
        });
        // Re-open the detail view modal to show the new service
        openDetailViewModal(lang, catIndex);
    }

    function deleteService(lang, catIndex, serviceIndex) {
        // Delete from all languages
        Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
            originalTranslationsData.serviceDetails[l][catIndex].services.splice(serviceIndex, 1);
        });
        // Re-open the detail view modal to show updated list
        openDetailViewModal(lang, catIndex);
    }

    // --- Global Save ---
    saveAllButton.addEventListener('click', async () => {
        saveStatus.textContent = 'Saving...';
        saveStatus.style.color = '#fff';
        try {
            // Re-integrate translations object into the main data structure to be saved
            const dataToSave = {
                translations: originalTranslationsData.translations,
                serviceDetails: originalTranslationsData.serviceDetails
            };

            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: ADMIN_PASSWORD, // Sent from client, but verified server-side
                    data: dataToSave,
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'An unknown error occurred on the server.');
            saveStatus.textContent = 'Successfully saved! Netlify is rebuilding the site.';
            saveStatus.style.color = '#48bb78';
            // Optionally, refresh UI after save to ensure all current state is reflected
            // renderAdminUI();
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
            input.rows = 4; // Default rows for textarea
        } else if (type === 'checkbox') {
            input.type = 'checkbox';
            input.checked = !!value;
            // For checkboxes, the label usually goes after the checkbox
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

    // Helper to set a value on a nested object based on a string path
    function setProperty(obj, path, value) {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length;
 i++) {
            const key = keys[i];
            if (i === keys.length - 1) {
                current[key] = value;
            } else {
                if (!current[key]) {
                    // Try to infer type for new elements: array if key is a number, object otherwise
                    current[key] = isNaN(parseInt(keys[i+1])) ? {} : [];
                }
                current = current[key];
            }
        }
    }

    // --- Device Class Helper (Adapted from app.js) ---
    function setupDeviceClass() {
        console.log('setupDeviceClass: Called.');
        const update = () => {
            const isMobile = window.matchMedia('(max-width: 700px)').matches;
            document.body.classList.toggle('is-mobile', isMobile);
            console.log('setupDeviceClass: Calling renderAdminUI');
            renderAdminUI(); // Re-render main categories when device type changes
        };
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(update, 100);
        });
        update(); // Initial check and render
    }
});