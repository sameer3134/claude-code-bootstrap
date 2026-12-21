# 4. Screen Reader Testing

_Reference example for the `04-4-screen-reader-testing` section. Loaded on demand from the main file._

```javascript
// screen-reader-test.js
class ScreenReaderTester {
    async testScreenReaderCompatibility(page) {
        const results = {
            landmarks: await this.testLandmarks(page),
            headings: await this.testHeadingStructure(page),
            images: await this.testImageAccessibility(page),
            forms: await this.testFormAccessibility(page),
            tables: await this.testTableAccessibility(page),
            liveRegions: await this.testLiveRegions(page),
            semantics: await this.testSemanticHTML(page)
        };
        
        return results;
    }
    
    async testLandmarks(page) {
        const landmarks = await page.evaluate(() => {
            const landmarkRoles = [
                'banner', 'navigation', 'main', 'complementary', 
                'contentinfo', 'search', 'form', 'region'
            ];
            
            const found = [];
            
            // Check ARIA landmarks
            landmarkRoles.forEach(role => {
                const elements = document.querySelectorAll(`[role="${role}"]`);
                elements.forEach(el => {
                    found.push({
                        type: role,
                        hasLabel: !!(el.getAttribute('aria-label') || 
                                   el.getAttribute('aria-labelledby')),
                        selector: this.getSelector(el)
                    });
                });
            });
            
            // Check HTML5 landmarks
            const html5Landmarks = {
                'header': 'banner',
                'nav': 'navigation',
                'main': 'main',
                'aside': 'complementary',
                'footer': 'contentinfo'
            };
            
            Object.entries(html5Landmarks).forEach(([tag, role]) => {
                const elements = document.querySelectorAll(tag);
                elements.forEach(el => {
                    if (!el.closest('[role]')) {
                        found.push({
                            type: role,
                            hasLabel: !!(el.getAttribute('aria-label') || 
                                       el.getAttribute('aria-labelledby')),
                            selector: tag
                        });
                    }
                });
            });
            
            return found;
        });
        
        return {
            landmarks,
            issues: this.analyzeLandmarkIssues(landmarks)
        };
    }
    
    async testHeadingStructure(page) {
        const headings = await page.evaluate(() => {
            const allHeadings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
            const structure = [];
            
            allHeadings.forEach(heading => {
                structure.push({
                    level: parseInt(heading.tagName[1]),
                    text: heading.textContent.trim(),
                    hasAriaLevel: !!heading.getAttribute('aria-level'),
                    isEmpty: !heading.textContent.trim()
                });
            });
            
            return structure;
        });
        
        // Analyze heading structure
        const issues = [];
        let previousLevel = 0;
        
        headings.forEach((heading, index) => {
            // Check for skipped levels
            if (heading.level > previousLevel + 1 && previousLevel !== 0) {
                issues.push({
                    type: 'skipped-level',
                    message: `Heading level ${heading.level} skips from level ${previousLevel}`,
                    heading: heading.text
                });
            }
            
            // Check for empty headings
            if (heading.isEmpty) {
                issues.push({
                    type: 'empty-heading',
                    message: `Empty h${heading.level} element`,
                    index
                });
            }
            
            previousLevel = heading.level;
        });
        
        // Check for missing h1
        if (!headings.some(h => h.level === 1)) {
            issues.push({
                type: 'missing-h1',
                message: 'Page is missing an h1 element'
            });
        }
        
        return { headings, issues };
    }
    
    async testFormAccessibility(page) {
        const forms = await page.evaluate(() => {
            const formElements = document.querySelectorAll('form');
            const results = [];
            
            formElements.forEach(form => {
                const inputs = form.querySelectorAll('input, textarea, select');
                const formData = {
                    hasFieldset: !!form.querySelector('fieldset'),
                    hasLegend: !!form.querySelector('legend'),
                    fields: []
                };
                
                inputs.forEach(input => {
                    const field = {
                        type: input.type || input.tagName.toLowerCase(),
                        name: input.name,
                        id: input.id,
                        hasLabel: false,
                        hasAriaLabel: !!input.getAttribute('aria-label'),
                        hasAriaDescribedBy: !!input.getAttribute('aria-describedby'),
                        hasPlaceholder: !!input.placeholder,
                        required: input.required,
                        hasErrorMessage: false
                    };
                    
                    // Check for associated label
                    if (input.id) {
                        field.hasLabel = !!document.querySelector(`label[for="${input.id}"]`);
                    }
                    
                    // Check if wrapped in label
                    if (!field.hasLabel) {
                        field.hasLabel = !!input.closest('label');
                    }
                    
                    formData.fields.push(field);
                });
                
                results.push(formData);
            });
            
            return results;
        });
        
        // Analyze form accessibility
        const issues = [];
        forms.forEach((form, formIndex) => {
            form.fields.forEach((field, fieldIndex) => {
                if (!field.hasLabel && !field.hasAriaLabel) {
                    issues.push({
                        type: 'missing-label',
                        form: formIndex,
                        field: fieldIndex,
                        fieldType: field.type
                    });
                }
                
                if (field.required && !field.hasErrorMessage) {
                    issues.push({
                        type: 'missing-error-message',
                        form: formIndex,
                        field: fieldIndex,
                        fieldType: field.type
                    });
                }
            });
        });
        
        return { forms, issues };
    }
}

// ARIA implementation patterns
const ariaPatterns = {
    // Accessible modal
    modal: `
<div role="dialog" 
     aria-labelledby="modal-title" 
     aria-describedby="modal-description"
     aria-modal="true">
    <h2 id="modal-title">Modal Title</h2>
    <p id="modal-description">Modal description text</p>
    <button aria-label="Close modal">×</button>
</div>
    `,
    
    // Accessible tabs
    tabs: `
<div role="tablist" aria-label="Section navigation">
    <button role="tab" 
            aria-selected="true" 
            aria-controls="panel-1" 
            id="tab-1">
        Tab 1
    </button>
    <button role="tab" 
            aria-selected="false" 
            aria-controls="panel-2" 
            id="tab-2">
        Tab 2
    </button>
</div>
<div role="tabpanel" 
     id="panel-1" 
     aria-labelledby="tab-1">
    Panel 1 content
</div>
    `,
    
    // Accessible form
    form: `
<form>
    <fieldset>
        <legend>User Information</legend>
        
        <label for="name">
            Name
            <span aria-label="required">*</span>
        </label>
        <input id="name" 
               type="text" 
               required 
               aria-required="true"
               aria-describedby="name-error">
        <span id="name-error" 
              role="alert" 
              aria-live="polite"></span>
    </fieldset>
</form>
    `
};
```
