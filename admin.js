document.addEventListener('DOMContentLoaded', () => {
    console.log('admin.js: DOMContentLoaded fired.');

    // --- Constants & State ---
    const API_ENDPOINT = '/api/update-translations';
    const LOGIN_API_ENDPOINT = '/api/login';
    let originalTranslationsData = null;
    let currentEditLang = 'en';

    // --- Main UI Carousel/List State ---
    let currentIndex = 0;
    let cards = [];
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

    // --- Proposal Review Modal Elements ---
    const proposalReviewBackdrop = document.getElementById('proposal-review-backdrop');
    const proposalReviewModal = document.getElementById('proposal-review-modal');
    const proposalReviewTitle = document.getElementById('proposal-review-title');
    const proposalReviewContent = document.getElementById('proposal-review-content');
    const proposalReviewCloseButton = document.getElementById('proposal-review-close-button');
    const commitTranslationsButton = document.getElementById('commit-translations-button');
    
    // --- Initialize inert state for elements that should be hidden ---
    if (loginContainer) { 
        loginContainer.classList.remove('hidden'); 
        loginContainer.inert = false; 
        loginContainer.style.visibility = '';
        loginContainer.style.height = '';
    } 

    if (editorContainer) { 
        editorContainer.classList.add('hidden'); 
        editorContainer.inert = true; 
        editorContainer.style.visibility = 'hidden';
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
        'loginContainer': loginContainer, 'loginForm': loginForm, 'editorContainer': editorContainer,
        'detailViewBackdrop': detailViewBackdrop, 'detailViewModal': detailViewModal, 'detailViewCloseButton': detailViewCloseButton,
        'serviceEditBackdrop': serviceEditBackdrop, 'serviceEditModal': serviceEditModal, 'serviceEditCloseButton': serviceEditCloseButton,
        'saveStatus': saveStatus 
    };
    for (const key in criticalElements) {
        if (!criticalElements[key]) {
            console.error(`admin.js: ERROR: Critical DOM element '${key}' not found!`);
        } else {
             console.log(`admin.js: Element '${key}' found.`);
        }
    }

    // --- Login ---
    loginForm.addEventListener('submit', async (e) => { // Made async
        e.preventDefault();
        const enteredPassword = e.target.password.value;
        loginError.textContent = ''; // Clear previous errors

        try {
            const response = await fetch(LOGIN_API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: enteredPassword }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Store the JWT token securely in sessionStorage
                sessionStorage.setItem('maurinexAuthToken', result.token);

                loginContainer.classList.add('hidden');
                loginContainer.inert = true;
                loginContainer.style.visibility = 'hidden';
                loginContainer.style.height = '0px';
                loginContainer.style.overflow = 'hidden';
                loginContainer.style.display = 'none';
                editorContainer.classList.remove('hidden');
                editorContainer.inert = false;
                editorContainer.style.visibility = '';
                initializeApp();
            } else {
                loginError.textContent = result.message || `Login failed. Status: ${response.status}. Please try again.`;
            }
        } catch (error) {
            console.error('Error during login fetch:', error);
            loginError.textContent = 'Network error or server unavailable.';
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
            addServiceButton.className = 'action-button gold mobile-float-icon add-service-icon'; // Added classes
            addServiceButton.textContent = 'Add New Service'; // Removed text
            addServiceButton.addEventListener('click', () => addService(lang, catIndex));
            detailViewFooter.appendChild(addServiceButton);

            // "Propose Translations" button (previously "Apply Properties")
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

                // For now, we will process one proposal at a time as per the brief's focus.
                // In a future enhancement, this could handle multiple proposals at once.
                const inputToProcess = changedInputs[0];
                const path = inputToProcess.dataset.path;
                const newText = inputToProcess.value;

                // Make the key generic by removing the language part (e.g., "en.")
                const genericKey = path.replace(`.${lang}.`, '.');

                console.log(`[PROPOSAL] Requesting translation for key: ${genericKey}`);
                
                try {
                    const response = await fetch('/api/translationProposal', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            key: genericKey,
                            newText: newText,
                            targetLanguages: ['fr', 'es']
                        })
                    });

                    if (!response.ok) {
                        const errorResult = await response.json();
                        throw new Error(errorResult.error || 'Failed to get translation proposals.');
                    }

                    const result = await response.json();
                    
                    openProposalReviewModal(result); // Open the new "Review Proposals" modal
                    console.log("[PROPOSAL] Received proposals:", result);

                } catch (error) {
                    console.error("Error getting translation proposals:", error);
                    alert(`Error: ${error.message}`);
                }
            });
            detailViewFooter.appendChild(applyPropertiesButton);

            // Delete Category button
            const deleteCategoryButton = document.createElement('button');
            deleteCategoryButton.className = 'action-button delete-category-button delete mobile-float-icon delete-category-icon'; // Added classes
            deleteCategoryButton.textContent = 'Delete Category'; // Removed text
            deleteCategoryButton.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this category and all its services?')) {
                    Object.keys(originalTranslationsData.serviceDetails).forEach(l => {
                        originalTranslationsData.serviceDetails[l].splice(catIndex, 1);
                    });
                    closeDetailViewModal();
                }
            });
            detailViewFooter.appendChild(deleteCategoryButton);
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

    // --- Proposal Review Modal Logic ---
    function openProposalReviewModal(proposalData) {
        if (!proposalReviewModal || !proposalReviewBackdrop) return;
        
        proposalReviewTitle.textContent = `Review Proposals for Key: ${proposalData.key}`;
        
        let contentHtml = `<div class="proposal-key">Key: <span>${proposalData.key}</span></div>`;
        contentHtml += `<div class="proposal-grid">`;

        // Function to safely get a nested property value
        const getNestedProperty = (obj, path) => {
            const parts = path.split('.');
            let current = obj;
            for (const part of parts) {
                if (current === undefined || current === null) return undefined;
                current = current[part];
            }
            return current;
        };

        const availableLangs = ['en', 'fr', 'es']; // Assuming these are our languages

        for (const lang of availableLangs) {
            let oldText = "";
            let newText = "";
            let proposed = false;

            if (lang === 'en') {
                // For English, newText is the original edited text
                newText = proposalData.original;
                // Get the old English text from the live data (originalTranslationsData)
                // Need to reconstruct the full language-specific path
                const langSpecificKey = proposalData.key.replace('.', `.${lang}.`);
                oldText = getNestedProperty(originalTranslationsData, langSpecificKey) || '';
            } else {
                // For other languages, get old text from live data and new is the proposal
                const langSpecificKey = proposalData.key.replace('.', `.${lang}.`);
                oldText = getNestedProperty(originalTranslationsData, langSpecificKey) || '';
                newText = proposalData.proposals[lang] || '';
                proposed = true;
            }

            contentHtml += `
                <div class="proposal-lang-section">
                    <h3>${lang.toUpperCase()}</h3>
                    <div class="proposal-item">
                        <label>Old Text:</label>
                        <textarea class="old-text" readonly>${oldText}</textarea>
                    </div>
                    <div class="proposal-item">
                        <label>New/Proposed Text:</label>
                        <textarea class="proposed-text" data-lang="${lang}" data-key="${proposalData.key}" ${!proposed ? 'readonly' : ''}>${newText}</textarea>
                    </div>
                    ${proposed ? `
                        <div class="proposal-actions">
                            <input type="checkbox" id="approve-${lang}" class="approve-checkbox" checked>
                            <label for="approve-${lang}">Approve</label>
                        </div>
                    ` : ''}
                </div>
            `;
        }
        contentHtml += `</div>`; // Close proposal-grid

        proposalReviewContent.innerHTML = contentHtml;

        proposalReviewModal.classList.remove('hidden');
        proposalReviewBackdrop.classList.remove('hidden');
        setTimeout(() => {
            proposalReviewModal.classList.add('active');
            proposalReviewBackdrop.classList.add('active');
        }, 10);
    }

    function closeProposalReviewModal() {
        if (!proposalReviewModal || !proposalReviewBackdrop) return;
        
        proposalReviewModal.classList.remove('active');
        proposalReviewBackdrop.classList.remove('active');
        setTimeout(() => {
            proposalReviewModal.classList.add('hidden');
            proposalReviewBackdrop.classList.add('hidden');
        }, 300);
    }

    if (proposalReviewCloseButton) {
        proposalReviewCloseButton.addEventListener('click', closeProposalReviewModal);
    }
    if (proposalReviewBackdrop) {
        proposalReviewBackdrop.addEventListener('click', closeProposalReviewModal);
    }

    if (commitTranslationsButton) {
        commitTranslationsButton.addEventListener('click', async () => {
            const proposalKey = proposalReviewModal.dataset.key; // Store key in dataset when opening modal
            if (!proposalKey) {
                alert("Error: No key associated with proposals.");
                return;
            }

            const updatedTranslations = { key: proposalKey };
            const proposalSections = proposalReviewContent.querySelectorAll('.proposal-lang-section');

            proposalSections.forEach(section => {
                const lang = section.querySelector('.proposed-text').dataset.lang;
                const approveCheckbox = section.querySelector('.approve-checkbox');
                const proposedTextarea = section.querySelector('.proposed-text');

                // Only commit if approved or if it's the English source text
                // Also get the potentially tweaked value from the textarea
                if (lang === 'en' || (approveCheckbox && approveCheckbox.checked)) {
                    updatedTranslations[lang] = proposedTextarea.value;
                }
            });
            
            console.log("[COMMIT] Committing approved translations:", updatedTranslations);

            const authToken = sessionStorage.getItem('maurinexAuthToken');
            if (!authToken) {
                alert('Error: Not authenticated. Please log in again.');
                return;
            }

            try {
                const response = await fetch('/api/commitTranslation', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        key: updatedTranslations.key,
                        approved: updatedTranslations // Use 'approved' as per new contract
                    })
                });

                if (!response.ok) {
                    const errorResult = await response.json();
                    throw new Error(errorResult.message || 'Failed to commit translations.');
                }

                const result = await response.json();
                alert(`Translations committed successfully! ${result.message}`);
                closeProposalReviewModal();
                renderAdminUI(); // Re-render the admin UI to show updated values

            } catch (error) {
                console.error("Error committing translations:", error);
                alert(`Error committing translations: ${error.message}`);
            }
        });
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

        const authToken = sessionStorage.getItem('maurinexAuthToken');
        if (!authToken) {
            saveStatus.textContent = 'Error: Not authenticated. Please log in again.';
            saveStatus.style.color = '#e53e3e';
            return;
        }

        try {
            const dataToSave = {
                translations: originalTranslationsData.translations,
                serviceDetails: originalTranslationsData.serviceDetails
            };

            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}` // Include the JWT token
                },
                body: JSON.stringify({
                    data: dataToSave,
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Server error occurred.');
            saveStatus.textContent = 'Successfully saved! Site is rebuilding.';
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