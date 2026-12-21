# 3. Keyboard Navigation Testing

_Reference example for the `03-3-keyboard-navigation-testing` section. Loaded on demand from the main file._

```javascript
// keyboard-navigation-test.js
class KeyboardNavigationTester {
    async testKeyboardNavigation(page) {
        const results = {
            focusableElements: [],
            tabOrder: [],
            keyboardTraps: [],
            missingFocusIndicators: [],
            inaccessibleInteractive: []
        };
        
        // Get all focusable elements
        const focusableElements = await page.evaluate(() => {
            const selector = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
            const elements = document.querySelectorAll(selector);
            
            return Array.from(elements).map((el, index) => ({
                tagName: el.tagName.toLowerCase(),
                type: el.type || null,
                text: el.innerText || el.value || el.placeholder || '',
                tabIndex: el.tabIndex,
                hasAriaLabel: !!el.getAttribute('aria-label'),
                hasAriaLabelledBy: !!el.getAttribute('aria-labelledby'),
                selector: el.tagName.toLowerCase() + 
                         (el.id ? `#${el.id}` : '') +
                         (el.className ? `.${el.className.split(' ').join('.')}` : '')
            }));
        });
        
        results.focusableElements = focusableElements;
        
        // Test tab order
        for (let i = 0; i < focusableElements.length; i++) {
            await page.keyboard.press('Tab');
            
            const focusedElement = await page.evaluate(() => {
                const el = document.activeElement;
                return {
                    tagName: el.tagName.toLowerCase(),
                    selector: el.tagName.toLowerCase() + 
                             (el.id ? `#${el.id}` : '') +
                             (el.className ? `.${el.className.split(' ').join('.')}` : ''),
                    hasFocusIndicator: window.getComputedStyle(el).outline !== 'none'
                };
            });
            
            results.tabOrder.push(focusedElement);
            
            if (!focusedElement.hasFocusIndicator) {
                results.missingFocusIndicators.push(focusedElement);
            }
        }
        
        // Test for keyboard traps
        await this.detectKeyboardTraps(page, results);
        
        // Test interactive elements
        await this.testInteractiveElements(page, results);
        
        return results;
    }
    
    async detectKeyboardTraps(page, results) {
        // Test common trap patterns
        const trapSelectors = [
            'div[role="dialog"]',
            '.modal',
            '.dropdown-menu',
            '[role="menu"]'
        ];
        
        for (const selector of trapSelectors) {
            const elements = await page.$$(selector);
            
            for (const element of elements) {
                const canEscape = await this.testEscapeability(page, element);
                if (!canEscape) {
                    results.keyboardTraps.push({
                        selector,
                        issue: 'Cannot escape with keyboard'
                    });
                }
            }
        }
    }
    
    async testInteractiveElements(page, results) {
        // Find elements with click handlers but no keyboard support
        const clickableElements = await page.evaluate(() => {
            const elements = document.querySelectorAll('*');
            const clickable = [];
            
            elements.forEach(el => {
                const hasClickHandler = 
                    el.onclick || 
                    el.getAttribute('onclick') ||
                    (window.getEventListeners && 
                     window.getEventListeners(el).click);
                
                const isNotNativelyClickable = 
                    !['a', 'button', 'input', 'select', 'textarea'].includes(
                        el.tagName.toLowerCase()
                    );
                
                if (hasClickHandler && isNotNativelyClickable) {
                    const hasKeyboardSupport = 
                        el.getAttribute('tabindex') !== null ||
                        el.getAttribute('role') === 'button' ||
                        el.onkeydown || 
                        el.onkeyup;
                    
                    if (!hasKeyboardSupport) {
                        clickable.push({
                            selector: el.tagName.toLowerCase() + 
                                     (el.id ? `#${el.id}` : ''),
                            issue: 'Click handler without keyboard support'
                        });
                    }
                }
            });
            
            return clickable;
        });
        
        results.inaccessibleInteractive = clickableElements;
    }
}

// Keyboard navigation enhancement
function enhanceKeyboardNavigation() {
    // Skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add keyboard event handlers
    document.addEventListener('keydown', (e) => {
        // Escape key closes modals
        if (e.key === 'Escape') {
            const modal = document.querySelector('.modal.open');
            if (modal) {
                closeModal(modal);
            }
        }
        
        // Arrow key navigation for menus
        if (e.key.startsWith('Arrow')) {
            const menu = document.activeElement.closest('[role="menu"]');
            if (menu) {
                navigateMenu(menu, e.key);
                e.preventDefault();
            }
        }
    });
    
    // Ensure all interactive elements are keyboard accessible
    document.querySelectorAll('[onclick]').forEach(el => {
        if (!el.hasAttribute('tabindex') && 
            !['a', 'button', 'input'].includes(el.tagName.toLowerCase())) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('role', 'button');
            
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    el.click();
                    e.preventDefault();
                }
            });
        }
    });
}
```
