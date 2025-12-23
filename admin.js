document.addEventListener('DOMContentLoaded', () => {
    const ADMIN_PASSWORD = 'maurinexadmin';
    const API_ENDPOINT = '/api/update-translations';

    // --- DOM Elements ---
    const loginContainer = document.getElementById('login-container');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const editorContainer = document.getElementById('editor-container');
    const editorContent = document.getElementById('editor-content');
    const saveButton = document.getElementById('save-all-button');
    const saveStatus = document.getElementById('save-status');

    let originalTranslationsData = null;

    // --- Login ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = e.target.password.value;
        if (password === ADMIN_PASSWORD) {
            loginContainer.style.display = 'none';
            editorContainer.style.display = 'block';
            initializeApp();
        } else {
            loginError.textContent = 'Incorrect password.';
        }
    });

    // --- Initialization ---
    async function initializeApp() {
        editorContent.innerHTML = '<p>Loading content...</p>';
        try {
            const response = await fetch('/translations/all.js');
            const fileContent = await response.text();
            
            // This is a bit of a hack to parse the JS file content
            const jsonp = fileContent.substring(fileContent.indexOf('{'), fileContent.lastIndexOf('}') + 1);
            const data = JSON.parse(jsonp);
            
            originalTranslationsData = data;
            renderEditor(originalTranslationsData.serviceDetails);
        } catch (error) {
            console.error('Error loading or parsing translations:', error);
            editorContent.innerHTML = `<p class="error-message">Could not load content. See console for details.</p>`;
        }
    }

    // --- Editor Rendering ---
    function renderEditor(serviceDetails) {
        editorContent.innerHTML = ''; // Clear loading message
        
        Object.keys(serviceDetails).forEach(lang => {
            const langSection = document.createElement('div');
            langSection.className = 'language-section';
            langSection.innerHTML = `<h2>Language: ${lang.toUpperCase()}</h2>`;

            serviceDetails[lang].forEach((category, catIndex) => {
                const categoryBlock = document.createElement('div');
                categoryBlock.className = 'category-block';
                categoryBlock.innerHTML = `<h3>Category: ${category.title}</h3>`;

                // Render fields for the category itself
                categoryBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.category_title`, 'Category Title', category.category_title));
                categoryBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.title`, 'Detail Panel Title', category.title));
                categoryBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.subtitle`, 'Detail Panel Subtitle', category.subtitle, 'textarea'));
                categoryBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.description`, 'Detail Panel Description', category.description, 'textarea'));

                // Render services within the category
                category.services.forEach((service, serviceIndex) => {
                    const serviceBlock = document.createElement('div');
                    serviceBlock.className = 'service-block';
                    serviceBlock.innerHTML = `<h4>Service: ${service.h3}</h4>`;
                    
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.h3`, 'Service Title', service.h3));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.summary`, 'Card Summary', service.summary, 'textarea'));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.subtitle`, 'Detail Subtitle', service.subtitle));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.badge`, 'Badge (e.g., Popular)', service.badge));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.description`, 'Detail Description', service.description, 'textarea'));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.features`, 'Features (comma-separated)', (service.features || []).join(', ')));
                    serviceBlock.appendChild(createFormGroup(`serviceDetails.${lang}.${catIndex}.services.${serviceIndex}.priceRanges`, 'Price Ranges (one per line)', (service.priceRanges || []).join('\n'), 'textarea'));
                    
                    categoryBlock.appendChild(serviceBlock);
                });
                langSection.appendChild(categoryBlock);
            });
            editorContent.appendChild(langSection);
        });
    }

    function createFormGroup(path, labelText, value, type = 'text') {
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';
        
        const label = document.createElement('label');
        label.textContent = labelText;
        
        const input = document.createElement(type === 'textarea' ? 'textarea' : 'input');
        input.dataset.path = path;
        input.value = value;

        if(type !== 'textarea') input.type = type;

        formGroup.appendChild(label);
        formGroup.appendChild(input);
        return formGroup;
    }

    // --- Save Logic ---
    saveButton.addEventListener('click', async () => {
        saveStatus.textContent = 'Saving...';
        saveStatus.style.color = '#333';

        try {
            // Helper to set a value on a nested object based on a string path
            const setProperty = (obj, path, value) => {
                const keys = path.split('.');
                let current = obj;
                for (let i = 0; i < keys.length - 1; i++) {
                    current = current[keys[i]];
                }
                current[keys[keys.length - 1]] = value;
            };

            // Go through all inputs and update the original data object
            document.querySelectorAll('[data-path]').forEach(input => {
                let value = input.value;
                const path = input.dataset.path;
                
                // Convert comma-separated strings back to arrays for specific fields
                if (path.endsWith('.features') || path.endsWith('.priceRanges')) {
                    const separator = path.endsWith('.features') ? ',' : '\n';
                    value = value.split(separator).map(s => s.trim()).filter(Boolean);
                }

                setProperty(originalTranslationsData, path, value);
            });

            // Now, send the entire updated object to the server
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    password: ADMIN_PASSWORD,
                    data: originalTranslationsData,
                }),
            });

            const result = await response.json();

            if (result.success) {
                saveStatus.textContent = 'Successfully saved!';
                saveStatus.style.color = '#38a169';
            } else {
                throw new Error(result.message || 'An unknown error occurred.');
            }

        } catch (error) {
            console.error('Error saving changes:', error);
            saveStatus.textContent = `Error: ${error.message}`;
            saveStatus.style.color = '#e53e3e';
        }
    });
});
