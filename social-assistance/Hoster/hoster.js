// Hoster Studio - Management Logic

document.addEventListener('DOMContentLoaded', () => {
  console.log('Hoster Studio Online.');
  loadOwnedChannels();
});

async function loadOwnedChannels() {
    const auth = JSON.parse(localStorage.getItem('maurinex_auth'));
    if(!auth || !auth.token) return;

    try {
        const res = await fetch('/.netlify/functions/get-my-channels', {
            headers: { 'Authorization': `Bearer ${auth.token}` }
        });
        const data = await res.json();

        if (data.success) {
            renderSidebarChannels(data.channels);
        }
        if (window.hideGlobalLoader) window.hideGlobalLoader();
    } catch (err) {
        console.error('Fetch error:', err);
        if (window.hideGlobalLoader) window.hideGlobalLoader();
    }
}

function renderSidebarChannels(channels) {
    const list = document.getElementById('sidebarChannelsList');
    if (!list) return;

    if (!channels || channels.length === 0) {
        list.innerHTML = '<div class="sidebar-list-empty">No channels linked</div>';
        return;
    }

    list.innerHTML = '';
    channels.forEach(chan => {
        const item = document.createElement('div');
        item.style.cssText = "display:flex; align-items:center; gap:1rem; padding:0.6rem 1.5rem; color:var(--studio-text-dim); cursor:pointer; transition:0.2s; font-size:0.85rem; font-weight:500;";
        item.innerHTML = `
            <div style="width:24px; height:24px; border-radius:50%; background:var(--studio-border); display:flex; align-items:center; justify-content:center; font-size:0.6rem; font-weight:900; color:var(--studio-accent); overflow:hidden;">
                ${chan.name.charAt(0).toUpperCase()}
            </div>
            <div class="sidebar-host-name">${chan.name}</div>
        `;
        list.appendChild(item);
    });
}
