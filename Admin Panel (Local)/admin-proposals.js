document.addEventListener('DOMContentLoaded', async () => {
    console.log('admin-proposals.js: SURGICAL_REVIEW sequence initiated.');

    const proposalQueueRaw = sessionStorage.getItem('translationProposalQueue');
    let proposalQueue = [];

    // --- 1. Data Loading & Queue Management ---
    if (proposalQueueRaw) {
        try {
            proposalQueue = JSON.parse(proposalQueueRaw);
        } catch (e) {
            console.error('Queue corruption detected. Redirecting...');
            window.location.href = '/';
            return;
        }
    }

    if (proposalQueue.length === 0) {
        alert('Review Station: No pending proposals.');
        window.location.href = '/';
        return;
    }

    let proposalData = proposalQueue[0];
    const totalItems = proposalQueue.length;
    const currentItemNum = 1; // Always 1 because we shift() after each commit

    // --- 2. HUD Initialization ---
    function updateHUD() {
        const progressBar = document.getElementById('queueProgressBar');
        const counter = document.getElementById('queueCounterDisplay');
        const breadcrumb = document.getElementById('activeKeyBreadcrumb');

        // Estimate progress (this is slightly simplified since we reload page)
        // If we want real progress, we'd need a total count in session storage
        const totalOriginal = parseInt(sessionStorage.getItem('proposalTotalCount') || totalItems);
        if (!sessionStorage.getItem('proposalTotalCount')) {
            sessionStorage.setItem('proposalTotalCount', totalItems);
        }
        
        const completed = totalOriginal - proposalQueue.length;
        const percent = ((completed + 1) / totalOriginal) * 100;

        if (progressBar) progressBar.style.width = `${percent}%`;
        if (counter) counter.innerText = `${completed + 1} / ${totalOriginal} Items`;
        if (breadcrumb) {
            breadcrumb.innerText = proposalData.key
                .replace('translations.en.', 'SITE > ')
                .replace('serviceDetails.en', 'SERVICES')
                .replace(/\[(\d+)\]/g, ' ($1)')
                .replace(/\./g, ' > ')
                .toUpperCase();
        }
    }

    // --- 3. Rendering Logic ---
    function renderSurgicalReview(data) {
        const container = document.getElementById('proposal-review-content');
        if (!container) return;

        const { key, old: oldValues, proposals, originalLang, original } = data;

        // Start Matrix
        let html = `<div class="comparison-matrix">`;

        // --- THE ARCHIVE (Old/Current Data) ---
        html += `<div class="matrix-block archive">`;
        ['en', 'fr', 'es'].forEach(lang => {
            const val = oldValues[lang] || '(empty)';
            html += `
                <div class="review-card">
                    <span class="lang-badge">${lang.toUpperCase()}</span>
                    <h4>Archive State</h4>
                    <div class="text-container">
                        <textarea readonly>${val}</textarea>
                    </div>
                </div>`;
        });
        html += `</div>`;

        // --- THE BRIDGE (Connecting Gutter) ---
        html += `<div class="matrix-gutter">
            <span class="bridge-arrow">➔</span>
            <span class="bridge-arrow">➔</span>
            <span class="bridge-arrow">➔</span>
        </div>`;

        // --- THE LABORATORY (Proposed/New Data) ---
        html += `<div class="matrix-block laboratory">`;
        ['en', 'fr', 'es'].forEach(lang => {
            const isSource = lang === originalLang;
            const newVal = isSource ? original : (proposals[lang] || '');
            
            html += `
                <div class="review-card">
                    <span class="lang-badge">${lang.toUpperCase()}</span>
                    <h4>${isSource ? 'Verified Source' : 'Proposed Input'}</h4>
                    <div class="text-container">
                        <textarea class="proposed-text" data-lang="${lang}" ${isSource ? 'readonly' : ''}>${newVal}</textarea>
                    </div>
                    <div class="card-actions">
                        ${!isSource ? `
                            <label class="toggle-switch">
                                <input type="checkbox" id="approve-${lang}" class="approve-checkbox" checked>
                                <div class="switch-rail"><div class="switch-knob"></div></div>
                                <span class="toggle-label">Accept suggestions</span>
                            </label>
                        ` : '<span class="toggle-label" style="color: var(--gold)">Reference Source</span>'}
                    </div>
                </div>`;
        });
        html += `</div>`; // Close Laboratory

        html += `</div>`; // Close Matrix
        container.innerHTML = html;
    }

    // --- 4. Global Actions ---
    window.bulkApprove = () => {
        document.querySelectorAll('.approve-checkbox').forEach(cb => cb.checked = true);
    };

    function showHudToast(message, icon = '✨') {
        // Create toast if it doesn't exist
        let toast = document.getElementById('hudToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'hudToast';
            toast.className = 'hud-toast';
            document.body.appendChild(toast);
        }

        toast.innerHTML = `
            <div class="toast-icon">${icon}</div>
            <div class="toast-text">${message}</div>
        `;

        toast.classList.add('active');
        
        return new Promise(resolve => {
            setTimeout(() => {
                toast.classList.remove('active');
                setTimeout(resolve, 400); // Wait for fade out
            }, 2000);
        });
    }

    const commitBtn = document.getElementById('commit-approved-button');
    if (commitBtn) {
        commitBtn.onclick = async () => {
            commitBtn.disabled = true;
            commitBtn.innerText = 'Syncing...';

            const translationsToCommit = {};
            const inputs = document.querySelectorAll('.proposed-text');

            inputs.forEach(input => {
                const lang = input.dataset.lang;
                const checkbox = document.getElementById(`approve-${lang}`);
                
                // If it's the source language OR the checkbox is checked, commit it
                if (lang === proposalData.originalLang || (checkbox && checkbox.checked)) {
                    translationsToCommit[lang] = input.value;
                }
            });

            try {
                const res = await fetch('/api/commitTranslation', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: proposalData.key, translations: translationsToCommit })
                });

                if (!res.ok) throw new Error('Commit failed at endpoint.');

                // Advance Queue
                proposalQueue.shift();
                if (proposalQueue.length > 0) {
                    sessionStorage.setItem('translationProposalQueue', JSON.stringify(proposalQueue));
                    await showHudToast('Translation Saved', '✅');
                    window.location.reload();
                } else {
                    sessionStorage.removeItem('translationProposalQueue');
                    sessionStorage.removeItem('proposalTotalCount');
                    await showHudToast('Sync Complete: All proposals committed', '🛰️');
                    
                    // Auto-cleanup by default
                    try {
                        await fetch('/api/translations/cleanup-backups', { method: 'POST' });
                    } catch (e) {
                        console.error('Auto-cleanup failed:', e);
                    }

                    window.location.href = '/?hard-refresh=' + Date.now();
                }
            } catch (err) {
                await showHudToast(`Error: ${err.message}`, '❌');
                commitBtn.disabled = false;
                commitBtn.innerText = 'Commit & Next Item';
            }
        };
    }

    const cancelBtn = document.getElementById('cancel-review-button');
    if (cancelBtn) {
        cancelBtn.onclick = () => {
            if (confirm('Abort review? This clears the pending queue.')) {
                sessionStorage.removeItem('translationProposalQueue');
                sessionStorage.removeItem('proposalTotalCount');
                window.location.href = '/';
            }
        };
    }

    // --- Initialization ---
    updateHUD();
    renderSurgicalReview(proposalData);
});
