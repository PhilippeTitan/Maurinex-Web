document.addEventListener('DOMContentLoaded', () => {
    console.log('admin-proposals.js: DOMContentLoaded fired.');

    const proposalDataRaw = sessionStorage.getItem('translationProposal');

    if (!proposalDataRaw) {
        alert('No translation proposal found. Redirecting to admin panel.');
        window.location.href = '/admin.html';
        return;
    }

    let proposalData;
    try {
        proposalData = JSON.parse(proposalDataRaw);
    } catch (e) {
        console.error('Error parsing proposal data from sessionStorage:', e);
        alert('Invalid translation proposal data. Redirecting to admin panel.');
        window.location.href = '/admin.html';
        return;
    }

    console.log('admin-proposals.js: Proposal data loaded:', proposalData);

    // --- DOM Elements ---
    const proposalReviewContent = document.getElementById('proposal-review-content');
    const commitApprovedButton = document.getElementById('commit-approved-button');
    const cancelReviewButton = document.getElementById('cancel-review-button');

    function renderProposals(data) {
        if (!proposalReviewContent || !data || !data.key || !data.proposals) {
            console.error('Invalid proposal data for rendering:', data);
            proposalReviewContent.innerHTML = '<p class="error-message">Invalid or incomplete proposal data received. Cannot render proposals.</p>';
            return;
        }

        const { key, old: oldValues, proposals, warnings } = data;

        let contentHtml = `<div class="proposal-key-display">Key: <span>${key}</span></div>`;
        
        if (warnings && warnings.length > 0) {
            contentHtml += `<div class="proposal-warnings"><h4>Warnings:</h4><ul>`;
            warnings.forEach(warning => {
                contentHtml += `<li>${warning}</li>`;
            });
            contentHtml += `</ul></div>`;
        }
        
        contentHtml += `<div class="proposal-grid">`;

        // EN, FR, ES
        ['en', 'fr', 'es'].forEach(lang => {
            const isSourceLanguage = lang === 'en';
            const oldText = oldValues[lang] || '';
            const newText = isSourceLanguage ? (data.original || oldValues['en']) : (proposals[lang] || '');

            contentHtml += `
                <div class="proposal-lang-section">
                    <h3>${lang.toUpperCase()}</h3>
                    <div class="proposal-item">
                        <label>Old ${lang.toUpperCase()}</label>
                        <textarea class="old-text" readonly>${oldText}</textarea>
                    </div>
                    <div class="proposal-item">
                        <label>${isSourceLanguage ? 'New' : 'Proposed (Editable)'} ${lang.toUpperCase()}</label>
                        <textarea class="proposed-text" data-lang="${lang}" ${isSourceLanguage ? 'readonly' : ''}>${newText}</textarea>
                    </div>
                    <div class="proposal-actions">
                        ${!isSourceLanguage ? `
                            <input type="checkbox" id="approve-${lang}" class="approve-checkbox">
                            <label for="approve-${lang}">Approve</label>
                        ` : `
                            <span>Source text (not a proposal)</span>
                        `}
                    </div>
                </div>
            `;
        });

        contentHtml += `</div>`; // Close proposal-grid
        proposalReviewContent.innerHTML = contentHtml;
    }
    
    // --- Commit Logic ---
    if (commitApprovedButton) {
        commitApprovedButton.addEventListener('click', async () => {
            const proposalKey = proposalData.key;
            if (!proposalKey) {
                alert("Error: No key associated with proposals.");
                return;
            }

            const translationsToCommit = {};
            const proposalSections = proposalReviewContent.querySelectorAll('.proposal-lang-section');

            proposalSections.forEach(section => {
                const lang = section.querySelector('.proposed-text').dataset.lang;
                const proposedTextarea = section.querySelector('.proposed-text');
                
                if (lang === 'en') {
                    translationsToCommit.en = proposedTextarea.value;
                } else {
                    const approveCheckbox = section.querySelector('.approve-checkbox');
                    if (approveCheckbox && approveCheckbox.checked) {
                        translationsToCommit[lang] = proposedTextarea.value;
                    }
                }
            });

            // Ensure 'en' is always present, falling back to original if somehow not found
            if (!translationsToCommit.en) {
                 const enTextarea = proposalReviewContent.querySelector('.proposed-text[data-lang="en"]');
                 if(enTextarea) translationsToCommit.en = enTextarea.value;
            }
            
            console.log("[COMMIT] Committing translations:", translationsToCommit);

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
                        key: proposalKey,
                        translations: translationsToCommit
                    })
                });

                if (!response.ok) {
                    const errorResult = await response.json();
                    throw new Error(errorResult.message || 'Failed to commit translations.');
                }

                const result = await response.json();
                alert(`Translations committed successfully! ${result.message}`);
                sessionStorage.removeItem('translationProposal'); // Clear storage
                window.location.href = '/admin.html'; // Redirect back

            } catch (error) {
                console.error("Error committing translations:", error);
                alert(`Error committing translations: ${error.message}`);
            }
        });
    }

    // --- Cancel Logic ---
    if (cancelReviewButton) {
        cancelReviewButton.addEventListener('click', () => {
            sessionStorage.removeItem('translationProposal');
            window.location.href = '/admin.html';
        });
    }


    // Initial render call
    renderProposals(proposalData);
});
