document.addEventListener('DOMContentLoaded', () => {
    // --- Constants & State ---
    const ADMIN_PASSWORD = 'maurinexadmin';
    const API_ENDPOINT = '/api/update-translations';
    let originalTranslationsData = null;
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
    const modalBackdrop = document.getElementById('edit-modal-backdrop');
    const modal = document.getElementById('edit-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalContent = document.getElementById('modal-content');
    const modalSaveButton = document.getElementById('modal-save-button');
    const modalDeleteButton = document.getElementById('modal-delete-button');
    const modalCloseButton = document.getElementById('modal-close-button');

    // --- Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (e.target.password.value === ADMIN_PASSWORD) {
            loginContainer.style.display = 'none';
            editorContainer.style.display = 'block';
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
            originalTranslationsData = window.MaurinexTranslations;
            if (!originalTranslationsData) throw new Error('Translations object not found.');
            
            setupDeviceClass();
            renderAdminUI();
        } catch (error) {
            console.error('Error loading translations:', error);
            cardsContainer.innerHTML = `<p class="error-message">Could not load content. See console.</p>`;
        }
    }

    // --- Main UI Rendering ---
    function renderAdminUI() {
        const lang = 'en'; // For simplicity, we edit the English version as the source of truth
        const serviceDetails = originalTranslationsData.serviceDetails[lang] || [];
        cardsContainer.innerHTML = '';

        serviceDetails.forEach((category, index) => {
            const cardEl = document.createElement('div');
            cardEl.className = 'service-card';
            cardEl.dataset.index = index;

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
            cardEl.addEventListener('click', () => openEditModal(lang, index));
            cardsContainer.appendChild(cardEl);
        });

        initCarousel();
    }

    // --- Carousel Logic (Adapted from services.js) ---
    function initCarousel() {
        if (document.body.classList.contains('is-mobile')) return; // Don't init carousel on mobile
        cards = document.querySelectorAll('.service-card');
        totalCards = cards.length;
        currentIndex = 0;
        updateCards();
    }

    function updateCards() {
        if (document.body.classList.contains('is-mobile')) return;
        cards.forEach((card, index) => {
            card.classList.remove('active', 'prev', 'next', 'hidden', 'hidden-right');
            if (index === currentIndex) card.classList.add('active');
            else if (index === (currentIndex - 1 + totalCards) % totalCards) card.classList.add('prev');
            else if (index === (currentIndex + 1) % totalCards) card.classList.add('next');
            else if (index < currentIndex) card.classList.add('hidden');
            else card.classList.add('hidden-right');
        });
    }

    function nextCard() { if (totalCards > 0) { currentIndex = (currentIndex + 1) % totalCards; updateCards(); } }
    function prevCard() { if (totalCards > 0) { currentIndex = (currentIndex - 1 + totalCards) % totalCards; updateCards(); } }
    
    document.addEventListener('keydown', (e) => {
        if (modal.style.display !== 'none') return;
        if (e.key === 'ArrowLeft') prevCard();
        if (e.key === 'ArrowRight') nextCard();
    });


    // --- Modal Editing Logic ---
    function openEditModal(lang, catIndex) {
        const category = originalTranslationsData.serviceDetails[lang][catIndex];
        modalTitle.textContent = `Edit: ${category.title}`;
        modalContent.innerHTML = ''; // Clear previous form

        // Category fields
        modalContent.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.category_title`, 'Category Title', category.category_title));
        // ... more category fields can be added here

        // Service fields
        (category.services || []).forEach((service, serviceIndex) => {
            const serviceBlock = document.createElement('div');
            serviceBlock.className = 'service-block';
            serviceBlock.innerHTML = `<h4>Service: ${service.h3}</h4>`;
            serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.h3`, 'Service Title', service.h3));
            serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.summary`, 'Card Summary', service.summary, 'textarea'));
            // ... add all other fields
            serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.description`, 'Detail Description', service.description, 'textarea'));
            serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.features`, 'Features (comma-separated)', (service.features || []).join(', ')));
            modalContent.appendChild(serviceBlock);
        });

        modal.dataset.lang = lang;
        modal.dataset.catIndex = catIndex;
        modal.style.display = 'flex';
        modalBackdrop.style.display = 'block';
        setTimeout(() => modal.classList.add('active'), 10);
    }

    function closeModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
            modalBackdrop.style.display = 'none';
        }, 300);
    }
    
    modalCloseButton.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);

    modalSaveButton.addEventListener('click', () => {
        const { lang, catIndex } = modal.dataset;
        // Update the in-memory object
        modalContent.querySelectorAll('[data-path]').forEach(input => {
            let value = input.value;
            const path = input.dataset.path;
            if (path.endsWith('.features')) {
                value = value.split(',').map(s => s.trim()).filter(Boolean);
            }
            setProperty(originalTranslationsData, path, value);
        });
        closeModal();
        renderAdminUI(); // Re-render to show changes
    });


    // --- Global Save ---
    saveAllButton.addEventListener('click', async () => {
        saveStatus.textContent = 'Saving...';
        saveStatus.style.color = '#fff';
        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: ADMIN_PASSWORD,
                    data: originalTranslationsData,
                }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'An unknown error occurred.');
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
        if (type !== 'textarea') input.type = type;
        group.appendChild(label);
        group.appendChild(input);
        return group;
    }

    function setProperty(obj, path, value) {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
            if (current === undefined) return; // Path doesn't exist
        }
        current[keys[keys.length - 1]] = value;
    }

    function setupDeviceClass() {
        const update = () => {
            const isMobile = window.matchMedia('(max-width: 700px)').matches;
            document.body.classList.toggle('is-mobile', isMobile);
            renderAdminUI(); // Re-render when device type changes
        };
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(update, 100);
        });
        update(); // Initial check
    }
});