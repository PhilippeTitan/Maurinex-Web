document.addEventListener('DOMContentLoaded', async () => {
    console.log('admin-proposals.js: BATCH_REVIEW sequence initiated.');

    const proposalQueueRaw = sessionStorage.getItem('translationProposalQueue');
    let proposalQueue = [];

    // --- 1. Data Loading ---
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

    // Initialize Select State (all true by default)
    proposalQueue.forEach(item => item.selected = true);

    // --- 2. Rendering Logic ---
    function renderBulkList() {
        const container = document.getElementById('proposal-list-body');
        if (!container) return;
        
        container.innerHTML = proposalQueue.map((item, index) => {
            const isDeletion = item.isDeletion;
            const isAddition = item.isAddition;
            
            let statusBadge = `<span class="badge pending">PENDING</span>`;
            let rowClass = '';

            if (isDeletion) {
                statusBadge = `<span class="badge danger">DELETE</span>`;
                rowClass = 'row-delete';
            } else if (isAddition) {
                statusBadge = `<span class="badge success">NEW</span>`;
                rowClass = 'row-add';
            }

            // Generate inputs for translations
            let translationInputs = '';
            
            if (isDeletion) {
                translationInputs = `<div class="warning-text">Item will be removed from all languages.</div>`;
            } else {
                ['fr', 'es'].forEach(lang => {
                    const val = item.proposals[lang] || '';
                    translationInputs += `
                        <div class="trans-group">
                            <span class="trans-label">${lang.toUpperCase()}</span>
                            <textarea id="input-${index}-${lang}" class="trans-input" rows="1" onchange="updateQueueItem(${index}, '${lang}', this.value)">${val}</textarea>
                        </div>
                    `;
                });
            }

            // Context Key
            let prettyKey = item.key.split('.').pop();
            if (item.key.includes('serviceDetails')) {
                const match = item.key.match(/\\[(\\d+)\\]/);
                if (match) prettyKey = `Service #${match[1]} > ${prettyKey}`;
            }

            return `
                <div class="proposal-item ${rowClass}" id="row-${index}">
                    <div class="col-check">
                        <input type="checkbox" class="item-checkbox" data-index="${index}" ${item.selected ? 'checked' : ''} onchange="toggleItem(${index})">
                    </div>
                    <div class="col-key">
                        <div style="font-weight:bold; color: #fff;">${prettyKey}</div>
                        <div style="font-size: 0.7rem; opacity: 0.7;">${item.key}</div>
                    </div>
                    <div class="col-original">${item.original || '(empty)'}</div>
                    <div class="col-translations">${translationInputs}</div>
                    <div class="col-status">${statusBadge}</div>
                </div>
            `;
        }).join('');

        updateCounter();
    }

    window.toggleItem = (index) => {
        proposalQueue[index].selected = !proposalQueue[index].selected;
        updateCounter();
    };

    window.toggleSelectAll = () => {
        const master = document.getElementById('select-all');
        const state = master.checked;
        proposalQueue.forEach(item => item.selected = state);
        renderBulkList(); // Re-render to update checkboxes
    };

    window.updateQueueItem = (index, lang, value) => {
        proposalQueue[index].proposals[lang] = value;
        const row = document.getElementById(`row-${index}`);
        if (row) row.classList.add('modified');
    };

    function updateCounter() {
        const count = proposalQueue.filter(i => i.selected).length;
        document.getElementById('selected-count').innerText = count;
        document.getElementById('queueCounterDisplay').innerText = `${proposalQueue.length} items total`;
        
        const btn = document.getElementById('commit-approved-button');
        if (btn) btn.disabled = count === 0;
    }

    // --- 3. AI Polish Logic ---
    window.polishWithAI = async () => {
        const btn = document.getElementById('polish-btn');
        btn.innerHTML = '✨ Polishing...';
        btn.classList.add('loading');
        btn.disabled = true;

        await showHudToast('AI Analyst: Improving translations...', '🤖');

        // Prepare batch for AI
        const batch = proposalQueue.filter(i => !i.isDeletion && i.selected).map((item, idx) => ({
            id: idx,
            context: item.key,
            english: item.original,
            drafts: item.proposals
        }));

        if (batch.length === 0) {
            alert("No items selected for polishing.");
            resetBtn();
            return;
        }

        try {
            const prompt = `POLISH_REQUEST: Please review these translations. Fix grammar/tone.
            DATA: ${JSON.stringify(batch)}
            OUTPUT: Return ONLY the polished JSON array.`;

            await fetch('/api/terminal/agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: prompt })
            });

            // Poll
            const pollInterval = setInterval(async () => {
                const res = await fetch('/api/terminal/outbox');
                const data = await res.json();

                if (data.status === 'replied') {
                    clearInterval(pollInterval);
                    
                    let jsonStr = data.reply;
                    if (jsonStr.includes('```json')) jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
                    else if (jsonStr.includes('```')) jsonStr = jsonStr.split('```')[1].split('```')[0].trim();

                    const polishedBatch = JSON.parse(jsonStr);
                    polishedBatch.forEach(item => {
                        if (proposalQueue[item.id]) proposalQueue[item.id].proposals = item.drafts;
                    });

                    renderBulkList();
                    await showHudToast('Polished!', '✨');
                    resetBtn();
                }
            }, 2000);

        } catch (e) {
            console.error("AI Polish Failed", e);
            alert("AI Polish failed.");
            resetBtn();
        }

        function resetBtn() {
            btn.innerHTML = '✨ AI Polish';
            btn.classList.remove('loading');
            btn.disabled = false;
        }
    };

    window.polishAndApproveWithAI = async () => {
        const btn = document.getElementById('polish-approve-btn');
        if (!confirm("AI VIP will Polish, Approve, and Commit these changes directly. Proceed?")) return;

        btn.innerHTML = '💎 VIP Processing...';
        btn.disabled = true;

        const batch = proposalQueue.filter(i => i.selected);

        try {
            const prompt = `VIP_COMMIT_REQUEST: Use your tools to read translations/all.js. 
            Surgically apply ONLY the following changes. 
            Leave all other keys, prices, and existing translations untouched.
            CHANGE ITEMS: ${JSON.stringify(batch)}`;

            await fetch('/api/terminal/agent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: prompt })
            });

            // Poll for completion
            const pollInterval = setInterval(async () => {
                const res = await fetch('/api/terminal/outbox');
                const data = await res.json();

                if (data.status === 'replied') {
                    clearInterval(pollInterval);
                    await showHudToast('VIP Commit Complete!', '🚀');
                    sessionStorage.removeItem('translationProposalQueue');
                    setTimeout(() => window.location.href = '/?hard-refresh=' + Date.now(), 1000);
                }
            }, 2000);

        } catch (e) {
            alert("VIP Commit Failed.");
            btn.innerHTML = '💎 Polish & Approve (VIP)';
            btn.disabled = false;
        }
    };

    // --- 4. Bulk Commit Logic ---
    const commitBtn = document.getElementById('commit-approved-button');
    if (commitBtn) {
        commitBtn.onclick = async () => {
            const selectedItems = proposalQueue.filter(i => i.selected);
            if (selectedItems.length === 0) return;

            if (!confirm(`Commit ${selectedItems.length} changes to disk?`)) return;

            commitBtn.innerText = 'Syncing...';
            commitBtn.disabled = true;

            let successCount = 0;
            const errors = [];

            // We process sequentially to ensure safety (file locking logic in backend is simple)
            for (const item of selectedItems) {
                const translationsToCommit = {};
                
                if (item.isDeletion) {
                    ['en', 'fr', 'es'].forEach(l => translationsToCommit[l] = "__DELETE_SIGNAL__");
                } else if (item.isAddition) {
                    ['en', 'fr', 'es'].forEach(l => translationsToCommit[l] = item.newObject);
                } else {
                    translationsToCommit['fr'] = item.proposals.fr;
                    translationsToCommit['es'] = item.proposals.es;
                    // Ensure EN is preserved/updated if needed (usually source is locked)
                    translationsToCommit['en'] = item.original; 
                }

                try {
                    const res = await fetch('/api/commitTranslation', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: item.key, translations: translationsToCommit })
                    });
                    if (!res.ok) throw new Error(`Failed key: ${item.key}`);
                    successCount++;
                } catch (e) {
                    errors.push(item.key);
                    console.error(e);
                }
            }

            if (errors.length > 0) {
                alert(`Completed with errors.\nSuccess: ${successCount}\nFailed: ${errors.length}\nCheck console.`);
            } else {
                await showHudToast('All changes committed successfully!', '🚀');
                
                // Clear queue
                sessionStorage.removeItem('translationProposalQueue');
                
                // Auto cleanup
                try { await fetch('/api/translations/cleanup-backups', { method: 'POST' }); } catch(e){}

                setTimeout(() => window.location.href = '/?hard-refresh=' + Date.now(), 1000);
            }
        };
    }

    const cancelBtn = document.getElementById('cancel-review-button');
    if (cancelBtn) {
        cancelBtn.onclick = () => {
            if (confirm('Discard all pending changes?')) {
                sessionStorage.removeItem('translationProposalQueue');
                window.location.href = '/';
            }
        };
    }

    // --- Helper: HUD Toast ---
    function showHudToast(message, icon = '✨') {
        let toast = document.getElementById('hudToast');
        if (!toast) return;
        toast.innerHTML = `<div class="toast-icon">${icon}</div><div class="toast-text">${message}</div>`;
        toast.classList.add('active');
        return new Promise(r => setTimeout(() => { toast.classList.remove('active'); setTimeout(r, 300); }, 2000));
    }

    // Init
    renderBulkList();
});