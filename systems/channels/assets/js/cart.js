(function() {
    const CART_KEY = 'maurinex_cart';

    window.cart = {
        getItems: () => {
            try {
                return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
            } catch (e) {
                return [];
            }
        },
        
        add: (item) => {
            const items = window.cart.getItems();
            if (!items.find(i => i.id === item.id)) {
                items.push(item);
                localStorage.setItem(CART_KEY, JSON.stringify(items));
                window.dispatchEvent(new Event('cartUpdated'));
            }
        },

        remove: (id) => {
            let items = window.cart.getItems();
            items = items.filter(i => i.id !== id);
            localStorage.setItem(CART_KEY, JSON.stringify(items));
            window.dispatchEvent(new Event('cartUpdated'));
        },

        toggle: (item) => {
            const items = window.cart.getItems();
            if (items.find(i => i.id === item.id)) {
                window.cart.remove(item.id);
                return false; // Removed
            } else {
                window.cart.add(item);
                return true; // Added
            }
        },

        has: (id) => {
             return !!window.cart.getItems().find(i => i.id === id);
        },

        clear: () => {
             localStorage.removeItem(CART_KEY);
             window.dispatchEvent(new Event('cartUpdated'));
        }
    };

    // UI Updater
    function updateCartUI() {
        const items = window.cart.getItems();
        const count = items.length;
        
        const containers = document.querySelectorAll('.services-selector');
        
        containers.forEach(container => {
            const navIcon = container.querySelector('button');
            let badge = container.querySelector('.cart-badge');
            
            // Ensure event listener is attached
            if (navIcon && !navIcon._cartListenerAttached) {
                navIcon.removeAttribute('onclick');
                navIcon.addEventListener('click', handleCartClick);
                navIcon._cartListenerAttached = true;
            }

            if (count > 0) {
                 navIcon.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                 `;

                 badge = container.querySelector('.cart-badge');
                 if (!badge) {
                     badge = document.createElement('span');
                     badge.className = 'cart-badge';
                     container.appendChild(badge);
                 }
                 
                 const oldCount = parseInt(badge.textContent || '0');
                 badge.textContent = count;
                 badge.style.display = 'flex';
                 
                 if (count > oldCount) {
                     badge.style.transform = 'scale(1.5)';
                     setTimeout(() => {
                         badge.style.transform = 'scale(1)';
                     }, 200);
                 }
            } else {
                 navIcon.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                 `;

                 badge = container.querySelector('.cart-badge');
                 if (badge) badge.remove();
            }
        });
        
        const summaryContainer = document.getElementById('cart-summary');
        const hiddenInput = document.getElementById('hidden-services');
        const servicesInput = document.getElementById('servicesInput');
        const servicesValue = items.map(i => i.name).join(', ');

        if (hiddenInput) hiddenInput.value = servicesValue;
        if (servicesInput) servicesInput.value = servicesValue;

        if (summaryContainer) {
             if (count > 0) {
                 summaryContainer.innerHTML = `
                    <div class="cart-summary-box">
                        <h4 class="cart-summary-title">Services Selected</h4>
                        <div class="cart-summary-pills">
                            ${items.map(i => `
                                <div class="cart-service-pill" title="${i.name}">
                                    <span class="pill-icon">${i.icon || '✨'}</span>
                                    <span class="pill-text">${i.name}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                 `;
             } else {
                 summaryContainer.innerHTML = '';
             }
        }
        
        // Update buttons in Detail View if they exist
        document.querySelectorAll('.cart-btn').forEach(btn => {
            const id = btn.dataset.id;
            if (id) {
                const isAdded = window.cart.has(id);
                btn.innerHTML = isAdded ? 'Remove' : 'Add to Cart';
                btn.classList.toggle('added', isAdded);
            }
        });

        // Global Checkmark Sync: Find all cards and update their checks
        document.querySelectorAll('.detail-card').forEach(card => {
            const id = card.dataset.id;
            if (id) {
                const isAdded = window.cart.has(id);
                const check = card.querySelector('.item-selected-check');
                if (check) check.classList.toggle('visible', isAdded);
            }
        });
    }

    function handleCartClick(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        const isServicesPage = window.location.pathname.includes('/services/');
        const items = window.cart.getItems();
        const isEmpty = items.length === 0;

        // Rule: Not on services + Empty -> Go to services
        if (!isServicesPage && isEmpty) {
            window.location.href = '/services/';
            return;
        }

        // Rule: Any other case -> Show Dropdown
        toggleCartDropdown(e.currentTarget);
    }

    function toggleCartDropdown(button) {
        let dropdown = document.getElementById('cartDropdown');
        const shouldOpenUp = window.matchMedia('(max-width: 1024px)').matches;
        const isDockedLeft = shouldOpenUp && document.body.classList.contains('modal-open');
        if (dropdown) {
            dropdown.classList.remove('cart-dropdown-center', 'cart-dropdown-side-right');
            dropdown.classList.toggle('cart-dropdown-up', shouldOpenUp && !isDockedLeft);
            if (shouldOpenUp && !isDockedLeft) dropdown.classList.add('cart-dropdown-center');
            if (isDockedLeft) dropdown.classList.add('cart-dropdown-side-right');
            dropdown.classList.toggle('active');
            return;
        }

        dropdown = document.createElement('div');
        dropdown.id = 'cartDropdown';
        dropdown.className = 'cart-dropdown glass-pill';
        if (shouldOpenUp && !isDockedLeft) {
            dropdown.classList.add('cart-dropdown-up', 'cart-dropdown-center');
        } else if (isDockedLeft) {
            dropdown.classList.add('cart-dropdown-side-right');
        }
        button.parentElement.appendChild(dropdown);

        renderDropdownContent();
        
        // Use a persistent listener check to avoid duplicate closers
        const closeHandler = (e) => {
            // Check if click is outside dropdown AND outside the button (including its children like SVG)
            if (!dropdown.contains(e.target) && !button.contains(e.target)) {
                dropdown.classList.remove('active');
                document.removeEventListener('click', closeHandler);
            }
        };
        
        // Small delay to prevent the current click from triggering the close
        setTimeout(() => {
            document.addEventListener('click', closeHandler);
        }, 10);

        dropdown.classList.add('active');
    }

    function renderDropdownContent() {
        const dropdown = document.getElementById('cartDropdown');
        if (!dropdown) return;

        const items = window.cart.getItems();
        const isServicesPage = window.location.pathname.includes('/services/');
        
        if (items.length === 0) {
            dropdown.innerHTML = `<div class="cart-empty-msg">Nothing added yet</div>`;
            
            // Auto-close after 2s if empty
            if (dropdown._autoCloseTimer) clearTimeout(dropdown._autoCloseTimer);
            dropdown._autoCloseTimer = setTimeout(() => {
                if (dropdown.classList.contains('active') && window.cart.getItems().length === 0) {
                    dropdown.classList.remove('active');
                }
            }, 2000);
        } else {
            let html = `<ul class="cart-dropdown-list">`;
            items.forEach(item => {
                html += `
                    <li data-id="${item.id}">
                        <div class="item-icon-small">${item.icon || '✨'}</div>
                        <div class="item-info">
                            <span class="item-name">${item.name}</span>
                            ${item.price ? `<span class="item-price">${item.price}</span>` : ''}
                        </div>
                        <button class="item-remove-btn" onclick="event.stopPropagation(); window.cart.remove('${item.id}')" aria-label="Remove item">×</button>
                    </li>
                `;
            });
            html += `</ul>`;
            
            html += `<button class="checkout-btn" onclick="window.location.href='/checkout/'">Checkout</button>`;
            
            if (!isServicesPage) {
                html += `<button class="buy-more-btn" onclick="window.location.href='/services/'">Buy More?</button>`;
            }
            
            dropdown.innerHTML = html;
        }
    }

    window.addEventListener('cartUpdated', () => {
        updateCartUI();
        renderDropdownContent();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateCartUI);
    } else {
        updateCartUI();
    }
})();
