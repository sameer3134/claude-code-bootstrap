# 1. Automated Accessibility Testing

_Reference example for the `01-1-automated-accessibility-testing` section. Loaded on demand from the main file._

```javascript
// accessibility-test-suite.js
const { AxePuppeteer } = require('{{FE_A11Y_TOOL}}');
const puppeteer = require('puppeteer');
const pa11y = require('{{FE_A11Y_TOOL}}');
const htmlValidator = require('html-validator');

class AccessibilityAuditor {
    constructor(options = {}) {
        this.wcagLevel = options.wcagLevel || 'AA';
        this.viewport = options.viewport || { width: 1920, height: 1080 };
        this.results = [];
    }
    
    async runFullAudit(url) {
        console.log(`🔍 Starting accessibility audit for ${url}`);
        
        const results = {
            url,
            timestamp: new Date().toISOString(),
            summary: {},
            violations: [],
            passes: [],
            incomplete: [],
            inapplicable: []
        };
        
        // Run multiple testing tools
        const [axeResults, pa11yResults, htmlResults] = await Promise.all([
            this.runAxeCore(url),
            this.runPa11y(url),
            this.validateHTML(url)
        ]);
        
        // Combine results
        results.violations = this.mergeViolations([
            ...axeResults.violations,
            ...pa11yResults.violations
        ]);
        
        results.htmlErrors = htmlResults.errors;
        results.summary = this.generateSummary(results);
        
        return results;
    }
    
    async runAxeCore(url) {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setViewport(this.viewport);
        await page.goto(url, { waitUntil: 'networkidle2' });
        
        // Configure axe
        const axeBuilder = new AxePuppeteer(page)
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .disableRules(['color-contrast']) // Will test separately
            .exclude('.no-a11y-check');
        
        const results = await axeBuilder.analyze();
        await browser.close();
        
        return this.formatAxeResults(results);
    }
    
    async runPa11y(url) {
        const results = await pa11y(url, {
            standard: 'WCAG2AA',
            runners: ['axe', 'htmlcs'],
            includeWarnings: true,
            viewport: this.viewport,
            actions: [
                'wait for element .main-content to be visible'
            ]
        });
        
        return this.formatPa11yResults(results);
    }
    
    formatAxeResults(results) {
        return {
            violations: results.violations.map(violation => ({
                id: violation.id,
                impact: violation.impact,
                description: violation.description,
                help: violation.help,
                helpUrl: violation.helpUrl,
                nodes: violation.nodes.map(node => ({
                    html: node.html,
                    target: node.target,
                    failureSummary: node.failureSummary
                }))
            })),
            passes: results.passes.length,
            incomplete: results.incomplete.length
        };
    }
    
    generateSummary(results) {
        const violationsByImpact = {
            critical: 0,
            serious: 0,
            moderate: 0,
            minor: 0
        };
        
        results.violations.forEach(violation => {
            if (violationsByImpact.hasOwnProperty(violation.impact)) {
                violationsByImpact[violation.impact]++;
            }
        });
        
        return {
            totalViolations: results.violations.length,
            violationsByImpact,
            score: this.calculateAccessibilityScore(results),
            wcagCompliance: this.assessWCAGCompliance(results)
        };
    }
    
    calculateAccessibilityScore(results) {
        // Simple scoring algorithm
        const weights = {
            critical: 10,
            serious: 5,
            moderate: 2,
            minor: 1
        };
        
        let totalWeight = 0;
        results.violations.forEach(violation => {
            totalWeight += weights[violation.impact] || 0;
        });
        
        // Score from 0-100
        return Math.max(0, 100 - totalWeight);
    }
}

// Component-level testing
import { render } from '{{FE_TEST_FRAMEWORK}}';
import { axe, toHaveNoViolations } from '{{FE_TEST_FRAMEWORK}}-{{FE_A11Y_TOOL}}';

expect.extend(toHaveNoViolations);

describe('Accessibility Tests', () => {
    it('should have no accessibility violations', async () => {
        const { container } = render(<MyComponent />);
        const results = await axe(container);
        expect(results).toHaveNoViolations();
    });
    
    it('should have proper ARIA labels', async () => {
        const { container } = render(<Form />);
        const results = await axe(container, {
            rules: {
                'label': { enabled: true },
                'aria-valid-attr': { enabled: true },
                'aria-roles': { enabled: true }
            }
        });
        expect(results).toHaveNoViolations();
    });
});
```
