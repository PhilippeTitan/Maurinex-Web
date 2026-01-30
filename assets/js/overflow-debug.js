(function() {
    console.log("Overflow Debugger Active");
    function checkOverflow() {
        const docWidth = document.documentElement.clientWidth;
        const elements = document.querySelectorAll('*');
        let overflowFound = false;

        elements.forEach(el => {
            if (el === document.body || el === document.documentElement) return;
            
            const rect = el.getBoundingClientRect();
            // Check if element extends significantly past the right edge (buffer of 2px)
            if (rect.right > docWidth + 2) {
                console.warn('Overflowing Element:', el);
                console.warn('Details:', {
                    tagName: el.tagName,
                    id: el.id,
                    className: el.className,
                    text: el.textContent.substring(0, 20).trim() + '...',
                    html: el.outerHTML.substring(0, 100) + '...',
                    rectRight: rect.right,
                    docWidth: docWidth,
                    offendingAmount: rect.right - docWidth
                });
                
                // Visual Indicator
                el.style.outline = '2px dashed red';
                el.setAttribute('data-overflow', 'true');
                overflowFound = true;
            } else {
                if (el.getAttribute('data-overflow') === 'true') {
                    el.style.outline = '';
                    el.removeAttribute('data-overflow');
                }
            }
        });

        if (overflowFound) {
            console.log(`%c Overflow detected! Check red outlined elements.`, 'background: red; color: white; font-size: 14px; padding: 4px;');
        }
    }

    // Run on load, resize, and periodically for dynamic content
    window.addEventListener('load', checkOverflow);
    window.addEventListener('resize', checkOverflow);
    setInterval(checkOverflow, 3000);
})();