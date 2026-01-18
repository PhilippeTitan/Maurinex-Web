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
        
        // Update Nav Icon (Services Selector)
        const containers = document.querySelectorAll('.services-selector');
        
        containers.forEach(container => {
            const navIcon = container.querySelector('button');
            let badge = container.querySelector('.cart-badge');
            
            if (count > 0) {
                 // Add badge if missing
                 if (!badge) {
                     badge = document.createElement('span');
                     badge.className = 'cart-badge';
                     container.appendChild(badge);
                 }
                 
                 const oldCount = parseInt(badge.textContent || '0');
                 badge.textContent = count;
                 badge.style.display = 'flex';
                 
                 // Animation if count increased
                 if (count > oldCount) {
                     badge.style.transform = 'scale(1.5)';
                     setTimeout(() => {
                         badge.style.transform = 'scale(1)';
                     }, 200);
                 }

                 // Update Icon to Cart
                 navIcon.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                 `;
            } else {
                 if (badge) badge.remove();
                 // Revert to original icon
                 navIcon.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                 `;
            }
        });
        
        // Update Contact Form if present
        const summaryContainer = document.getElementById('cart-summary');
        const hiddenInput = document.getElementById('hidden-services');

        if (summaryContainer && hiddenInput) {
             if (count > 0) {
                 summaryContainer.innerHTML = `
                    <div class="cart-summary-box">
                        <h4 class="cart-summary-title">Selected Services:</h4>
                        <ul class="cart-summary-list">
                            ${items.map(i => `<li>${i.name}</li>`).join('')}
                        </ul>
                    </div>
                 `;
                 hiddenInput.value = items.map(i => i.name).join(', ');
             } else {
                 summaryContainer.innerHTML = '';
                 hiddenInput.value = '';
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
    }

    window.addEventListener('cartUpdated', updateCartUI);
    // Debounce initial render slightly to ensure DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateCartUI);
    } else {
        updateCartUI();
    }
})();